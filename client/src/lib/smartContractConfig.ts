/**
 * Smart Contract Configuration
 * Manages integration with CommissionManager and WorldSwapV3Adapter
 */

export const SMART_CONTRACT_CONFIG = {
  // Commission Manager (UUPS Proxy)
  commissionManager: {
    address: import.meta.env.VITE_COMMISSION_MANAGER_ADDRESS || "0x",
    ownerWallet: import.meta.env.VITE_OWNER_WALLET || "0x",
  },

  // Adapter for Uniswap V3 Integration
  adapter: {
    address: import.meta.env.VITE_ADAPTER_ADDRESS || "0x",
    swapRouter: import.meta.env.VITE_SWAP_ROUTER || "0x",
  },

  // Pool Addresses (all 3 pools)
  pools: {
    "1": {
      name: "WLD/USDC",
      address: import.meta.env.VITE_POOL_1_ADDRESS || "0x",
      tokens: ["WLD", "USDC"],
      fee: 3000,
      poolId: "wldUsdc",
    },
    "2": {
      name: "SUSHI/WLD",
      address: import.meta.env.VITE_POOL_2_ADDRESS || "0x",
      tokens: ["SUSHI", "WLD"],
      fee: 3000,
      poolId: "sushiWld",
    },
    "3": {
      name: "SUSHI/USDC",
      address: import.meta.env.VITE_POOL_3_ADDRESS || "0x",
      tokens: ["SUSHI", "USDC"],
      fee: 3000,
      poolId: "sushiUsdc",
    },
  },

  // Token Addresses
  tokens: {
    WLD: import.meta.env.VITE_WLD_ADDRESS || "0x",
    USDC: import.meta.env.VITE_USDC_ADDRESS || "0x",
    SUSHI: import.meta.env.VITE_SUSHI_ADDRESS || "0x",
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
  Object.entries(SMART_CONTRACT_CONFIG.tokens).forEach(([symbol, address]) => {
    if (!address || address === "0x") {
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
