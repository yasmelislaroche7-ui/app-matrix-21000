// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract TradingBotProtocol is AccessControl, ReentrancyGuard {
    bytes32 public constant NEO_SIGNER_ROLE = keccak256("NEO_SIGNER");
    bytes32 public constant TRINITY_SIGNER_ROLE = keccak256("TRINITY_SIGNER");
    bytes32 public constant MORPHEO_SIGNER_ROLE = keccak256("MORPHEO_SIGNER");
    bytes32 public constant CENTINELA_SIGNER_ROLE = keccak256("CENTINELA_SIGNER");

    address public usdc;
    address public wld;
    address public owner;

    uint256 public constant DEPOSIT_COMMISSION = 100;
    uint256 public constant WITHDRAWAL_COMMISSION = 100;
    uint256 public constant REWARD_COMMISSION = 200;
    uint256 public constant SWAP_COMMISSION = 30;

    struct BotCommissions {
        uint256 total;
        uint256 fromDeposits;
        uint256 fromWithdrawals;
        uint256 fromRewards;
        uint256 fromSwaps;
    }

    BotCommissions public commissionStats;
    mapping(address => uint256) public userDeposits;
    mapping(address => uint256) public userRewards;

    event Deposit(address indexed user, uint256 amount, uint256 commission);
    event Withdrawal(address indexed user, uint256 amount, uint256 commission);
    event RewardsClaimed(address indexed user, uint256 amount, uint256 commission);
    event SwapExecuted(address indexed token, uint256 amount, uint256 commission);

    constructor(address _usdc, address _wld, address _owner) {
        usdc = _usdc;
        wld = _wld;
        owner = _owner;
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(NEO_SIGNER_ROLE, msg.sender);
        _grantRole(TRINITY_SIGNER_ROLE, msg.sender);
        _grantRole(MORPHEO_SIGNER_ROLE, msg.sender);
        _grantRole(CENTINELA_SIGNER_ROLE, msg.sender);
    }

    function processDeposit(address user, uint256 amount) external onlyRole(NEO_SIGNER_ROLE) nonReentrant {
        require(amount > 0, "Amount must be > 0");
        uint256 commission = (amount * DEPOSIT_COMMISSION) / 10000;
        uint256 netDeposit = amount - commission;
        IERC20(usdc).transferFrom(user, address(this), amount);
        IERC20(usdc).transfer(owner, commission);
        userDeposits[user] += netDeposit;
        commissionStats.total += commission;
        commissionStats.fromDeposits += commission;
        emit Deposit(user, amount, commission);
    }

    function processWithdrawal(address user, uint256 amount) external onlyRole(TRINITY_SIGNER_ROLE) nonReentrant {
        require(userDeposits[user] >= amount, "Insufficient balance");
        uint256 commission = (amount * WITHDRAWAL_COMMISSION) / 10000;
        uint256 netWithdrawal = amount - commission;
        userDeposits[user] -= amount;
        IERC20(usdc).transfer(user, netWithdrawal);
        IERC20(usdc).transfer(owner, commission);
        commissionStats.total += commission;
        commissionStats.fromWithdrawals += commission;
        emit Withdrawal(user, amount, commission);
    }

    function processRewardsClaim(address user, uint256 amount) external onlyRole(MORPHEO_SIGNER_ROLE) nonReentrant {
        require(userRewards[user] >= amount, "Insufficient rewards");
        uint256 commission = (amount * REWARD_COMMISSION) / 10000;
        uint256 netReward = amount - commission;
        userRewards[user] -= amount;
        IERC20(wld).transfer(user, netReward);
        IERC20(wld).transfer(owner, commission);
        commissionStats.total += commission;
        commissionStats.fromRewards += commission;
        emit RewardsClaimed(user, amount, commission);
    }

    function processSwap(address token, uint256 amount) external onlyRole(NEO_SIGNER_ROLE) nonReentrant {
        require(amount > 0, "Amount must be > 0");
        uint256 commission = (amount * SWAP_COMMISSION) / 10000;
        IERC20(token).transferFrom(msg.sender, address(this), commission);
        IERC20(token).transfer(owner, commission);
        commissionStats.total += commission;
        commissionStats.fromSwaps += commission;
        emit SwapExecuted(token, amount, commission);
    }

    function distributeFreeRewards(address[] calldata recipients, uint256[] calldata amounts) external onlyRole(CENTINELA_SIGNER_ROLE) {
        require(recipients.length == amounts.length, "Array mismatch");
        for (uint256 i = 0; i < recipients.length; i++) {
            userRewards[recipients[i]] += amounts[i];
        }
    }

    function getCommissionStats() external view returns (BotCommissions memory) {
        return commissionStats;
    }

    function getUserBalance(address user) external view returns (uint256) {
        return userDeposits[user];
    }

    function getUserRewards(address user) external view returns (uint256) {
        return userRewards[user];
    }
}
