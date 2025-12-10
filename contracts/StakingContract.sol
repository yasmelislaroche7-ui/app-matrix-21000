
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

interface IWorldID {
    function verifyProof(
        uint256 root,
        uint256 groupId,
        uint256 signalHash,
        uint256 nullifierHash,
        uint256 externalNullifierHash,
        uint256[8] calldata proof
    ) external view;
}

contract MatrixStaking is Ownable, ReentrancyGuard, Pausable {
    IERC20 public stakingToken;
    IWorldID public worldId;
    
    // World ID configuration
    uint256 public immutable groupId = 1; // Orb verification group
    string public constant ACTION_ID = "matrix-staking-verification";
    
    // Tracking verified users
    mapping(uint256 => bool) public nullifierHashes;
    mapping(address => bool) public verifiedUsers;
    
    // Comisiones (en basis points: 100 = 1%)
    uint256 public constant DEPOSIT_FEE = 100;      // 1%
    uint256 public constant WITHDRAW_FEE = 200;     // 2%
    uint256 public constant CLAIM_FEE = 200;        // 2%
    uint256 public constant RESERVE_ALLOCATION = 1000; // 10% de comisión de depósito
    uint256 public constant BASIS_POINTS = 10000;
    
    // Reservas y totales
    uint256 public totalStaked;
    uint256 public reserves;
    uint256 public collectedFees;
    
    // Información de usuario
    struct UserInfo {
        uint256 staked;
        uint256 rewards;
        uint256 lastUpdateTime;
        uint256 rewardDebt;
    }
    
    mapping(address => UserInfo) public users;
    uint256 public totalUsers;
    
    // APY dinámico
    uint256 public baseAPY = 1250; // 12.5% base (en basis points)
    uint256 public lastAPYUpdate;
    uint256 public currentAPY;
    
    // Eventos
    event Staked(address indexed user, uint256 amount, uint256 fee);
    event Withdrawn(address indexed user, uint256 amount, uint256 fee);
    event RewardsClaimed(address indexed user, uint256 amount, uint256 fee);
    event ReservesDeposited(uint256 amount);
    event APYUpdated(uint256 newAPY);
    event EmergencyWithdraw(address indexed user, uint256 staked, uint256 rewards);
    event UserVerified(address indexed user, uint256 nullifierHash);
    
    constructor(
        address _stakingToken, 
        address _worldId, 
        address initialOwner
    ) Ownable(initialOwner) {
        stakingToken = IERC20(_stakingToken);
        worldId = IWorldID(_worldId);
        lastAPYUpdate = block.timestamp;
        currentAPY = baseAPY;
    }
    
    // Verificar usuario con World ID
    function verifyAndStake(
        uint256 amount,
        uint256 root,
        uint256 nullifierHash,
        uint256[8] calldata proof
    ) external nonReentrant whenNotPaused {
        require(amount > 0, "Cannot stake 0");
        
        // Solo verificar si el usuario no ha sido verificado antes
        if (!verifiedUsers[msg.sender]) {
            // Verificar que este nullifierHash no ha sido usado
            require(!nullifierHashes[nullifierHash], "Proof already used");
            
            // Verificar la prueba de World ID
            uint256 externalNullifierHash = abi.encodePacked(
                abi.encodePacked(ACTION_ID).hashToField()
            ).hashToField();
            
            uint256 signalHash = abi.encodePacked(msg.sender).hashToField();
            
            worldId.verifyProof(
                root,
                groupId,
                signalHash,
                nullifierHash,
                externalNullifierHash,
                proof
            );
            
            // Marcar como verificado
            nullifierHashes[nullifierHash] = true;
            verifiedUsers[msg.sender] = true;
            
            emit UserVerified(msg.sender, nullifierHash);
        }
        
        // Proceder con el stake normal
        _stake(amount);
    }
    
    // Función interna de stake (después de verificación)
    function _stake(uint256 amount) internal {
        require(verifiedUsers[msg.sender], "User not verified with World ID");
        
        // Actualizar recompensas antes de cambiar el stake
        _updateRewards(msg.sender);
        
        // Calcular comisión
        uint256 fee = (amount * DEPOSIT_FEE) / BASIS_POINTS;
        uint256 reserveAmount = (fee * RESERVE_ALLOCATION) / BASIS_POINTS;
        uint256 amountAfterFee = amount - fee;
        
        // Transferir tokens
        stakingToken.transferFrom(msg.sender, address(this), amount);
        
        // Asignar comisiones
        reserves += reserveAmount;
        collectedFees += (fee - reserveAmount);
        
        // Actualizar stake del usuario
        UserInfo storage userInfo = users[msg.sender];
        if (userInfo.staked == 0) {
            totalUsers++;
        }
        
        userInfo.staked += amountAfterFee;
        totalStaked += amountAfterFee;
        
        emit Staked(msg.sender, amountAfterFee, fee);
    }
    
    // Calcular APY dinámico basado en reservas y usuarios
    function calculateDynamicAPY() public view returns (uint256) {
        if (totalStaked == 0 || totalUsers == 0) {
            return baseAPY;
        }
        
        // APY aumenta con más reservas
        uint256 reserveBonus = (reserves * 1000) / totalStaked;
        
        // APY se ajusta con el número de usuarios
        uint256 userFactor = totalUsers > 1000 ? 1000 : totalUsers;
        uint256 scalingFactor = (10000 * 1000) / (1000 + userFactor);
        
        uint256 dynamicAPY = baseAPY + (reserveBonus * scalingFactor) / 10000;
        
        // Cap máximo de 50% APY
        return dynamicAPY > 5000 ? 5000 : dynamicAPY;
    }
    
    // Actualizar APY
    function updateAPY() public {
        require(block.timestamp >= lastAPYUpdate + 1 hours, "APY updated recently");
        currentAPY = calculateDynamicAPY();
        lastAPYUpdate = block.timestamp;
        emit APYUpdated(currentAPY);
    }
    
    // Calcular recompensas pendientes
    function calculatePendingRewards(address user) public view returns (uint256) {
        UserInfo storage userInfo = users[user];
        
        if (userInfo.staked == 0) {
            return userInfo.rewards;
        }
        
        uint256 timeElapsed = block.timestamp - userInfo.lastUpdateTime;
        uint256 annualReward = (userInfo.staked * currentAPY) / BASIS_POINTS;
        uint256 newRewards = (annualReward * timeElapsed) / 365 days;
        
        return userInfo.rewards + newRewards;
    }
    
    // Actualizar recompensas del usuario
    function _updateRewards(address user) internal {
        UserInfo storage userInfo = users[user];
        userInfo.rewards = calculatePendingRewards(user);
        userInfo.lastUpdateTime = block.timestamp;
    }
    
    // Retirar tokens (unstake)
    function withdraw(uint256 amount) external nonReentrant {
        require(verifiedUsers[msg.sender], "User not verified");
        UserInfo storage userInfo = users[msg.sender];
        require(userInfo.staked >= amount, "Insufficient staked balance");
        require(amount > 0, "Cannot withdraw 0");
        
        _updateRewards(msg.sender);
        
        uint256 fee = (amount * WITHDRAW_FEE) / BASIS_POINTS;
        uint256 amountAfterFee = amount - fee;
        
        userInfo.staked -= amount;
        totalStaked -= amount;
        collectedFees += fee;
        
        if (userInfo.staked == 0 && userInfo.rewards == 0) {
            totalUsers--;
        }
        
        stakingToken.transfer(msg.sender, amountAfterFee);
        
        emit Withdrawn(msg.sender, amountAfterFee, fee);
    }
    
    // Reclamar recompensas
    function claimRewards() external nonReentrant {
        require(verifiedUsers[msg.sender], "User not verified");
        _updateRewards(msg.sender);
        
        UserInfo storage userInfo = users[msg.sender];
        uint256 rewards = userInfo.rewards;
        require(rewards > 0, "No rewards to claim");
        require(reserves >= rewards, "Insufficient reserves");
        
        uint256 fee = (rewards * CLAIM_FEE) / BASIS_POINTS;
        uint256 rewardsAfterFee = rewards - fee;
        
        userInfo.rewards = 0;
        reserves -= rewards;
        collectedFees += fee;
        
        if (userInfo.staked == 0) {
            totalUsers--;
        }
        
        stakingToken.transfer(msg.sender, rewardsAfterFee);
        
        emit RewardsClaimed(msg.sender, rewardsAfterFee, fee);
    }
    
    // FUNCIONES DE OWNER
    
    function depositToReserves(uint256 amount) external onlyOwner {
        require(amount > 0, "Cannot deposit 0");
        stakingToken.transferFrom(msg.sender, address(this), amount);
        reserves += amount;
        emit ReservesDeposited(amount);
    }
    
    function withdrawFees() external onlyOwner {
        uint256 fees = collectedFees;
        require(fees > 0, "No fees to withdraw");
        collectedFees = 0;
        stakingToken.transfer(msg.sender, fees);
    }
    
    function setBaseAPY(uint256 newAPY) external onlyOwner {
        require(newAPY <= 5000, "APY too high");
        baseAPY = newAPY;
        currentAPY = calculateDynamicAPY();
        emit APYUpdated(currentAPY);
    }
    
    function pause() external onlyOwner {
        _pause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
    }
    
    function emergencyWithdrawUser(address user) external onlyOwner whenPaused {
        UserInfo storage userInfo = users[user];
        
        uint256 totalAmount = userInfo.staked + userInfo.rewards;
        require(totalAmount > 0, "No balance");
        
        uint256 staked = userInfo.staked;
        uint256 rewards = userInfo.rewards;
        
        totalStaked -= userInfo.staked;
        reserves -= userInfo.rewards;
        
        userInfo.staked = 0;
        userInfo.rewards = 0;
        totalUsers--;
        
        stakingToken.transfer(user, totalAmount);
        
        emit EmergencyWithdraw(user, staked, rewards);
    }
    
    function emergencyWithdrawReserves() external onlyOwner whenPaused {
        uint256 amount = reserves;
        require(amount > 0, "No reserves");
        reserves = 0;
        stakingToken.transfer(msg.sender, amount);
    }
    
    function getUserInfo(address user) external view returns (
        uint256 staked,
        uint256 pendingRewards,
        uint256 lastUpdate,
        bool isVerified
    ) {
        UserInfo storage userInfo = users[user];
        return (
            userInfo.staked,
            calculatePendingRewards(user),
            userInfo.lastUpdateTime,
            verifiedUsers[user]
        );
    }
    
    function getPoolStats() external view returns (
        uint256 _totalStaked,
        uint256 _reserves,
        uint256 _currentAPY,
        uint256 _totalUsers
    ) {
        return (totalStaked, reserves, currentAPY, totalUsers);
    }
}

// Helper library for hashing
library ByteHasher {
    function hashToField(bytes memory value) internal pure returns (uint256) {
        return uint256(keccak256(abi.encodePacked(value))) >> 8;
    }
}

using ByteHasher for bytes;
