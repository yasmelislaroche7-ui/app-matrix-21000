// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title TradingBotProtocol
 * @dev Smart contract for 4 automated trading bots (Neo, Trinity, Morpheo, Centinela)
 * @notice All commissions consolidate to Owner's address. Bots act as automated signers 24/7
 */
contract TradingBotProtocol is AccessControl, ReentrancyGuard {
    // Roles for each bot signer
    bytes32 public constant NEO_SIGNER_ROLE = keccak256("NEO_SIGNER");
    bytes32 public constant TRINITY_SIGNER_ROLE = keccak256("TRINITY_SIGNER");
    bytes32 public constant MORPHEO_SIGNER_ROLE = keccak256("MORPHEO_SIGNER");
    bytes32 public constant CENTINELA_SIGNER_ROLE = keccak256("CENTINELA_SIGNER");

    // Token addresses
    address public usdc;
    address public wld;
    address public owner;

    // Commission structure
    uint256 public constant DEPOSIT_COMMISSION_PERCENT = 100; // 1% (in basis points: 100/10000 = 1%)
    uint256 public constant WITHDRAWAL_COMMISSION_PERCENT = 100; // 1%
    uint256 public constant REWARD_COMMISSION_PERCENT = 200; // 2%
    uint256 public constant SWAP_COMMISSION_PERCENT = 30; // 0.3%
    uint256 public constant CENTINELA_PERCENT = 500; // 5% of commissions

    // Bot commission tracking
    struct BotCommissions {
        uint256 total;
        uint256 fromDeposits;
        uint256 fromWithdrawals;
        uint256 fromRewards;
        uint256 fromSwaps;
    }

    BotCommissions public commissionStats;

    // User deposit tracking
    mapping(address => uint256) public userDeposits;
    mapping(address => uint256) public userRewards;

    // Events
    event Deposit(address indexed user, uint256 amount, uint256 commission, address indexed signer);
    event Withdrawal(address indexed user, uint256 amount, uint256 commission, address indexed signer);
    event RewardsClaimed(address indexed user, uint256 amount, uint256 commission, address indexed signer);
    event SwapExecuted(address indexed token, uint256 amount, uint256 commission, address indexed signer);
    event CommissionConsolidated(uint256 amount, address indexed recipient);

    modifier onlyBotSigner() {
        require(
            hasRole(NEO_SIGNER_ROLE, msg.sender) ||
            hasRole(TRINITY_SIGNER_ROLE, msg.sender) ||
            hasRole(MORPHEO_SIGNER_ROLE, msg.sender) ||
            hasRole(CENTINELA_SIGNER_ROLE, msg.sender),
            "Only bot signers can execute"
        );
        _;
    }

    constructor(address _usdc, address _wld, address _owner) {
        usdc = _usdc;
        wld = _wld;
        owner = _owner;

        // Grant default admin role to contract deployer
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        
        // Grant bot signer roles (in production, these would be deployed bot accounts)
        _grantRole(NEO_SIGNER_ROLE, msg.sender);
        _grantRole(TRINITY_SIGNER_ROLE, msg.sender);
        _grantRole(MORPHEO_SIGNER_ROLE, msg.sender);
        _grantRole(CENTINELA_SIGNER_ROLE, msg.sender);
    }

    /**
     * @dev Process deposit with Neo signer (1% commission)
     * @param user Address of user depositing
     * @param amount Amount to deposit in USDC
     */
    function processDeposit(address user, uint256 amount) 
        external 
        onlyRole(NEO_SIGNER_ROLE) 
        nonReentrant 
    {
        require(amount > 0, "Amount must be greater than 0");
        
        uint256 commission = (amount * DEPOSIT_COMMISSION_PERCENT) / 10000;
        uint256 netDeposit = amount - commission;

        // Transfer USDC from user to contract
        IERC20(usdc).transferFrom(user, address(this), amount);

        // Send commission to owner
        IERC20(usdc).transfer(owner, commission);

        // Track deposit
        userDeposits[user] += netDeposit;
        commissionStats.total += commission;
        commissionStats.fromDeposits += commission;

        emit Deposit(user, amount, commission, msg.sender);
    }

    /**
     * @dev Process withdrawal with Trinity signer (1% commission)
     * @param user Address of user withdrawing
     * @param amount Amount to withdraw
     */
    function processWithdrawal(address user, uint256 amount) 
        external 
        onlyRole(TRINITY_SIGNER_ROLE) 
        nonReentrant 
    {
        require(userDeposits[user] >= amount, "Insufficient balance");
        
        uint256 commission = (amount * WITHDRAWAL_COMMISSION_PERCENT) / 10000;
        uint256 netWithdrawal = amount - commission;

        userDeposits[user] -= amount;

        // Send net withdrawal to user
        IERC20(usdc).transfer(user, netWithdrawal);

        // Send commission to owner
        IERC20(usdc).transfer(owner, commission);

        commissionStats.total += commission;
        commissionStats.fromWithdrawals += commission;

        emit Withdrawal(user, amount, commission, msg.sender);
    }

    /**
     * @dev Process reward claims with Morpheo signer (2% commission)
     * @param user Address claiming rewards
     * @param amount Reward amount in WLD
     */
    function processRewardsClaim(address user, uint256 amount) 
        external 
        onlyRole(MORPHEO_SIGNER_ROLE) 
        nonReentrant 
    {
        require(userRewards[user] >= amount, "Insufficient reward balance");
        
        uint256 commission = (amount * REWARD_COMMISSION_PERCENT) / 10000;
        uint256 netReward = amount - commission;

        userRewards[user] -= amount;

        // Send net rewards to user in WLD
        IERC20(wld).transfer(user, netReward);

        // Send commission to owner in WLD
        IERC20(wld).transfer(owner, commission);

        commissionStats.total += commission;
        commissionStats.fromRewards += commission;

        emit RewardsClaimed(user, amount, commission, msg.sender);
    }

    /**
     * @dev Process smart swap with Neo signer (0.3% commission)
     * @param token Address of token being swapped
     * @param amount Amount to swap
     */
    function processSwap(address token, uint256 amount) 
        external 
        onlyRole(NEO_SIGNER_ROLE) 
        nonReentrant 
    {
        require(amount > 0, "Amount must be greater than 0");
        
        uint256 commission = (amount * SWAP_COMMISSION_PERCENT) / 10000;
        uint256 centinelaShare = (commission * CENTINELA_PERCENT) / 10000;

        // In production: Execute actual swap on Uniswap V3
        // For now: Track commission
        IERC20(token).transferFrom(msg.sender, address(this), commission);
        IERC20(token).transfer(owner, commission);

        commissionStats.total += commission;
        commissionStats.fromSwaps += commission;

        emit SwapExecuted(token, amount, commission, msg.sender);
    }

    /**
     * @dev Centinela bot distributes free community rewards (5% of all commissions)
     * @param recipients Array of user addresses
     * @param amounts Array of reward amounts
     */
    function distributeFreeRewards(address[] calldata recipients, uint256[] calldata amounts) 
        external 
        onlyRole(CENTINELA_SIGNER_ROLE) 
        nonReentrant 
    {
        require(recipients.length == amounts.length, "Arrays must match");
        
        for (uint256 i = 0; i < recipients.length; i++) {
            userRewards[recipients[i]] += amounts[i];
        }
    }

    /**
     * @dev Get commission statistics
     * @return Commission breakdown
     */
    function getCommissionStats() external view returns (BotCommissions memory) {
        return commissionStats;
    }

    /**
     * @dev Get user balance
     * @param user User address
     * @return User deposit balance
     */
    function getUserBalance(address user) external view returns (uint256) {
        return userDeposits[user];
    }

    /**
     * @dev Get user rewards
     * @param user User address
     * @return User reward balance
     */
    function getUserRewards(address user) external view returns (uint256) {
        return userRewards[user];
    }

    /**
     * @dev Update bot signer address
     * @param botId Bot identifier (0=Neo, 1=Trinity, 2=Morpheo, 3=Centinela)
     * @param newSigner New signer address
     */
    function updateBotSigner(uint256 botId, address newSigner) 
        external 
        onlyRole(DEFAULT_ADMIN_ROLE) 
    {
        bytes32 role;
        if (botId == 0) role = NEO_SIGNER_ROLE;
        else if (botId == 1) role = TRINITY_SIGNER_ROLE;
        else if (botId == 2) role = MORPHEO_SIGNER_ROLE;
        else if (botId == 3) role = CENTINELA_SIGNER_ROLE;
        else revert("Invalid bot ID");

        _revokeRole(role, msg.sender);
        _grantRole(role, newSigner);
    }
}
