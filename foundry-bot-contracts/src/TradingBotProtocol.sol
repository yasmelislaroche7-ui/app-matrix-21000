
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title TradingBotProtocol
 * @dev Smart contract for 4 automated trading bots + User direct operations
 * @notice Supports both bot signers (automated) and direct user operations (wallet normal)
 */
contract TradingBotProtocol is AccessControl, ReentrancyGuard, Pausable {
    // Role definitions (for bot automation)
    bytes32 public constant NEO_SIGNER_ROLE = keccak256("NEO_SIGNER");
    bytes32 public constant TRINITY_SIGNER_ROLE = keccak256("TRINITY_SIGNER");
    bytes32 public constant MORPHEO_SIGNER_ROLE = keccak256("MORPHEO_SIGNER");
    bytes32 public constant CENTINELA_SIGNER_ROLE = keccak256("CENTINELA_SIGNER");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    // Token addresses
    address public usdc;
    address public wld;
    address public owner;

    // Commission structure (in basis points, e.g., 100 = 1%)
    uint256 public constant DEPOSIT_COMMISSION = 100;      // 1%
    uint256 public constant WITHDRAWAL_COMMISSION = 100;   // 1%
    uint256 public constant REWARD_COMMISSION = 200;       // 2%
    uint256 public constant SWAP_COMMISSION = 30;          // 0.3%
    uint256 public constant BASIS_POINTS = 10000;

    // Security limits
    uint256 public maxDepositPerTx = 1000000e6;
    uint256 public maxWithdrawalPerTx = 500000e6;
    uint256 public maxRewardPerTx = 100000e18;
    uint256 public dailyLimitPerUser = 5000000e6;

    // Rate limiting structures
    mapping(address => uint256) public lastDepositTime;
    mapping(address => uint256) public dailyDepositAmount;
    mapping(address => uint256) public dailyDepositDay;

    // Commission stats
    struct BotCommissions {
        uint256 total;
        uint256 fromDeposits;
        uint256 fromWithdrawals;
        uint256 fromRewards;
        uint256 fromSwaps;
    }

    BotCommissions public commissionStats;
    
    // User state
    mapping(address => uint256) public userDeposits;
    mapping(address => uint256) public userRewards;
    mapping(address => bool) public blacklisted;
    mapping(address => uint256) public lastWithdrawalTime;

    // Events
    event Deposit(address indexed user, uint256 amount, uint256 commission);
    event Withdrawal(address indexed user, uint256 amount, uint256 commission);
    event RewardsClaimed(address indexed user, uint256 amount, uint256 commission);
    event SwapExecuted(address indexed user, address tokenIn, address tokenOut, uint256 amount, uint256 commission);
    event UserBlacklisted(address indexed user, bool status);
    event EmergencyWithdraw(address indexed user, uint256 amount);
    event SecurityLimitUpdated(string limitType, uint256 newLimit);
    event ContractPaused(address indexed pauser, uint256 timestamp);
    event ContractUnpaused(address indexed pauser, uint256 timestamp);

    modifier onlyNotBlacklisted(address user) {
        require(!blacklisted[user], "User is blacklisted");
        _;
    }

    modifier rateLimit(address user) {
        if (block.timestamp / 1 days != dailyDepositDay[user]) {
            dailyDepositDay[user] = block.timestamp / 1 days;
            dailyDepositAmount[user] = 0;
        }
        _;
    }

    constructor(address _usdc, address _wld, address _owner) {
        require(_usdc != address(0), "Invalid USDC address");
        require(_wld != address(0), "Invalid WLD address");
        require(_owner != address(0), "Invalid owner address");

        usdc = _usdc;
        wld = _wld;
        owner = _owner;

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(NEO_SIGNER_ROLE, msg.sender);
        _grantRole(TRINITY_SIGNER_ROLE, msg.sender);
        _grantRole(MORPHEO_SIGNER_ROLE, msg.sender);
        _grantRole(CENTINELA_SIGNER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);
    }

    // ============ USER DIRECT OPERATIONS (Wallet Normal) ============

    /**
     * @dev Usuario deposita USDC directamente (sin bot signer)
     */
    function deposit(uint256 amount) 
        external 
        nonReentrant
        whenNotPaused
        onlyNotBlacklisted(msg.sender)
        rateLimit(msg.sender)
    {
        require(amount > 0, "Amount must be > 0");
        require(amount <= maxDepositPerTx, "Exceeds max deposit per transaction");
        
        dailyDepositAmount[msg.sender] += amount;
        require(dailyDepositAmount[msg.sender] <= dailyLimitPerUser, "Exceeds daily deposit limit");

        uint256 commission = (amount * DEPOSIT_COMMISSION) / BASIS_POINTS;
        uint256 netDeposit = amount - commission;

        require(
            IERC20(usdc).transferFrom(msg.sender, address(this), amount),
            "USDC transfer failed"
        );
        require(
            IERC20(usdc).transfer(owner, commission),
            "Commission transfer failed"
        );

        userDeposits[msg.sender] += netDeposit;
        commissionStats.total += commission;
        commissionStats.fromDeposits += commission;

        emit Deposit(msg.sender, amount, commission);
    }

    /**
     * @dev Usuario retira sus fondos directamente
     */
    function withdraw(uint256 amount) 
        external 
        nonReentrant
        whenNotPaused
        onlyNotBlacklisted(msg.sender)
    {
        require(amount > 0, "Amount must be > 0");
        require(amount <= maxWithdrawalPerTx, "Exceeds max withdrawal per transaction");
        require(userDeposits[msg.sender] >= amount, "Insufficient balance");

        require(
            block.timestamp >= lastWithdrawalTime[msg.sender] + 1 hours,
            "Withdrawal rate limit exceeded"
        );

        uint256 commission = (amount * WITHDRAWAL_COMMISSION) / BASIS_POINTS;
        uint256 netWithdrawal = amount - commission;

        userDeposits[msg.sender] -= amount;
        lastWithdrawalTime[msg.sender] = block.timestamp;

        require(
            IERC20(usdc).transfer(msg.sender, netWithdrawal),
            "Withdrawal transfer failed"
        );
        require(
            IERC20(usdc).transfer(owner, commission),
            "Commission transfer failed"
        );

        commissionStats.total += commission;
        commissionStats.fromWithdrawals += commission;

        emit Withdrawal(msg.sender, amount, commission);
    }

    /**
     * @dev Usuario reclama recompensas directamente
     */
    function claimRewards(uint256 amount) 
        external 
        nonReentrant
        whenNotPaused
        onlyNotBlacklisted(msg.sender)
    {
        require(amount > 0, "Amount must be > 0");
        require(amount <= maxRewardPerTx, "Exceeds max reward per transaction");
        require(userRewards[msg.sender] >= amount, "Insufficient rewards");

        uint256 commission = (amount * REWARD_COMMISSION) / BASIS_POINTS;
        uint256 netReward = amount - commission;

        userRewards[msg.sender] -= amount;

        require(
            IERC20(wld).transfer(msg.sender, netReward),
            "Reward transfer failed"
        );
        require(
            IERC20(wld).transfer(owner, commission),
            "Commission transfer failed"
        );

        commissionStats.total += commission;
        commissionStats.fromRewards += commission;

        emit RewardsClaimed(msg.sender, amount, commission);
    }

    /**
     * @dev Usuario hace swap directamente
     */
    function swap(address tokenIn, address tokenOut, uint256 amount) 
        external 
        nonReentrant
        whenNotPaused
        onlyNotBlacklisted(msg.sender)
    {
        require(tokenIn != address(0), "Invalid tokenIn address");
        require(tokenOut != address(0), "Invalid tokenOut address");
        require(amount > 0, "Amount must be > 0");

        uint256 commission = (amount * SWAP_COMMISSION) / BASIS_POINTS;

        require(
            IERC20(tokenIn).transferFrom(msg.sender, address(this), amount),
            "Token transfer failed"
        );
        require(
            IERC20(tokenIn).transfer(owner, commission),
            "Commission transfer to owner failed"
        );

        commissionStats.total += commission;
        commissionStats.fromSwaps += commission;

        emit SwapExecuted(msg.sender, tokenIn, tokenOut, amount, commission);
    }

    // ============ BOT SIGNER OPERATIONS (Automated) ============

    function processDeposit(address user, uint256 amount) 
        external 
        onlyRole(NEO_SIGNER_ROLE) 
        nonReentrant
        whenNotPaused
        onlyNotBlacklisted(user)
        rateLimit(user)
    {
        require(user != address(0), "Invalid user address");
        require(amount > 0, "Amount must be > 0");
        require(amount <= maxDepositPerTx, "Exceeds max deposit per transaction");
        
        dailyDepositAmount[user] += amount;
        require(dailyDepositAmount[user] <= dailyLimitPerUser, "Exceeds daily deposit limit");

        uint256 commission = (amount * DEPOSIT_COMMISSION) / BASIS_POINTS;
        uint256 netDeposit = amount - commission;

        require(
            IERC20(usdc).transferFrom(user, address(this), amount),
            "USDC transfer failed"
        );
        require(
            IERC20(usdc).transfer(owner, commission),
            "Commission transfer failed"
        );

        userDeposits[user] += netDeposit;
        commissionStats.total += commission;
        commissionStats.fromDeposits += commission;

        emit Deposit(user, amount, commission);
    }

    function processWithdrawal(address user, uint256 amount) 
        external 
        onlyRole(TRINITY_SIGNER_ROLE) 
        nonReentrant
        whenNotPaused
        onlyNotBlacklisted(user)
    {
        require(user != address(0), "Invalid user address");
        require(amount > 0, "Amount must be > 0");
        require(amount <= maxWithdrawalPerTx, "Exceeds max withdrawal per transaction");
        require(userDeposits[user] >= amount, "Insufficient balance");

        require(
            block.timestamp >= lastWithdrawalTime[user] + 1 hours,
            "Withdrawal rate limit exceeded"
        );

        uint256 commission = (amount * WITHDRAWAL_COMMISSION) / BASIS_POINTS;
        uint256 netWithdrawal = amount - commission;

        userDeposits[user] -= amount;
        lastWithdrawalTime[user] = block.timestamp;

        require(
            IERC20(usdc).transfer(user, netWithdrawal),
            "Withdrawal transfer failed"
        );
        require(
            IERC20(usdc).transfer(owner, commission),
            "Commission transfer failed"
        );

        commissionStats.total += commission;
        commissionStats.fromWithdrawals += commission;

        emit Withdrawal(user, amount, commission);
    }

    function processRewardsClaim(address user, uint256 amount) 
        external 
        onlyRole(MORPHEO_SIGNER_ROLE) 
        nonReentrant
        whenNotPaused
        onlyNotBlacklisted(user)
    {
        require(user != address(0), "Invalid user address");
        require(amount > 0, "Amount must be > 0");
        require(amount <= maxRewardPerTx, "Exceeds max reward per transaction");
        require(userRewards[user] >= amount, "Insufficient rewards");

        uint256 commission = (amount * REWARD_COMMISSION) / BASIS_POINTS;
        uint256 netReward = amount - commission;

        userRewards[user] -= amount;

        require(
            IERC20(wld).transfer(user, netReward),
            "Reward transfer failed"
        );
        require(
            IERC20(wld).transfer(owner, commission),
            "Commission transfer failed"
        );

        commissionStats.total += commission;
        commissionStats.fromRewards += commission;

        emit RewardsClaimed(user, amount, commission);
    }

    function processSwap(address tokenIn, address tokenOut, uint256 amount) 
        external 
        onlyRole(NEO_SIGNER_ROLE) 
        nonReentrant
        whenNotPaused
        onlyNotBlacklisted(msg.sender)
    {
        require(tokenIn != address(0), "Invalid token address");
        require(tokenOut != address(0), "Invalid tokenOut address");
        require(amount > 0, "Amount must be > 0");

        uint256 commission = (amount * SWAP_COMMISSION) / BASIS_POINTS;

        require(
            IERC20(tokenIn).transferFrom(msg.sender, address(this), commission),
            "Swap commission transfer failed"
        );
        require(
            IERC20(tokenIn).transfer(owner, commission),
            "Commission transfer to owner failed"
        );

        commissionStats.total += commission;
        commissionStats.fromSwaps += commission;

        emit SwapExecuted(msg.sender, tokenIn, tokenOut, amount, commission);
    }

    function distributeFreeRewards(address[] calldata recipients, uint256[] calldata amounts) 
        external 
        onlyRole(CENTINELA_SIGNER_ROLE)
        whenNotPaused
    {
        require(recipients.length == amounts.length, "Array length mismatch");
        require(recipients.length <= 100, "Max 100 recipients per batch");

        for (uint256 i = 0; i < recipients.length; i++) {
            require(!blacklisted[recipients[i]], "Recipient is blacklisted");
            userRewards[recipients[i]] += amounts[i];
        }
    }

    // ============ SECURITY FUNCTIONS ============

    function pause() public onlyRole(PAUSER_ROLE) {
        _pause();
        emit ContractPaused(msg.sender, block.timestamp);
    }

    function unpause() public onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
        emit ContractUnpaused(msg.sender, block.timestamp);
    }

    function setBlacklist(address user, bool status) public onlyRole(DEFAULT_ADMIN_ROLE) {
        blacklisted[user] = status;
        emit UserBlacklisted(user, status);
    }

    function updateSecurityLimits(
        uint256 newMaxDeposit,
        uint256 newMaxWithdrawal,
        uint256 newMaxReward,
        uint256 newDailyLimit
    ) public onlyRole(DEFAULT_ADMIN_ROLE) {
        maxDepositPerTx = newMaxDeposit;
        maxWithdrawalPerTx = newMaxWithdrawal;
        maxRewardPerTx = newMaxReward;
        dailyLimitPerUser = newDailyLimit;

        emit SecurityLimitUpdated("MAX_DEPOSIT", newMaxDeposit);
        emit SecurityLimitUpdated("MAX_WITHDRAWAL", newMaxWithdrawal);
        emit SecurityLimitUpdated("MAX_REWARD", newMaxReward);
        emit SecurityLimitUpdated("DAILY_LIMIT", newDailyLimit);
    }

    // ============ VIEW FUNCTIONS ============

    function getCommissionStats() external view returns (BotCommissions memory) {
        return commissionStats;
    }

    function getUserBalance(address user) external view returns (uint256) {
        return userDeposits[user];
    }

    function getUserRewards(address user) external view returns (uint256) {
        return userRewards[user];
    }

    function getDailyDepositAmount(address user) external view returns (uint256) {
        if (block.timestamp / 1 days != dailyDepositDay[user]) {
            return 0;
        }
        return dailyDepositAmount[user];
    }

    function isBlacklisted(address user) external view returns (bool) {
        return blacklisted[user];
    }

    function emergencyWithdraw(address token, uint256 amount) 
        external 
        onlyRole(DEFAULT_ADMIN_ROLE) 
        nonReentrant
    {
        require(amount > 0, "Amount must be > 0");
        require(
            IERC20(token).transfer(owner, amount),
            "Emergency withdraw failed"
        );
        emit EmergencyWithdraw(owner, amount);
    }
}
