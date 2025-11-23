/**
 * World Chain Transaction Cost & Network Validator
 * Validates:
 * - Commission calculations (1% deposits/swaps, 2% rewards)
 * - Gas estimates for transactions
 * - Network configuration
 * - Contract address validity
 * - Token address validity
 */

import { ethers } from "ethers";
import { SMART_CONTRACT_CONFIG, calculateCommission, getCommissionDetails } from "./smartContractConfig";

export const WORLD_CHAIN_NETWORK = {
  chainId: 480,
  name: "World Chain",
  rpcUrl: "https://worldchain-rpc.example.com",
  blockTime: 2,
};

// Gas estimates for common operations
export const GAS_ESTIMATES = {
  deposit: {
    tokenTransfer: 65000,
    commissionCollection: 85000,
    positionTracking: 0, // Off-chain
    total: 215000,
  },
  swap: {
    uniswapSwap: 150000,
    commissionCollection: 85000,
    total: 235000,
  },
  claimRewards: {
    feeCollection: 45000,
    commissionCollection: 85000,
    total: 130000,
  },
  emergency: {
    pause: 25000,
    initiateRefund: 45000,
    updateStatus: 35000,
    total: 105000,
  },
};

// Gas prices (in Gwei) for World Chain
export const GAS_PRICES = {
  baseFee: 0.2,
  priorityFee: 0.1,
  maxFeePerGas: 1,
};

interface TransactionCostBreakdown {
  operation: string;
  gasUsed: number;
  gasPrice: number;
  totalGasWei: string;
  totalGasETH: number;
  totalGasUSD: number;
  commissionApplied: {
    rate: number;
    amount: number;
  };
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  details: {
    chainId: number;
    networkName: string;
    rpcUrl: string;
    commissionRates: Record<string, number>;
    contractAddresses: Record<string, string>;
    tokenAddresses: Record<string, string>;
  };
}

/**
 * Calculate transaction cost in ETH and USD
 */
export function calculateTransactionCost(
  gasUsed: number,
  ethPrice: number = 3000
): TransactionCostBreakdown["totalGasUSD"] {
  const gasPrice = GAS_PRICES.baseFee + GAS_PRICES.priorityFee;
  const totalGasWei = gasUsed * gasPrice * 1e9;
  const totalGasETH = totalGasWei / 1e18;
  return totalGasETH * ethPrice;
}

/**
 * Get deposit transaction cost breakdown
 */
export function getDepositCost(
  amount0: number,
  amount1: number,
  ethPrice: number = 3000
): TransactionCostBreakdown {
  const commission0 = calculateCommission(amount0, "deposit");
  const commission1 = calculateCommission(amount1, "deposit");

  const gasPrice = (GAS_PRICES.baseFee + GAS_PRICES.priorityFee) * 1e9;
  const totalGasWei = GAS_ESTIMATES.deposit.total * gasPrice;
  const totalGasETH = totalGasWei / 1e18;
  const totalGasUSD = totalGasETH * ethPrice;

  return {
    operation: "Deposit",
    gasUsed: GAS_ESTIMATES.deposit.total,
    gasPrice: GAS_PRICES.baseFee + GAS_PRICES.priorityFee,
    totalGasWei: totalGasWei.toString(),
    totalGasETH,
    totalGasUSD,
    commissionApplied: {
      rate: 1,
      amount: commission0 + commission1,
    },
  };
}

/**
 * Get swap transaction cost breakdown
 */
export function getSwapCost(
  inputAmount: number,
  outputAmount: number,
  ethPrice: number = 3000
): TransactionCostBreakdown {
  const commissionInput = calculateCommission(inputAmount, "swap");
  const commissionOutput = calculateCommission(outputAmount, "swap");

  const gasPrice = (GAS_PRICES.baseFee + GAS_PRICES.priorityFee) * 1e9;
  const totalGasWei = GAS_ESTIMATES.swap.total * gasPrice;
  const totalGasETH = totalGasWei / 1e18;
  const totalGasUSD = totalGasETH * ethPrice;

  return {
    operation: "Swap",
    gasUsed: GAS_ESTIMATES.swap.total,
    gasPrice: GAS_PRICES.baseFee + GAS_PRICES.priorityFee,
    totalGasWei: totalGasWei.toString(),
    totalGasETH,
    totalGasUSD,
    commissionApplied: {
      rate: 1,
      amount: commissionInput + commissionOutput,
    },
  };
}

/**
 * Get claim rewards transaction cost breakdown
 */
export function getClaimRewardsCost(
  feesAmount: number,
  ethPrice: number = 3000
): TransactionCostBreakdown {
  const commission = calculateCommission(feesAmount, "reward");

  const gasPrice = (GAS_PRICES.baseFee + GAS_PRICES.priorityFee) * 1e9;
  const totalGasWei = GAS_ESTIMATES.claimRewards.total * gasPrice;
  const totalGasETH = totalGasWei / 1e18;
  const totalGasUSD = totalGasETH * ethPrice;

  return {
    operation: "Claim Rewards",
    gasUsed: GAS_ESTIMATES.claimRewards.total,
    gasPrice: GAS_PRICES.baseFee + GAS_PRICES.priorityFee,
    totalGasWei: totalGasWei.toString(),
    totalGasETH,
    totalGasUSD,
    commissionApplied: {
      rate: 2,
      amount: commission,
    },
  };
}

/**
 * Validate smart contract configuration for World Chain
 */
export function validateWorldChainConfig(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate commission rates
  const expectedCommissions = {
    deposit: 100,
    swap: 100,
    reward: 200,
  };

  if (SMART_CONTRACT_CONFIG.commissions.deposit !== expectedCommissions.deposit) {
    errors.push(
      `Deposit commission incorrect. Expected 100 (1%), got ${SMART_CONTRACT_CONFIG.commissions.deposit}`
    );
  }

  if (SMART_CONTRACT_CONFIG.commissions.swap !== expectedCommissions.swap) {
    errors.push(
      `Swap commission incorrect. Expected 100 (1%), got ${SMART_CONTRACT_CONFIG.commissions.swap}`
    );
  }

  if (SMART_CONTRACT_CONFIG.commissions.reward !== expectedCommissions.reward) {
    errors.push(
      `Reward commission incorrect. Expected 200 (2%), got ${SMART_CONTRACT_CONFIG.commissions.reward}`
    );
  }

  // Validate addresses
  const criticalAddresses = [
    { name: "CommissionManager", value: SMART_CONTRACT_CONFIG.commissionManager.address },
    { name: "Owner Wallet", value: SMART_CONTRACT_CONFIG.commissionManager.ownerWallet },
  ];

  for (const { name, value } of criticalAddresses) {
    if (!value || value === "0x" || value === "0x0") {
      errors.push(`${name} not configured properly`);
    } else if (!ethers.isAddress(value)) {
      errors.push(`${name} is not a valid Ethereum address: ${value}`);
    }
  }

  // Validate pool addresses
  for (const [id, pool] of Object.entries(SMART_CONTRACT_CONFIG.pools)) {
    if (!pool.address || pool.address === "0x") {
      warnings.push(`Pool ${id} (${pool.name}) address not configured`);
    } else if (!ethers.isAddress(pool.address)) {
      errors.push(`Pool ${id} address is invalid: ${pool.address}`);
    }
  }

  // Validate token addresses
  for (const [symbol, token] of Object.entries(SMART_CONTRACT_CONFIG.tokens)) {
    if (!token.address || token.address === "0x") {
      warnings.push(`Token ${symbol} address not configured`);
    } else if (!ethers.isAddress(token.address)) {
      errors.push(`Token ${symbol} address is invalid: ${token.address}`);
    }
  }

  // Validate network
  if (SMART_CONTRACT_CONFIG.network.chainId !== 480) {
    errors.push(
      `Chain ID mismatch. Expected 480 (World Chain), got ${SMART_CONTRACT_CONFIG.network.chainId}`
    );
  }

  if (!SMART_CONTRACT_CONFIG.network.rpcUrl.includes("world")) {
    warnings.push("RPC URL might not be for World Chain");
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    details: {
      chainId: SMART_CONTRACT_CONFIG.network.chainId,
      networkName: SMART_CONTRACT_CONFIG.network.name,
      rpcUrl: SMART_CONTRACT_CONFIG.network.rpcUrl,
      commissionRates: SMART_CONTRACT_CONFIG.commissions,
      contractAddresses: {
        commissionManager: SMART_CONTRACT_CONFIG.commissionManager.address,
        adapter: SMART_CONTRACT_CONFIG.adapter.address,
      },
      tokenAddresses: Object.entries(SMART_CONTRACT_CONFIG.tokens).reduce(
        (acc, [symbol, token]) => ({
          ...acc,
          [symbol]: token.address,
        }),
        {}
      ),
    },
  };
}

/**
 * Verify commission calculation matches contract logic
 */
export function verifyCommissionCalculations(): {
  isValid: boolean;
  testCases: Array<{
    type: "deposit" | "swap" | "reward";
    amount: number;
    expectedCommission: number;
    actualCommission: number;
    match: boolean;
  }>;
} {
  const testCases = [
    { type: "deposit" as const, amount: 1000 },
    { type: "swap" as const, amount: 500 },
    { type: "reward" as const, amount: 100 },
    { type: "deposit" as const, amount: 0.01 },
    { type: "swap" as const, amount: 0.001 },
  ];

  const results = testCases.map((test) => {
    // Expected calculation
    const rates = SMART_CONTRACT_CONFIG.commissions;
    const rate = rates[test.type];
    const expectedCommission = (test.amount * rate) / 10000;

    // Actual calculation using our function
    const actualCommission = calculateCommission(test.amount, test.type);

    return {
      type: test.type,
      amount: test.amount,
      expectedCommission,
      actualCommission,
      match: Math.abs(expectedCommission - actualCommission) < 0.00001,
    };
  });

  const isValid = results.every((r) => r.match);

  return {
    isValid,
    testCases: results,
  };
}

/**
 * Summary of transaction costs
 */
export function getTransactionCostsSummary(ethPrice: number = 3000) {
  return {
    network: WORLD_CHAIN_NETWORK,
    gasEstimates: GAS_ESTIMATES,
    gasPrice: {
      base: `${GAS_PRICES.baseFee} Gwei`,
      priority: `${GAS_PRICES.priorityFee} Gwei`,
      total: `${GAS_PRICES.baseFee + GAS_PRICES.priorityFee} Gwei`,
    },
    exampleCosts: {
      deposit: getDepositCost(1000, 2000, ethPrice),
      swap: getSwapCost(500, 1500, ethPrice),
      claimRewards: getClaimRewardsCost(100, ethPrice),
    },
    commissionValidation: verifyCommissionCalculations(),
    configValidation: validateWorldChainConfig(),
  };
}
