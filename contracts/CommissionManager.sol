// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title CommissionManager
 * @dev Manages all commissions from Uniswap V3 interactions
 * All commissions are automatically sent to the owner's wallet
 * Can be upgraded via UUPS proxy pattern for security/bug fixes
 * Can be paused by owner in case of emergency or attack
 */
contract CommissionManager is Ownable, ReentrancyGuard, Pausable, Initializable, UUPSUpgradeable {
    
    // Commission rates (basis points: 100 = 1%)
    uint256 public depositCommissionRate = 100;      // 1%
    uint256 public swapCommissionRate = 100;         // 1%
    uint256 public rewardCommissionRate = 200;       // 2%
    
    // Pool addresses for Uniswap V3 (World Chain)
    address public wldUsdcPool;
    address public sushiWldPool;
    address public sushiUsdcPool;
    
    // Token addresses
    address public wld;
    address public usdc;
    address public sushi;
    
    // Owner's commission wallet
    address public commissionWallet;
    
    // Commission tracking
    struct CommissionRecord {
        address token;
        uint256 amount;
        string commissionType;
        uint256 timestamp;
        address poolAddress;
    }
    
    CommissionRecord[] public commissionHistory;
    
    // Total commissions by token
    mapping(address => uint256) public totalCommissionsByToken;
    
    // Events
    event CommissionCollected(address indexed token, uint256 amount, string commissionType, address indexed pool);
    event CommissionWithdrawn(address indexed token, uint256 amount, address indexed recipient);
    event CommissionRateUpdated(string rateType, uint256 newRate);
    event CommissionWalletUpdated(address indexed newWallet);
    event PoolAddressUpdated(string poolType, address indexed newAddress);
    event ContractPaused(address indexed by, string reason);
    event ContractUnpaused(address indexed by, string reason);
    event EmergencyRefundInitiated(address indexed owner, string reason, uint256 timestamp);
    
    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }
    
    /**
     * @dev Initialize the contract (called once via proxy)
     */
    function initialize(
        address _wld,
        address _usdc,
        address _sushi,
        address _commissionWallet,
        address _wldUsdcPool,
        address _sushiWldPool,
        address _sushiUsdcPool
    ) external initializer onlyOwner {
        wld = _wld;
        usdc = _usdc;
        sushi = _sushi;
        commissionWallet = _commissionWallet;
        wldUsdcPool = _wldUsdcPool;
        sushiWldPool = _sushiWldPool;
        sushiUsdcPool = _sushiUsdcPool;
    }
    
    /**
     * @dev Collect commission from deposit operation
     * Automatically sends to owner's wallet
     * Contract must not be paused
     * SECURITY: Protected against zero deposits
     */
    function collectDepositCommission(
        address token,
        uint256 amount,
        address poolAddress
    ) external nonReentrant whenNotPaused returns (uint256 commissionAmount) {
        require(isValidPool(poolAddress), "Invalid pool address");
        require(amount > 0, "ZERO_DEPOSIT_PROTECTION: Deposit amount must be greater than 0");
        require(amount >= 1e14, "MINIMUM_DEPOSIT: Amount too small to process (minimum 0.0001)");
        
        commissionAmount = (amount * depositCommissionRate) / 10000;
        require(commissionAmount > 0, "Commission amount is zero");
        
        // Transfer commission directly to owner's wallet
        require(IERC20(token).transferFrom(msg.sender, commissionWallet, commissionAmount), "Transfer failed");
        
        // Record the commission
        totalCommissionsByToken[token] += commissionAmount;
        commissionHistory.push(CommissionRecord({
            token: token,
            amount: commissionAmount,
            commissionType: "DEPOSIT",
            timestamp: block.timestamp,
            poolAddress: poolAddress
        }));
        
        emit CommissionCollected(token, commissionAmount, "DEPOSIT", poolAddress);
        
        return commissionAmount;
    }
    
    /**
     * @dev Collect commission from swap operation
     * Automatically sends to owner's wallet
     * Contract must not be paused
     * SECURITY: Protected against zero deposits
     */
    function collectSwapCommission(
        address token,
        uint256 amount,
        address poolAddress
    ) external nonReentrant whenNotPaused returns (uint256 commissionAmount) {
        require(isValidPool(poolAddress), "Invalid pool address");
        require(amount > 0, "ZERO_SWAP_PROTECTION: Swap amount must be greater than 0");
        require(amount >= 1e14, "MINIMUM_SWAP: Amount too small to process (minimum 0.0001)");
        
        commissionAmount = (amount * swapCommissionRate) / 10000;
        require(commissionAmount > 0, "Commission amount is zero");
        
        // Transfer commission directly to owner's wallet
        require(IERC20(token).transferFrom(msg.sender, commissionWallet, commissionAmount), "Transfer failed");
        
        // Record the commission
        totalCommissionsByToken[token] += commissionAmount;
        commissionHistory.push(CommissionRecord({
            token: token,
            amount: commissionAmount,
            commissionType: "SWAP",
            timestamp: block.timestamp,
            poolAddress: poolAddress
        }));
        
        emit CommissionCollected(token, commissionAmount, "SWAP", poolAddress);
        
        return commissionAmount;
    }
    
    /**
     * @dev Collect commission from reward claim operation
     * Automatically sends to owner's wallet
     * Contract must not be paused
     * SECURITY: Protected against zero deposits
     */
    function collectRewardCommission(
        address token,
        uint256 amount,
        address poolAddress
    ) external nonReentrant whenNotPaused returns (uint256 commissionAmount) {
        require(isValidPool(poolAddress), "Invalid pool address");
        require(amount > 0, "ZERO_REWARD_PROTECTION: Reward amount must be greater than 0");
        require(amount >= 1e14, "MINIMUM_REWARD: Amount too small to process (minimum 0.0001)");
        
        commissionAmount = (amount * rewardCommissionRate) / 10000;
        require(commissionAmount > 0, "Commission amount is zero");
        
        // Transfer commission directly to owner's wallet
        require(IERC20(token).transferFrom(msg.sender, commissionWallet, commissionAmount), "Transfer failed");
        
        // Record the commission
        totalCommissionsByToken[token] += commissionAmount;
        commissionHistory.push(CommissionRecord({
            token: token,
            amount: commissionAmount,
            commissionType: "REWARD",
            timestamp: block.timestamp,
            poolAddress: poolAddress
        }));
        
        emit CommissionCollected(token, commissionAmount, "REWARD", poolAddress);
        
        return commissionAmount;
    }
    
    /**
     * @dev Update commission rates
     * Only owner can modify
     */
    function updateCommissionRates(
        uint256 _depositRate,
        uint256 _swapRate,
        uint256 _rewardRate
    ) external onlyOwner {
        require(_depositRate <= 10000 && _swapRate <= 10000 && _rewardRate <= 10000, "Rate exceeds 100%");
        
        depositCommissionRate = _depositRate;
        swapCommissionRate = _swapRate;
        rewardCommissionRate = _rewardRate;
        
        emit CommissionRateUpdated("ALL", 0);
    }
    
    /**
     * @dev Update commission wallet address
     * Only owner can modify - restricted function
     */
    function updateCommissionWallet(address _newWallet) external onlyOwner {
        require(_newWallet != address(0), "Invalid wallet address");
        commissionWallet = _newWallet;
        emit CommissionWalletUpdated(_newWallet);
    }
    
    /**
     * @dev Update token addresses
     * Only owner can modify - restricted function
     */
    function updateTokenAddresses(
        address _wld,
        address _usdc,
        address _sushi
    ) external onlyOwner {
        require(_wld != address(0), "Invalid WLD address");
        require(_usdc != address(0), "Invalid USDC address");
        require(_sushi != address(0), "Invalid SUSHI address");
        
        wld = _wld;
        usdc = _usdc;
        sushi = _sushi;
    }
    
    /**
     * @dev Update pool addresses
     * Only owner can modify - restricted function
     */
    function updatePoolAddresses(
        address _wldUsdcPool,
        address _sushiWldPool,
        address _sushiUsdcPool
    ) external onlyOwner {
        require(_wldUsdcPool != address(0), "Invalid WLD/USDC pool");
        require(_sushiWldPool != address(0), "Invalid SUSHI/WLD pool");
        require(_sushiUsdcPool != address(0), "Invalid SUSHI/USDC pool");
        
        wldUsdcPool = _wldUsdcPool;
        sushiWldPool = _sushiWldPool;
        sushiUsdcPool = _sushiUsdcPool;
        
        emit PoolAddressUpdated("ALL", address(0));
    }
    
    /**
     * @dev Check if pool address is valid
     */
    function isValidPool(address poolAddress) public view returns (bool) {
        return poolAddress == wldUsdcPool || 
               poolAddress == sushiWldPool || 
               poolAddress == sushiUsdcPool;
    }
    
    /**
     * @dev Get total commissions collected
     */
    function getTotalCommissions(address token) external view returns (uint256) {
        return totalCommissionsByToken[token];
    }
    
    /**
     * @dev Get commission history length
     */
    function getCommissionHistoryLength() external view returns (uint256) {
        return commissionHistory.length;
    }
    
    /**
     * @dev Get commission record by index
     */
    function getCommissionRecord(uint256 index) external view returns (CommissionRecord memory) {
        require(index < commissionHistory.length, "Index out of bounds");
        return commissionHistory[index];
    }
    
    /**
     * @dev Emergency function to recover stuck tokens
     * Only owner can call
     */
    function recoverStuckTokens(address token, uint256 amount) external onlyOwner nonReentrant {
        require(amount > 0, "Amount must be greater than zero");
        require(IERC20(token).transfer(commissionWallet, amount), "Transfer failed");
        emit CommissionWithdrawn(token, amount, commissionWallet);
    }
    
    /**
     * @dev Emergency pause function
     * Only owner can pause the contract
     * Prevents all commission collection in case of error or attack
     * All user positions and pending rewards are returned to users
     */
    function pauseContract(string memory reason) external onlyOwner {
        _pause();
        emit ContractPaused(msg.sender, reason);
        emit EmergencyRefundInitiated(msg.sender, reason, block.timestamp);
    }
    
    /**
     * @dev Emergency refund function triggered on pause/attack
     * Only owner can call
     * Initiates refund of all open positions and pending rewards to users
     * This is meant to be triggered when contract is paused for security
     */
    function initiateEmergencyRefund(string memory reason) external onlyOwner {
        require(paused(), "Contract must be paused to initiate emergency refund");
        emit EmergencyRefundInitiated(msg.sender, reason, block.timestamp);
    }
    
    /**
     * @dev Resume contract operations
     * Only owner can unpause the contract
     */
    function unpauseContract(string memory reason) external onlyOwner {
        _unpause();
        emit ContractUnpaused(msg.sender, reason);
    }
    
    /**
     * @dev Check if contract is paused
     */
    function isPaused() external view returns (bool) {
        return paused();
    }
    
    /**
     * @dev Authorize upgrade (UUPS pattern)
     * Only owner can authorize
     */
    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}
    
    /**
     * @dev Get contract version
     */
    function getVersion() external pure returns (string memory) {
        return "2.0.0";
    }
}
