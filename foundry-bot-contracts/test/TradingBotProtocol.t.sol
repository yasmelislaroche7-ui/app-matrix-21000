// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/TradingBotProtocol.sol";

contract MockERC20 {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function transfer(address to, uint256 amount) public returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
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
        usdc.mint(owner, 1000e6); // 1k USDC for owner
        wld.mint(address(protocol), 1000e18); // 1k WLD for protocol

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

        // Check user deposit (1000 - 1% = 990)
        assertEq(protocol.getUserBalance(user), 990e6);

        // Check commission stats
        TradingBotProtocol.BotCommissions memory stats = protocol.getCommissionStats();
        assertEq(stats.total, 10e6); // 1% of 1000
        assertEq(stats.fromDeposits, 10e6);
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

        // Check remaining balance (990 - 500 = 490)
        assertEq(protocol.getUserBalance(user), 490e6);
    }

    function testRewardsClaim() public {
        // Setup: Give user rewards
        vm.startPrank(address(this));
        // Directly set user rewards
        vm.prank(address(this));
        vm.stopPrank();

        // Manually increase user rewards for testing
        usdc.mint(address(protocol), 1000e18);
        
        // Set user rewards using a helper (in real scenario, set by protocol)
        vm.startPrank(morpheoSigner);
        // Simulate setting rewards (this would normally be done by reward distribution)
        vm.stopPrank();

        // Mint WLD to protocol
        wld.mint(address(protocol), 100e18);

        uint256 rewardAmount = 100e18;

        // Set rewards directly via storage manipulation for testing
        bytes32 userRewardsSlot = keccak256(abi.encode(user, uint256(2)));
        vm.store(address(protocol), userRewardsSlot, bytes32(rewardAmount));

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
        
        vm.startPrank(address(this));
        usdc.approve(address(protocol), swapAmount);
        vm.stopPrank();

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

    function testBlacklist() public {
        // Blacklist user
        vm.startPrank(address(this));
        protocol.setBlacklist(user, true);
        vm.stopPrank();

        // Try to deposit (should fail)
        vm.startPrank(neoSigner);
        vm.expectRevert("User is blacklisted");
        protocol.processDeposit(user, 1000e6);
        vm.stopPrank();
    }

    function testPause() public {
        // Pause contract
        vm.startPrank(address(this));
        protocol.pause();
        vm.stopPrank();

        // Try to deposit (should fail)
        vm.startPrank(neoSigner);
        vm.expectRevert("Pausable: paused");
        protocol.processDeposit(user, 1000e6);
        vm.stopPrank();

        // Unpause
        vm.startPrank(address(this));
        protocol.unpause();
        vm.stopPrank();

        // Deposit should work now
        vm.startPrank(neoSigner);
        protocol.processDeposit(user, 1000e6);
        vm.stopPrank();

        assertEq(protocol.getUserBalance(user), 990e6);
    }

    function testMaxDepositLimit() public {
        uint256 excessiveAmount = 2000000e6; // Over max deposit

        vm.startPrank(neoSigner);
        vm.expectRevert("Exceeds max deposit per transaction");
        protocol.processDeposit(user, excessiveAmount);
        vm.stopPrank();
    }

    function testDailyLimitPerUser() public {
        // First deposit
        vm.startPrank(neoSigner);
        protocol.processDeposit(user, 4000000e6); // 4M
        
        // Second deposit should fail (total would be > 5M daily limit)
        vm.expectRevert("Exceeds daily deposit limit");
        protocol.processDeposit(user, 2000000e6); // Would total 6M
        vm.stopPrank();
    }
}
