// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@uniswap/v3-periphery/contracts/interfaces/ISwapRouter.sol";
import "@uniswap/v3-core/contracts/interfaces/IUniswapV3Pool.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./CommissionManager.sol";

/**
 * @title WorldSwapV3Adapter
 * @dev Example adapter showing how to integrate CommissionManager with Uniswap V3
 * This handles swaps, deposits (add liquidity), and reward claims with automatic commission collection
 */
contract WorldSwapV3Adapter {
    
    ISwapRouter public immutable swapRouter;
    CommissionManager public commissionManager;
    
    // Pool fee tiers (0.3% = 3000)
    uint24 public constant POOL_FEE = 3000;
    
    // Pool addresses
    address public wldUsdcPool;
    address public sushiWldPool;
    address public sushiUsdcPool;
    
    constructor(
        address _swapRouter,
        address _commissionManager
    ) {
        swapRouter = ISwapRouter(_swapRouter);
        commissionManager = CommissionManager(_commissionManager);
    }
    
    /**
     * @dev Execute swap with automatic commission collection
     * Commission (1%) is automatically sent to owner's wallet
     */
    function swapWithCommission(
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 minAmountOut,
        address poolAddress
    ) external returns (uint256 amountOut) {
        // Verify pool
        require(commissionManager.isValidPool(poolAddress), "Invalid pool");
        
        // Transfer tokens from user
        IERC20(tokenIn).transferFrom(msg.sender, address(this), amountIn);
        
        // Collect commission (1%)
        uint256 commissionAmount = (amountIn * 100) / 10000;
        IERC20(tokenIn).approve(address(commissionManager), commissionAmount);
        commissionManager.collectSwapCommission(tokenIn, commissionAmount, poolAddress);
        
        // Execute swap with remaining amount
        uint256 amountToSwap = amountIn - commissionAmount;
        IERC20(tokenIn).approve(address(swapRouter), amountToSwap);
        
        ISwapRouter.ExactInputSingleParams memory params = ISwapRouter
            .ExactInputSingleParams({
                tokenIn: tokenIn,
                tokenOut: tokenOut,
                fee: POOL_FEE,
                recipient: msg.sender,
                deadline: block.timestamp + 300,
                amountIn: amountToSwap,
                amountOutMinimum: minAmountOut,
                sqrtPriceLimitX96: 0
            });
        
        amountOut = swapRouter.exactInputSingle(params);
        
        return amountOut;
    }
    
    /**
     * @dev Add liquidity with automatic commission collection
     * Commission (1%) is collected before adding to pool
     */
    function addLiquidityWithCommission(
        address token0,
        address token1,
        uint256 amount0,
        uint256 amount1,
        address poolAddress
    ) external returns (uint256 finalAmount0, uint256 finalAmount1) {
        // Verify pool
        require(commissionManager.isValidPool(poolAddress), "Invalid pool");
        
        // Transfer tokens from user
        IERC20(token0).transferFrom(msg.sender, address(this), amount0);
        IERC20(token1).transferFrom(msg.sender, address(this), amount1);
        
        // Collect commissions (1% each)
        uint256 commission0 = (amount0 * 100) / 10000;
        uint256 commission1 = (amount1 * 100) / 10000;
        
        IERC20(token0).approve(address(commissionManager), commission0);
        IERC20(token1).approve(address(commissionManager), commission1);
        
        commissionManager.collectDepositCommission(token0, commission0, poolAddress);
        commissionManager.collectDepositCommission(token1, commission1, poolAddress);
        
        // Calculate net amounts
        finalAmount0 = amount0 - commission0;
        finalAmount1 = amount1 - commission1;
        
        // TODO: Implement actual Uniswap V3 add liquidity call
        // This would involve calling the NonfungiblePositionManager
        // For now, we just return the amounts after commission
        
        return (finalAmount0, finalAmount1);
    }
    
    /**
     * @dev Claim accumulated fees with automatic commission collection
     * Commission (2%) is deducted from claimed fees
     */
    function claimFeesWithCommission(
        uint256 tokenId,
        address token0,
        address token1,
        address poolAddress,
        uint256 feesAccumulated0,
        uint256 feesAccumulated1
    ) external returns (uint256 netFees0, uint256 netFees1) {
        // Verify pool
        require(commissionManager.isValidPool(poolAddress), "Invalid pool");
        
        // Collect commissions (2% each)
        uint256 commission0 = (feesAccumulated0 * 200) / 10000;
        uint256 commission1 = (feesAccumulated1 * 200) / 10000;
        
        // Transfer fees to this contract first
        IERC20(token0).transferFrom(msg.sender, address(this), feesAccumulated0);
        IERC20(token1).transferFrom(msg.sender, address(this), feesAccumulated1);
        
        // Send commissions directly to owner
        IERC20(token0).approve(address(commissionManager), commission0);
        IERC20(token1).approve(address(commissionManager), commission1);
        
        commissionManager.collectRewardCommission(token0, commission0, poolAddress);
        commissionManager.collectRewardCommission(token1, commission1, poolAddress);
        
        // Send net fees to user
        netFees0 = feesAccumulated0 - commission0;
        netFees1 = feesAccumulated1 - commission1;
        
        IERC20(token0).transfer(msg.sender, netFees0);
        IERC20(token1).transfer(msg.sender, netFees1);
        
        return (netFees0, netFees1);
    }
}
