/**
 * Smart Contract Configuration
 * Manages integration with CommissionManager and WorldSwapV3Adapter
 * 
 * Official Uniswap V3 addresses sourced from:
 * https://docs.uniswap.org/contracts/v3/reference/deployments/WorldChain-deployments
 * 
 * ABIs from:
 * - @uniswap/v3-core
 * - @uniswap/v3-periphery
 */

import { isAddress } from 'ethers';
import {
  ERC20_ABI,
  UNISWAP_V3_POOL_ABI,
  UNISWAP_V3_FACTORY_ABI,
  SWAP_ROUTER_ABI,
  QUOTER_V2_ABI,
  NONFUNGIBLE_POSITION_MANAGER_ABI,
} from './contractAbis';

export const SMART_CONTRACT_CONFIG = {
  // Commission Manager (UUPS Proxy)
  // Official deployment on World Chain
  commissionManager: {
    address: import.meta.env.VITE_COMMISSION_MANAGER_ADDRESS || "0x5474c309e985c6b4fc623acf01ade604da781e52",
    ownerWallet: import.meta.env.VITE_OWNER_WALLET || "0xf64631733443d6d3c637fef03de7e24088daf12c",
  },

  // Official Uniswap V3 Contracts on World Chain
  // These are verified and deployed by Uniswap governance
  uniswap: {
    factory: {
      address: "0x7a5028BDa40e7B173C278C5342087826455ea25a",
      abi: UNISWAP_V3_FACTORY_ABI,
    },
    swapRouter: {
      address: "0x091AD9e2e6e5eD44c1c66dB50e49A601F9f36cF6",
      abi: SWAP_ROUTER_ABI,
    },
    universalRouter: {
      address: "0x8ac7bee993bb44dab564ea4bc9ea67bf9eb5e743",
      abi: SWAP_ROUTER_ABI,
    },
    positionManager: {
      address: "0xec12a9F9a09f50550686363766Cc153D03c27b5e",
      abi: NONFUNGIBLE_POSITION_MANAGER_ABI,
    },
    quoterV2: {
      address: "0x10158D43e6cc414deE1Bd1eB0EfC6a5cBCfF244c",
      abi: QUOTER_V2_ABI,
    },
    permit2: {
      address: "0x000000000022D473030F116dDEE9F6B43aC78BA3",
      abi: [], // Standard ERC20 Permit2 interface
    },
  },

  // Adapter for Uniswap V3 Integration
  // This is your custom WorldSwapV3Adapter contract that manages commissions
  adapter: {
    address: import.meta.env.VITE_ADAPTER_ADDRESS || "0x1234567890123456789012345678901234567890",
    // TODO: Deploy your WorldSwapV3Adapter and update the address above
    swapRouter: import.meta.env.VITE_SWAP_ROUTER || "0x091AD9e2e6e5eD44c1c66dB50e49A601F9f36cF6",
  },

  // Pool Addresses (all 3 pools)
  // Verified from Uniswap V3 on World Chain
  pools: {
    "1": {
      name: "WLD/USDC",
      address: import.meta.env.VITE_POOL_1_ADDRESS || "0x610E319b3A3Ab56A0eD5562927D37c233774ba39",
      abi: UNISWAP_V3_POOL_ABI,
      tokens: ["WLD", "USDC"],
      fee: 10000,  // 1% fee tier for all pools
      feeBasisPoints: 10000,
      poolId: "wldUsdc",
      token0Symbol: "WLD",
      token1Symbol: "USDC",
    },
    "2": {
      name: "SUSHI/WLD",
      address: import.meta.env.VITE_POOL_2_ADDRESS || "0xE2b3BBE86dA7463e3995488ad07D832760906E54",
      abi: UNISWAP_V3_POOL_ABI,
      tokens: ["SUSHI", "WLD"],
      fee: 10000,  // 1% fee tier for all pools
      feeBasisPoints: 10000,
      poolId: "sushiWld",
      token0Symbol: "SUSHI",
      token1Symbol: "WLD",
    },
    "3": {
      name: "SUSHI/USDC",
      address: import.meta.env.VITE_POOL_3_ADDRESS || "0x7236180784E5F17a18F9B3f7c321abfD4fd4FcDE",
      abi: UNISWAP_V3_POOL_ABI,
      tokens: ["SUSHI", "USDC"],
      fee: 10000,  // 1% fee tier for all pools
      feeBasisPoints: 10000,
      poolId: "sushiUsdc",
      token0Symbol: "SUSHI",
      token1Symbol: "USDC",
    },
  },

  // Token Addresses on World Chain
  // Verified from Worldscan and official sources
  tokens: {
    WLD: {
      address: import.meta.env.VITE_WLD_ADDRESS || "0x2cFc85d8E48F8EAB294be644d9E25C3030863003",
      abi: ERC20_ABI,
      decimals: 18,
      symbol: "WLD",
    },
    USDC: {
      address: import.meta.env.VITE_USDC_ADDRESS || "0x79A02482A880bCE3F13E09da970dC34dB4cD24D1",
      abi: ERC20_ABI,
      decimals: 6,
      symbol: "USDC",
    },
    WETH: {
      address: "0x4200000000000000000000000000000000000006",
      abi: ERC20_ABI,
      decimals: 18,
      symbol: "WETH",
    },
    SUSHI: {
      address: import.meta.env.VITE_SUSHI_ADDRESS || "0xab09A728E53d3d6BC438BE95eeD46Da0Bbe7FB38",
      abi: ERC20_ABI,
      decimals: 18,
      symbol: "SUSHI",
    },
  },

  // Commission Rates (basis points: 100 = 1%)
  commissions: {
    deposit: 100,      // 1%
    swap: 100,         // 1%
    reward: 200,       // 2%
  },

  // Network Configuration
  network: {
    name: "World Chain",
    chainId: 480,      // World Chain ID
    rpcUrl: import.meta.env.VITE_RPC_URL || "https://worldchain-rpc.example.com",
  },
};

/**
 * Calculate commission amount
 */
export function calculateCommission(
  amount: number,
  type: "deposit" | "swap" | "reward"
): number {
  const rate = SMART_CONTRACT_CONFIG.commissions[type];
  return (amount * rate) / 10000;
}

/**
 * Calculate net amount after commission
 */
export function calculateNetAmount(
  amount: number,
  type: "deposit" | "swap" | "reward"
): number {
  const commission = calculateCommission(amount, type);
  return amount - commission;
}

/**
 * Get commission details
 */
export function getCommissionDetails(
  amount: number,
  type: "deposit" | "swap" | "reward"
) {
  const commission = calculateCommission(amount, type);
  const net = calculateNetAmount(amount, type);

  return {
    gross: amount,
    commission,
    net,
    commissionRate: SMART_CONTRACT_CONFIG.commissions[type] / 100,
    ownerWallet: SMART_CONTRACT_CONFIG.commissionManager.ownerWallet,
  };
}

/**
 * Validate smart contract addresses
 */
export function validateSmartContractConfig(): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check critical addresses
  if (!SMART_CONTRACT_CONFIG.commissionManager.address || SMART_CONTRACT_CONFIG.commissionManager.address === "0x") {
    errors.push("CommissionManager address not configured");
  }

  if (!SMART_CONTRACT_CONFIG.adapter.address || SMART_CONTRACT_CONFIG.adapter.address === "0x") {
    errors.push("Adapter address not configured");
  }

  if (!SMART_CONTRACT_CONFIG.commissionManager.ownerWallet || SMART_CONTRACT_CONFIG.commissionManager.ownerWallet === "0x") {
    errors.push("Owner wallet not configured");
  }

  // Check pool addresses
  Object.values(SMART_CONTRACT_CONFIG.pools).forEach((pool) => {
    if (!pool.address || pool.address === "0x") {
      errors.push(`Pool ${pool.name} address not configured`);
    }
  });

  // Check token addresses
  Object.entries(SMART_CONTRACT_CONFIG.tokens).forEach(([symbol, token]) => {
    if (!token.address || token.address === "0x") {
      errors.push(`Token ${symbol} address not configured`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Format commission for display
 */
export function formatCommissionDisplay(
  amount: number,
  type: "deposit" | "swap" | "reward"
): string {
  const details = getCommissionDetails(amount, type);
  const rate = details.commissionRate;

  return `${rate}% commission (${details.commission.toFixed(4)} → Owner's Wallet)`;
}

/**
 * Validate Uniswap V3 Protocol Integrity
 * Ensures all contract addresses are official and unchanged
 */
export function validateUniswapV3Integrity(): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Official Uniswap V3 contract addresses on World Chain
  const OFFICIAL_ADDRESSES = {
    factory: "0x7a5028BDa40e7B173C278C5342087826455ea25a",
    swapRouter: "0x091AD9e2e6e5eD44c1c66dB50e49A601F9f36cF6",
    universalRouter: "0x8ac7bee993bb44dab564ea4bc9ea67bf9eb5e743",
    positionManager: "0xec12a9F9a09f50550686363766Cc153D03c27b5e",
    quoterV2: "0x10158D43e6cc414deE1Bd1eB0EfC6a5cBCfF244c",
    permit2: "0x000000000022D473030F116dDEE9F6B43aC78BA3",
  };

  // Verify Uniswap V3 Factory
  if (SMART_CONTRACT_CONFIG.uniswap.factory.address !== OFFICIAL_ADDRESSES.factory) {
    errors.push(`Factory address mismatch. Expected ${OFFICIAL_ADDRESSES.factory}`);
  }

  // Verify SwapRouter
  if (SMART_CONTRACT_CONFIG.uniswap.swapRouter.address !== OFFICIAL_ADDRESSES.swapRouter) {
    errors.push(`SwapRouter address mismatch. Expected ${OFFICIAL_ADDRESSES.swapRouter}`);
  }

  // Verify Position Manager
  if (SMART_CONTRACT_CONFIG.uniswap.positionManager.address !== OFFICIAL_ADDRESSES.positionManager) {
    errors.push(`Position Manager address mismatch. Expected ${OFFICIAL_ADDRESSES.positionManager}`);
  }

  // Verify QuoterV2
  if (SMART_CONTRACT_CONFIG.uniswap.quoterV2.address !== OFFICIAL_ADDRESSES.quoterV2) {
    errors.push(`QuoterV2 address mismatch. Expected ${OFFICIAL_ADDRESSES.quoterV2}`);
  }

  // Verify fee tiers
  Object.values(SMART_CONTRACT_CONFIG.pools).forEach((pool) => {
    if (pool.feeBasisPoints !== 10000) {
      errors.push(`Pool ${pool.name} has invalid fee tier. All pools must use 1% (10000 bps)`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate Pool Integrity
 * Ensures pool is registered and has correct configuration
 */
export function validatePoolIntegrity(poolId: string): {
  isValid: boolean;
  pool: (typeof SMART_CONTRACT_CONFIG.pools)[keyof typeof SMART_CONTRACT_CONFIG.pools] | null;
  errors: string[];
} {
  const pool = SMART_CONTRACT_CONFIG.pools[poolId as keyof typeof SMART_CONTRACT_CONFIG.pools];
  const errors: string[] = [];

  if (!pool) {
    errors.push(`Pool ${poolId} not found in configuration`);
    return { isValid: false, pool: null, errors };
  }

  // Validate pool address
  if (!pool.address || pool.address === "0x" || pool.address === "0x0") {
    errors.push(`Pool ${poolId} address not configured`);
  } else if (!isAddress(pool.address)) {
    errors.push(`Pool ${poolId} address is invalid: ${pool.address}`);
  }

  // Validate fee tier
  if (pool.feeBasisPoints !== 10000) {
    errors.push(`Pool ${poolId} has invalid fee tier. Expected 10000 (1%), got ${pool.feeBasisPoints}`);
  }

  // Validate tokens
  if (!pool.token0Symbol || !pool.token1Symbol) {
    errors.push(`Pool ${poolId} has missing token symbols`);
  }

  return {
    isValid: errors.length === 0,
    pool: errors.length === 0 ? pool : null,
    errors,
  };
}

/**
 * Validate Token Integrity
 * Ensures token is registered and has correct configuration
 */
export function validateTokenIntegrity(tokenSymbol: string): {
  isValid: boolean;
  token: (typeof SMART_CONTRACT_CONFIG.tokens)[keyof typeof SMART_CONTRACT_CONFIG.tokens] | null;
  errors: string[];
} {
  const token = SMART_CONTRACT_CONFIG.tokens[tokenSymbol as keyof typeof SMART_CONTRACT_CONFIG.tokens];
  const errors: string[] = [];

  if (!token) {
    errors.push(`Token ${tokenSymbol} not found in configuration`);
    return { isValid: false, token: null, errors };
  }

  // Validate token address
  if (!token.address || token.address === "0x" || token.address === "0x0") {
    errors.push(`Token ${tokenSymbol} address not configured`);
  } else if (!isAddress(token.address)) {
    errors.push(`Token ${tokenSymbol} address is invalid: ${token.address}`);
  }

  // Validate decimals
  if (token.decimals < 0 || token.decimals > 18) {
    errors.push(`Token ${tokenSymbol} has invalid decimals: ${token.decimals}`);
  }

  // Validate symbol
  if (token.symbol !== tokenSymbol) {
    errors.push(`Token symbol mismatch. Expected ${tokenSymbol}, got ${token.symbol}`);
  }

  return {
    isValid: errors.length === 0,
    token: errors.length === 0 ? token : null,
    errors,
  };
}

/**
 * Validate deposit amounts (no zero deposits)
 */
export function validateDepositAmounts(amount0: number | string, amount1: number | string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const amt0 = typeof amount0 === "string" ? parseFloat(amount0) : amount0;
  const amt1 = typeof amount1 === "string" ? parseFloat(amount1) : amount1;

  // Check for NaN
  if (isNaN(amt0) || isNaN(amt1)) {
    errors.push("Invalid amount format");
  }

  // Check for negative amounts
  if (amt0 < 0 || amt1 < 0) {
    errors.push("Amounts must be non-negative");
  }

  // Check for zero amounts (at least one must be > 0)
  if (amt0 <= 0 && amt1 <= 0) {
    errors.push("At least one token amount must be greater than 0");
  }

  // Check for extremely small amounts
  if ((amt0 > 0 && amt0 < 0.0001) || (amt1 > 0 && amt1 < 0.0001)) {
    errors.push("Amounts must be at least 0.0001 (too small to process)");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
