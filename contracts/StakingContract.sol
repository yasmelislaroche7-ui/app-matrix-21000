
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract MatrixStaking is Ownable, ReentrancyGuard, Pausable {
    IERC20 public stakingToken;
    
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
    
    constructor(address _stakingToken) {
        stakingToken = IERC20(_stakingToken);
        lastAPYUpdate = block.timestamp;
        currentAPY = baseAPY;
    }
    
    // Calcular APY dinámico basado en reservas y usuarios
    function calculateDynamicAPY() public view returns (uint256) {
        if (totalStaked == 0 || totalUsers == 0) {
            return baseAPY;
        }
        
        // APY aumenta con más reservas
        uint256 reserveBonus = (reserves * 1000) / totalStaked; // Bonus por reservas
        
        // APY se ajusta con el número de usuarios (incentiva early adopters)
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
    
    // Depositar tokens (stake)
    function stake(uint256 amount) external nonReentrant whenNotPaused {
        require(amount > 0, "Cannot stake 0");
        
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
    
    // Retirar tokens (unstake)
    function withdraw(uint256 amount) external nonReentrant {
        UserInfo storage userInfo = users[msg.sender];
        require(userInfo.staked >= amount, "Insufficient staked balance");
        require(amount > 0, "Cannot withdraw 0");
        
        // Actualizar recompensas
        _updateRewards(msg.sender);
        
        // Calcular comisión
        uint256 fee = (amount * WITHDRAW_FEE) / BASIS_POINTS;
        uint256 amountAfterFee = amount - fee;
        
        // Actualizar balances
        userInfo.staked -= amount;
        totalStaked -= amount;
        collectedFees += fee;
        
        if (userInfo.staked == 0 && userInfo.rewards == 0) {
            totalUsers--;
        }
        
        // Transferir tokens
        stakingToken.transfer(msg.sender, amountAfterFee);
        
        emit Withdrawn(msg.sender, amountAfterFee, fee);
    }
    
    // Reclamar recompensas
    function claimRewards() external nonReentrant {
        _updateRewards(msg.sender);
        
        UserInfo storage userInfo = users[msg.sender];
        uint256 rewards = userInfo.rewards;
        require(rewards > 0, "No rewards to claim");
        require(reserves >= rewards, "Insufficient reserves");
        
        // Calcular comisión
        uint256 fee = (rewards * CLAIM_FEE) / BASIS_POINTS;
        uint256 rewardsAfterFee = rewards - fee;
        
        // Actualizar balances
        userInfo.rewards = 0;
        reserves -= rewards;
        collectedFees += fee;
        
        if (userInfo.staked == 0) {
            totalUsers--;
        }
        
        // Transferir recompensas
        stakingToken.transfer(msg.sender, rewardsAfterFee);
        
        emit RewardsClaimed(msg.sender, rewardsAfterFee, fee);
    }
    
    // FUNCIONES DE OWNER
    
    // Depositar a reservas (solo owner)
    function depositToReserves(uint256 amount) external onlyOwner {
        require(amount > 0, "Cannot deposit 0");
        stakingToken.transferFrom(msg.sender, address(this), amount);
        reserves += amount;
        emit ReservesDeposited(amount);
    }
    
    // Retirar comisiones acumuladas (solo owner)
    function withdrawFees() external onlyOwner {
        uint256 fees = collectedFees;
        require(fees > 0, "No fees to withdraw");
        collectedFees = 0;
        stakingToken.transfer(msg.sender, fees);
    }
    
    // Cambiar APY base (solo owner)
    function setBaseAPY(uint256 newAPY) external onlyOwner {
        require(newAPY <= 5000, "APY too high"); // Max 50%
        baseAPY = newAPY;
        currentAPY = calculateDynamicAPY();
        emit APYUpdated(currentAPY);
    }
    
    // FUNCIONES DE EMERGENCIA
    
    // Pausar el contrato
    function pause() external onlyOwner {
        _pause();
    }
    
    // Despausar el contrato
    function unpause() external onlyOwner {
        _unpause();
    }
    
    // Retiro de emergencia por el owner (para migración)
    function emergencyWithdrawUser(address user) external onlyOwner whenPaused {
        UserInfo storage userInfo = users[user];
        
        uint256 totalAmount = userInfo.staked + userInfo.rewards;
        require(totalAmount > 0, "No balance");
        
        uint256 staked = userInfo.staked;
        uint256 rewards = userInfo.rewards;
        
        // Actualizar totales
        totalStaked -= userInfo.staked;
        reserves -= userInfo.rewards;
        
        // Resetear usuario
        userInfo.staked = 0;
        userInfo.rewards = 0;
        totalUsers--;
        
        // Transferir
        stakingToken.transfer(user, totalAmount);
        
        emit EmergencyWithdraw(user, staked, rewards);
    }
    
    // Retiro de reservas de emergencia (para migración)
    function emergencyWithdrawReserves() external onlyOwner whenPaused {
        uint256 amount = reserves;
        require(amount > 0, "No reserves");
        reserves = 0;
        stakingToken.transfer(msg.sender, amount);
    }
    
    // Vista de información del usuario
    function getUserInfo(address user) external view returns (
        uint256 staked,
        uint256 pendingRewards,
        uint256 lastUpdate
    ) {
        UserInfo storage userInfo = users[user];
        return (
            userInfo.staked,
            calculatePendingRewards(user),
            userInfo.lastUpdateTime
        );
    }
    
    // Vista de estadísticas del pool
    function getPoolStats() external view returns (
        uint256 _totalStaked,
        uint256 _reserves,
        uint256 _currentAPY,
        uint256 _totalUsers
    ) {
        return (totalStaked, reserves, currentAPY, totalUsers);
    }
}
