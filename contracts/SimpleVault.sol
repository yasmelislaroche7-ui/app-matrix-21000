
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
}

interface IUniswapV3Router {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 deadline;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }
    
    function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256 amountOut);
}

interface INonfungiblePositionManager {
    struct MintParams {
        address token0;
        address token1;
        uint24 fee;
        int24 tickLower;
        int24 tickUpper;
        uint256 amount0Desired;
        uint256 amount1Desired;
        uint256 amount0Min;
        uint256 amount1Min;
        address recipient;
        uint256 deadline;
    }
    
    struct CollectParams {
        uint256 tokenId;
        address recipient;
        uint128 amount0Max;
        uint128 amount1Max;
    }
    
    struct DecreaseLiquidityParams {
        uint256 tokenId;
        uint128 liquidity;
        uint256 amount0Min;
        uint256 amount1Min;
        uint256 deadline;
    }
    
    function mint(MintParams calldata params) external payable returns (uint256 tokenId, uint128 liquidity, uint256 amount0, uint256 amount1);
    function collect(CollectParams calldata params) external payable returns (uint256 amount0, uint256 amount1);
    function decreaseLiquidity(DecreaseLiquidityParams calldata params) external payable returns (uint256 amount0, uint256 amount1);
    function positions(uint256 tokenId) external view returns (uint96, address, address, address, uint24, int24, int24, uint128, uint256, uint256, uint128, uint128);
}

/**
 * @title WLDSushiPoolVault
 * @dev Contrato autónomo 24/7 para gestionar la pool WLD/SUSHI con procesamiento automático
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
    
    // Comisiones (en basis points)
    uint256 public constant SWAP_FEE = 50; // 0.5%
    uint256 public constant DEPOSIT_FEE = 100; // 1%
    uint256 public constant CLAIM_FEE = 300; // 3%
    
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
    mapping(address => uint256) public userBalances;
    mapping(address => uint256) public unclaimedRewards;
    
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
     * @dev Swap automático 24/7 con comisión del 0.5%
     */
    function executeSwap(
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 amountOutMinimum
    ) external returns (uint256 amountOut) {
        require(tokenIn == WLD_TOKEN || tokenIn == SUSHI_TOKEN, "Token invalido");
        require(tokenOut == WLD_TOKEN || tokenOut == SUSHI_TOKEN, "Token invalido");
        require(tokenIn != tokenOut, "Tokens deben ser diferentes");
        require(amountIn > 0, "Cantidad invalida");
        
        // Transferir tokens del usuario al contrato
        IERC20(tokenIn).transferFrom(msg.sender, address(this), amountIn);
        
        // Calcular fee 0.5% y cantidad neta
        uint256 fee = (amountIn * SWAP_FEE) / 10000;
        uint256 amountToSwap = amountIn - fee;
        
        // Acumular fee
        if (tokenIn == WLD_TOKEN) {
            accumulatedFeesWLD += fee;
        } else {
            accumulatedFeesSUSHI += fee;
        }
        
        // Aprobar router
        IERC20(tokenIn).approve(UNISWAP_V3_ROUTER, amountToSwap);
        
        // Ejecutar swap automáticamente
        IUniswapV3Router.ExactInputSingleParams memory params = IUniswapV3Router.ExactInputSingleParams({
            tokenIn: tokenIn,
            tokenOut: tokenOut,
            fee: 3000,
            recipient: msg.sender,
            deadline: block.timestamp + 300,
            amountIn: amountToSwap,
            amountOutMinimum: amountOutMinimum,
            sqrtPriceLimitX96: 0
        });
        
        amountOut = IUniswapV3Router(UNISWAP_V3_ROUTER).exactInputSingle(params);
        
        emit SwapExecuted(msg.sender, tokenIn, tokenOut, amountIn, amountOut, fee);
    }
    
    /**
     * @dev Agregar liquidez automáticamente 24/7 con comisión del 1%
     */
    function addLiquidity(
        uint256 amountWLD,
        uint256 amountSUSHI,
        int24 tickLower,
        int24 tickUpper
    ) external returns (uint256 tokenId, uint128 liquidity) {
        require(amountWLD > 0 && amountSUSHI > 0, "Cantidades invalidas");
        
        // Transferir tokens del usuario al contrato
        IERC20(WLD_TOKEN).transferFrom(msg.sender, address(this), amountWLD);
        IERC20(SUSHI_TOKEN).transferFrom(msg.sender, address(this), amountSUSHI);
        
        // Calcular fee 1% sobre WLD
        uint256 fee = (amountWLD * DEPOSIT_FEE) / 10000;
        uint256 amountWLDNet = amountWLD - fee;
        accumulatedFeesWLD += fee;
        
        // Aprobar position manager
        IERC20(WLD_TOKEN).approve(POSITION_MANAGER, amountWLDNet);
        IERC20(SUSHI_TOKEN).approve(POSITION_MANAGER, amountSUSHI);
        
        // Crear posición automáticamente
        INonfungiblePositionManager.MintParams memory params = INonfungiblePositionManager.MintParams({
            token0: WLD_TOKEN < SUSHI_TOKEN ? WLD_TOKEN : SUSHI_TOKEN,
            token1: WLD_TOKEN < SUSHI_TOKEN ? SUSHI_TOKEN : WLD_TOKEN,
            fee: 3000,
            tickLower: tickLower,
            tickUpper: tickUpper,
            amount0Desired: WLD_TOKEN < SUSHI_TOKEN ? amountWLDNet : amountSUSHI,
            amount1Desired: WLD_TOKEN < SUSHI_TOKEN ? amountSUSHI : amountWLDNet,
            amount0Min: 0,
            amount1Min: 0,
            recipient: address(this),
            deadline: block.timestamp + 300
        });
        
        uint256 amount0;
        uint256 amount1;
        (tokenId, liquidity, amount0, amount1) = INonfungiblePositionManager(POSITION_MANAGER).mint(params);
        
        // Guardar posición
        Position memory newPosition = Position({
            tokenId: tokenId,
            amountWLD: amountWLDNet,
            amountSUSHI: amountSUSHI,
            feesWLD: 0,
            feesSUSHI: 0,
            active: true
        });
        
        userPositions[msg.sender].push(newPosition);
        userBalances[msg.sender] += amountWLDNet;
        
        emit LiquidityAdded(msg.sender, tokenId, amountWLDNet, amountSUSHI, fee);
    }
    
    /**
     * @dev Reclamar recompensas automáticamente 24/7 con comisión del 3%
     */
    function claimRewards(uint256 positionIndex) external returns (uint256 claimedSUSHI) {
        require(positionIndex < userPositions[msg.sender].length, "Posicion invalida");
        
        Position storage position = userPositions[msg.sender][positionIndex];
        require(position.active, "Posicion inactiva");
        
        // Recolectar fees automáticamente
        INonfungiblePositionManager.CollectParams memory params = INonfungiblePositionManager.CollectParams({
            tokenId: position.tokenId,
            recipient: address(this),
            amount0Max: type(uint128).max,
            amount1Max: type(uint128).max
        });
        
        (uint256 amount0, uint256 amount1) = INonfungiblePositionManager(POSITION_MANAGER).collect(params);
        
        // Determinar cuál es WLD y cuál es SUSHI
        uint256 collectedWLD = WLD_TOKEN < SUSHI_TOKEN ? amount0 : amount1;
        uint256 collectedSUSHI = WLD_TOKEN < SUSHI_TOKEN ? amount1 : amount0;
        
        position.feesWLD += collectedWLD;
        position.feesSUSHI += collectedSUSHI;
        
        require(position.feesSUSHI > 0, "No hay recompensas");
        
        // Calcular fee 3% y transferir automáticamente
        uint256 totalRewards = position.feesSUSHI;
        uint256 fee = (totalRewards * CLAIM_FEE) / 10000;
        claimedSUSHI = totalRewards - fee;
        
        accumulatedFeesSUSHI += fee;
        position.feesSUSHI = 0;
        
        // Transferir SUSHI al usuario automáticamente
        IERC20(SUSHI_TOKEN).transfer(msg.sender, claimedSUSHI);
        
        // Transferir WLD fees si hay
        if (position.feesWLD > 0) {
            IERC20(WLD_TOKEN).transfer(msg.sender, position.feesWLD);
            position.feesWLD = 0;
        }
        
        emit RewardsClaimed(msg.sender, claimedSUSHI, fee);
    }
    
    /**
     * @dev Reclamar todas las recompensas automáticamente 24/7
     */
    function claimAllRewards() external returns (uint256 totalClaimed) {
        Position[] storage positions = userPositions[msg.sender];
        uint256 totalFee = 0;
        
        for (uint256 i = 0; i < positions.length; i++) {
            if (!positions[i].active) continue;
            
            // Recolectar fees automáticamente
            INonfungiblePositionManager.CollectParams memory params = INonfungiblePositionManager.CollectParams({
                tokenId: positions[i].tokenId,
                recipient: address(this),
                amount0Max: type(uint128).max,
                amount1Max: type(uint128).max
            });
            
            (uint256 amount0, uint256 amount1) = INonfungiblePositionManager(POSITION_MANAGER).collect(params);
            
            uint256 collectedSUSHI = WLD_TOKEN < SUSHI_TOKEN ? amount1 : amount0;
            
            if (collectedSUSHI > 0) {
                uint256 fee = (collectedSUSHI * CLAIM_FEE) / 10000;
                totalClaimed += (collectedSUSHI - fee);
                totalFee += fee;
            }
        }
        
        require(totalClaimed > 0, "No hay recompensas");
        
        accumulatedFeesSUSHI += totalFee;
        
        // Transferir automáticamente
        IERC20(SUSHI_TOKEN).transfer(msg.sender, totalClaimed);
        
        emit RewardsClaimed(msg.sender, totalClaimed, totalFee);
    }
    
    /**
     * @dev Remover liquidez automáticamente 24/7
     */
    function removeLiquidity(uint256 positionIndex, uint128 liquidityToRemove) external returns (uint256 amountWLD, uint256 amountSUSHI) {
        require(positionIndex < userPositions[msg.sender].length, "Posicion invalida");
        
        Position storage position = userPositions[msg.sender][positionIndex];
        require(position.active, "Posicion inactiva");
        
        // Disminuir liquidez automáticamente
        INonfungiblePositionManager.DecreaseLiquidityParams memory decreaseParams = INonfungiblePositionManager.DecreaseLiquidityParams({
            tokenId: position.tokenId,
            liquidity: liquidityToRemove,
            amount0Min: 0,
            amount1Min: 0,
            deadline: block.timestamp + 300
        });
        
        (uint256 amount0, uint256 amount1) = INonfungiblePositionManager(POSITION_MANAGER).decreaseLiquidity(decreaseParams);
        
        // Recolectar tokens automáticamente
        INonfungiblePositionManager.CollectParams memory collectParams = INonfungiblePositionManager.CollectParams({
            tokenId: position.tokenId,
            recipient: msg.sender,
            amount0Max: type(uint128).max,
            amount1Max: type(uint128).max
        });
        
        (amount0, amount1) = INonfungiblePositionManager(POSITION_MANAGER).collect(collectParams);
        
        amountWLD = WLD_TOKEN < SUSHI_TOKEN ? amount0 : amount1;
        amountSUSHI = WLD_TOKEN < SUSHI_TOKEN ? amount1 : amount0;
        
        userBalances[msg.sender] -= amountWLD;
        position.active = false;
        
        emit LiquidityRemoved(msg.sender, position.tokenId, amountWLD, amountSUSHI);
    }
    
    /**
     * @dev Obtener todas las posiciones de un usuario
     */
    function getUserPositions(address user) external view returns (Position[] memory) {
        return userPositions[user];
    }
    
    /**
     * @dev Obtener info del usuario
     */
    function getUserInfo(address user) external view returns (uint256 totalBalance, uint256 totalUnclaimed) {
        totalBalance = userBalances[user];
        
        Position[] storage positions = userPositions[user];
        for (uint256 i = 0; i < positions.length; i++) {
            if (positions[i].active) {
                totalUnclaimed += positions[i].feesSUSHI;
            }
        }
    }
    
    /**
     * @dev Retirar fees acumulados (solo owner)
     */
    function withdrawFees() external onlyOwner {
        uint256 wldFees = accumulatedFeesWLD;
        uint256 sushiFees = accumulatedFeesSUSHI;
        
        require(wldFees > 0 || sushiFees > 0, "No hay fees");
        
        accumulatedFeesWLD = 0;
        accumulatedFeesSUSHI = 0;
        
        if (wldFees > 0) IERC20(WLD_TOKEN).transfer(owner, wldFees);
        if (sushiFees > 0) IERC20(SUSHI_TOKEN).transfer(owner, sushiFees);
        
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
