// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/TradingBotProtocol.sol";

contract MockERC20 {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function transfer(address to, uint256 amount) public returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public returns (bool) {
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function approve(address spender, uint256 amount) public returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function mint(address to, uint256 amount) public {
        balanceOf[to] += amount;
    }
}

contract TradingBotProtocolTest is Test {
    TradingBotProtocol public protocol;
    MockERC20 public usdc;
    MockERC20 public wld;

    address owner = address(0x1);
    address neoSigner = address(0x2);
    address trinitySigner = address(0x3);
    address morpheoSigner = address(0x4);
    address centinelaSigner = address(0x5);
    address user = address(0x6);

    function setUp() public {
        usdc = new MockERC20();
        wld = new MockERC20();

        protocol = new TradingBotProtocol(address(usdc), address(wld), owner);

        // Setup signers
        vm.startPrank(address(this));
        protocol.grantRole(protocol.NEO_SIGNER_ROLE(), neoSigner);
        protocol.grantRole(protocol.TRINITY_SIGNER_ROLE(), trinitySigner);
        protocol.grantRole(protocol.MORPHEO_SIGNER_ROLE(), morpheoSigner);
        protocol.grantRole(protocol.CENTINELA_SIGNER_ROLE(), centinelaSigner);
        vm.stopPrank();

        // Mint tokens
        usdc.mint(user, 10000e6); // 10k USDC
        wld.mint(user, 1000e18); // 1k WLD

        // Approve protocol
        vm.startPrank(user);
        usdc.approve(address(protocol), type(uint256).max);
        wld.approve(address(protocol), type(uint256).max);
        vm.stopPrank();
    }

    function testDeposit() public {
        uint256 depositAmount = 1000e6; // 1000 USDC

        vm.startPrank(neoSigner);
        protocol.processDeposit(user, depositAmount);
        vm.stopPrank();

        // Check user deposit
        assertEq(protocol.getUserBalance(user), 990e6); // 1000 - 1% commission

        // Check commission
        TradingBotProtocol.BotCommissions memory stats = protocol.getCommissionStats();
        assertEq(stats.total, 10e6); // 1% of 1000
    }

    function testWithdrawal() public {
        // First deposit
        uint256 depositAmount = 1000e6;
        vm.startPrank(neoSigner);
        protocol.processDeposit(user, depositAmount);
        vm.stopPrank();

        // Then withdraw
        uint256 withdrawAmount = 500e6;
        vm.startPrank(trinitySigner);
        protocol.processWithdrawal(user, withdrawAmount);
        vm.stopPrank();

        // Check remaining balance
        assertEq(protocol.getUserBalance(user), 490e6); // 990 - 500 = 490
    }

    function testRewardsClaim() public {
        // Setup user rewards (normally from bot trading)
        vm.startPrank(address(this));
        // Would be set by protocol during reward distribution
        vm.stopPrank();

        // Mint WLD to protocol for rewards
        wld.mint(address(protocol), 100e18);

        // Manually set rewards (in production, set by Morpheo during reward distribution)
        vm.store(address(protocol), keccak256(abi.encode(user, bytes32(4))), bytes32(uint256(100e18)));

        uint256 rewardAmount = 100e18;

        vm.startPrank(morpheoSigner);
        protocol.processRewardsClaim(user, rewardAmount);
        vm.stopPrank();

        // Check that commission was deducted (2%)
        TradingBotProtocol.BotCommissions memory stats = protocol.getCommissionStats();
        assertEq(stats.fromRewards, 2e18); // 2% of 100
    }

    function testSwapCommission() public {
        uint256 swapAmount = 1000e18;
        usdc.mint(address(this), swapAmount);
        usdc.approve(address(protocol), swapAmount);

        vm.startPrank(neoSigner);
        protocol.processSwap(address(usdc), swapAmount);
        vm.stopPrank();

        // Check commission (0.3%)
        TradingBotProtocol.BotCommissions memory stats = protocol.getCommissionStats();
        assertEq(stats.fromSwaps, 3e15); // 0.3% of 1000
    }

    function testCommissionConsolidation() public {
        // Verify all commissions go to owner
        uint256 ownerInitialBalance = usdc.balanceOf(owner);

        // Process deposit (1% commission)
        vm.startPrank(neoSigner);
        protocol.processDeposit(user, 1000e6);
        vm.stopPrank();

        uint256 ownerFinalBalance = usdc.balanceOf(owner);
        assertEq(ownerFinalBalance - ownerInitialBalance, 10e6); // 1% of 1000
    }
}
