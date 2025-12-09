
import { ethers } from 'ethers';

// Uniswap V3 Router address on Worldchain Sepolia
export const UNISWAP_V3_ROUTER = '0xE592427A0AEce92De3Edee1F18E0157C05861564';
export const UNISWAP_V3_FACTORY = '0x1F98431c8aD98523631AE4a59f267346ea31F984';
export const NONFUNGIBLE_POSITION_MANAGER = '0xC36442b4a4522E871399CD717aBDD847Ab11FE88';

// Token addresses (estos deberían ser los reales en Worldchain)
export const WLD_TOKEN = '0x163f8C2467924be0ae7B5347228CABF260318753';
export const SUSHI_TOKEN = '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506';

// Uniswap V3 Router ABI (simplified)
export const ROUTER_ABI = [
  'function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96)) external payable returns (uint256 amountOut)',
];

// Uniswap V3 Position Manager ABI (simplified)
export const POSITION_MANAGER_ABI = [
  'function mint((address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min, address recipient, uint256 deadline)) external payable returns (uint256 tokenId, uint128 liquidity, uint256 amount0, uint256 amount1)',
  'function positions(uint256 tokenId) external view returns (uint96 nonce, address operator, address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint128 liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)',
  'function collect((uint256 tokenId, address recipient, uint128 amount0Max, uint128 amount1Max)) external payable returns (uint256 amount0, uint256 amount1)',
  'function decreaseLiquidity((uint256 tokenId, uint128 liquidity, uint256 amount0Min, uint256 amount1Min, uint256 deadline)) external payable returns (uint256 amount0, uint256 amount1)',
];

// ERC20 ABI
export const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
];

export function getSwapParams(
  tokenIn: string,
  tokenOut: string,
  amountIn: string,
  recipient: string,
  slippage: number = 0.5
) {
  const amountInWei = ethers.parseEther(amountIn);
  const amountOutMinimum = amountInWei * BigInt(Math.floor((100 - slippage) * 100)) / BigInt(10000);

  return {
    tokenIn,
    tokenOut,
    fee: 3000, // 0.3% fee tier
    recipient,
    deadline: Math.floor(Date.now() / 1000) + 60 * 20, // 20 minutes
    amountIn: amountInWei,
    amountOutMinimum,
    sqrtPriceLimitX96: 0,
  };
}

export function getMintParams(
  token0: string,
  token1: string,
  amount0: string,
  amount1: string,
  tickLower: number,
  tickUpper: number,
  recipient: string
) {
  return {
    token0,
    token1,
    fee: 3000,
    tickLower,
    tickUpper,
    amount0Desired: ethers.parseEther(amount0),
    amount1Desired: ethers.parseEther(amount1),
    amount0Min: 0,
    amount1Min: 0,
    recipient,
    deadline: Math.floor(Date.now() / 1000) + 60 * 20,
  };
}
