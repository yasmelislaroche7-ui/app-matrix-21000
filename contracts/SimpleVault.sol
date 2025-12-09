
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title WLDSushiPoolVault
 * @dev Contrato para gestionar la pool WLD/SUSHI con comisiones integradas
 */
contract WLDSushiPoolVault {
    // Direcciones de los tokens en Worldchain Mainnet
    address public constant WLD_TOKEN = 0x2cFc85d8E48F8EAb294be644d9E25C3030863003;
    address public constant SUSHI_TOKEN = 0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506;
    
    // Uniswap V3 addresses
    address public constant UNISWAP_V3_ROUTER = 0xE592427A0AEce92De3Edee1F18E0157C05861564;
    address public constant POSITION_MANAGER = 0xC36442b4a4522E871399CD717aBDD847Ab11FE88;
    
    // Owner del contrato
    address public owner;
    
    // Comisiones
    uint256 public constant SWAP_FEE = 50; // 0.5% en basis points
    uint256 public constant DEPOSIT_FEE = 100; // 1% en basis points
    uint256 public constant CLAIM_FEE = 300; // 3% en basis points
    
    // Tracking de posiciones por usuario
    struct Position {
        uint256 tokenId;
        uint256 amountWLD;
        uint256 amountSUSHI;
        uint256 feesWLD;
        uint256 feesSUSHI;
        bool active;
    }
    
    mapping(address => Position[]) public userPositions;
    mapping(address => uint256) public userBalances; // Balance en WLD
    mapping(address => uint256) public unclaimedRewards; // Recompensas SUSHI sin reclamar
    
    // Fees acumulados
    uint256 public accumulatedFeesWLD;
    uint256 public accumulatedFeesSUSHI;
    
    // Eventos
    event SwapExecuted(address indexed user, address tokenIn, address tokenOut, uint256 amountIn, uint256 amountOut, uint256 fee);
    event LiquidityAdded(address indexed user, uint256 positionId, uint256 amountWLD, uint256 amountSUSHI, uint256 fee);
    event LiquidityRemoved(address indexed user, uint256 positionId, uint256 amountWLD, uint256 amountSUSHI);
    event RewardsClaimed(address indexed user, uint256 amount, uint256 fee);
    event FeesWithdrawn(address indexed owner, uint256 amountWLD, uint256 amountSUSHI);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Solo el owner");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Registrar swap con comisión del 0.5%
     */
    function recordSwap(
        address user,
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 amountOut
    ) external returns (uint256 fee) {
        require(tokenIn == WLD_TOKEN || tokenIn == SUSHI_TOKEN, "Token invalido");
        require(tokenOut == WLD_TOKEN || tokenOut == SUSHI_TOKEN, "Token invalido");
        require(amountIn > 0, "Cantidad invalida");
        
        // Calcular fee 0.5%
        fee = (amountIn * SWAP_FEE) / 10000;
        
        if (tokenIn == WLD_TOKEN) {
            accumulatedFeesWLD += fee;
        } else {
            accumulatedFeesSUSHI += fee;
        }
        
        emit SwapExecuted(user, tokenIn, tokenOut, amountIn, amountOut, fee);
    }
    
    /**
     * @dev Registrar depósito de liquidez con comisión del 1%
     */
    function recordLiquidityDeposit(
        address user,
        uint256 positionId,
        uint256 amountWLD,
        uint256 amountSUSHI
    ) external returns (uint256 fee) {
        require(amountWLD > 0, "Cantidad WLD invalida");
        
        // Calcular fee 1% sobre WLD
        fee = (amountWLD * DEPOSIT_FEE) / 10000;
        accumulatedFeesWLD += fee;
        
        // Crear nueva posición
        Position memory newPosition = Position({
            tokenId: positionId,
            amountWLD: amountWLD - fee,
            amountSUSHI: amountSUSHI,
            feesWLD: 0,
            feesSUSHI: 0,
            active: true
        });
        
        userPositions[user].push(newPosition);
        userBalances[user] += (amountWLD - fee);
        
        emit LiquidityAdded(user, positionId, amountWLD - fee, amountSUSHI, fee);
    }
    
    /**
     * @dev Actualizar comisiones acumuladas en una posición
     */
    function updatePositionFees(
        address user,
        uint256 positionIndex,
        uint256 feesWLD,
        uint256 feesSUSHI
    ) external {
        require(positionIndex < userPositions[user].length, "Posicion invalida");
        
        Position storage position = userPositions[user][positionIndex];
        require(position.active, "Posicion inactiva");
        
        position.feesWLD += feesWLD;
        position.feesSUSHI += feesSUSHI;
        unclaimedRewards[user] += feesSUSHI;
    }
    
    /**
     * @dev Reclamar recompensas con comisión del 3%
     */
    function claimRewards(address user, uint256 positionIndex) external returns (uint256 claimedAmount, uint256 fee) {
        require(positionIndex < userPositions[user].length, "Posicion invalida");
        
        Position storage position = userPositions[user][positionIndex];
        require(position.active, "Posicion inactiva");
        require(position.feesSUSHI > 0, "No hay recompensas");
        
        uint256 totalRewards = position.feesSUSHI;
        
        // Calcular fee 3%
        fee = (totalRewards * CLAIM_FEE) / 10000;
        claimedAmount = totalRewards - fee;
        
        accumulatedFeesSUSHI += fee;
        unclaimedRewards[user] -= totalRewards;
        position.feesSUSHI = 0;
        
        emit RewardsClaimed(user, claimedAmount, fee);
    }
    
    /**
     * @dev Reclamar todas las recompensas de todas las posiciones
     */
    function claimAllRewards(address user) external returns (uint256 totalClaimed, uint256 totalFee) {
        Position[] storage positions = userPositions[user];
        
        for (uint256 i = 0; i < positions.length; i++) {
            if (positions[i].active && positions[i].feesSUSHI > 0) {
                uint256 rewards = positions[i].feesSUSHI;
                uint256 fee = (rewards * CLAIM_FEE) / 10000;
                
                totalClaimed += (rewards - fee);
                totalFee += fee;
                
                positions[i].feesSUSHI = 0;
            }
        }
        
        require(totalClaimed > 0, "No hay recompensas");
        
        accumulatedFeesSUSHI += totalFee;
        unclaimedRewards[user] -= (totalClaimed + totalFee);
        
        emit RewardsClaimed(user, totalClaimed, totalFee);
    }
    
    /**
     * @dev Cerrar posición y remover liquidez
     */
    function closePosition(address user, uint256 positionIndex) external returns (uint256 amountWLD, uint256 amountSUSHI) {
        require(positionIndex < userPositions[user].length, "Posicion invalida");
        
        Position storage position = userPositions[user][positionIndex];
        require(position.active, "Posicion ya cerrada");
        
        amountWLD = position.amountWLD;
        amountSUSHI = position.amountSUSHI;
        
        userBalances[user] -= position.amountWLD;
        position.active = false;
        
        emit LiquidityRemoved(user, position.tokenId, amountWLD, amountSUSHI);
    }
    
    /**
     * @dev Obtener todas las posiciones de un usuario
     */
    function getUserPositions(address user) external view returns (Position[] memory) {
        return userPositions[user];
    }
    
    /**
     * @dev Obtener balance total y recompensas sin reclamar
     */
    function getUserInfo(address user) external view returns (uint256 totalBalance, uint256 totalUnclaimed) {
        totalBalance = userBalances[user];
        totalUnclaimed = unclaimedRewards[user];
    }
    
    /**
     * @dev Obtener una posición específica
     */
    function getPosition(address user, uint256 index) external view returns (
        uint256 tokenId,
        uint256 amountWLD,
        uint256 amountSUSHI,
        uint256 feesWLD,
        uint256 feesSUSHI,
        bool active
    ) {
        require(index < userPositions[user].length, "Posicion invalida");
        Position memory pos = userPositions[user][index];
        return (pos.tokenId, pos.amountWLD, pos.amountSUSHI, pos.feesWLD, pos.feesSUSHI, pos.active);
    }
    
    /**
     * @dev Retirar fees acumulados (solo owner)
     */
    function withdrawFees() external onlyOwner {
        uint256 wldFees = accumulatedFeesWLD;
        uint256 sushiFees = accumulatedFeesSUSHI;
        
        require(wldFees > 0 || sushiFees > 0, "No hay fees para retirar");
        
        accumulatedFeesWLD = 0;
        accumulatedFeesSUSHI = 0;
        
        emit FeesWithdrawn(owner, wldFees, sushiFees);
    }
    
    /**
     * @dev Transferir ownership
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Direccion invalida");
        owner = newOwner;
    }
    
    /**
     * @dev Obtener fees acumulados
     */
    function getAccumulatedFees() external view returns (uint256 wldFees, uint256 sushiFees) {
        return (accumulatedFeesWLD, accumulatedFeesSUSHI);
    }
}
