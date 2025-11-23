/**
 * World Chain & Worldcoin Configuration
 * Licensed under MIT License
 * 
 * This module provides configuration for:
 * - World Chain RPC connections
 * - Worldcoin service integration
 * - Smart contract deployment settings
 */

import { createPublicClient, http, type PublicClient } from "viem";

// World Chain Network Configurations
export const WORLD_CHAIN_CONFIGS = {
  sepolia: {
    id: 31166,
    name: "World Chain Sepolia",
    rpcUrl: "https://worldchain-sepolia.g.alchemy.com/v2/demo",
    blockExplorer: "https://worldchain-sepolia.explorer.alchemy.com/",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
    testnet: true,
  },
  mainnet: {
    id: 480,
    name: "World Chain",
    rpcUrl: "https://worldchain.g.alchemy.com/v2/demo",
    blockExplorer: "https://worldchain.explorer.alchemy.com/",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
    testnet: false,
  },
} as const;

// Worldcoin Service URLs
export const WORLDCOIN_SERVICES = {
  worldIdVerify: "https://id.worldcoin.org/verify",
  worldIdMerkle: "https://id.worldcoin.org/merkle",
  worldChainExplorer: "https://worldchain.explorer.alchemy.com",
} as const;

// Smart Contract Addresses (Placeholder - Update after deployment)
export const SMART_CONTRACTS = {
  sepolia: {
    poolManager: "0x0000000000000000000000000000000000000000",
    swapRouter: "0x0000000000000000000000000000000000000000",
    commissionTracker: "0x0000000000000000000000000000000000000000",
    emergencyControl: "0x0000000000000000000000000000000000000000",
  },
  mainnet: {
    poolManager: "0x0000000000000000000000000000000000000000",
    swapRouter: "0x0000000000000000000000000000000000000000",
    commissionTracker: "0x0000000000000000000000000000000000000000",
    emergencyControl: "0x0000000000000000000000000000000000000000",
  },
} as const;

// Get current network configuration
export function getWorldChainConfig(network: "sepolia" | "mainnet" = "sepolia") {
  return WORLD_CHAIN_CONFIGS[network];
}

// Create Viem public client for World Chain
export function createWorldChainClient(
  network: "sepolia" | "mainnet" = "sepolia"
): PublicClient {
  const config = getWorldChainConfig(network);

  return createPublicClient({
    chain: {
      id: config.id,
      name: config.name,
      nativeCurrency: config.nativeCurrency,
      rpcUrls: {
        default: {
          http: [config.rpcUrl],
        },
      },
      blockExplorers: {
        default: {
          name: "Explorer",
          url: config.blockExplorer,
        },
      },
      testnet: config.testnet,
    },
    transport: http(config.rpcUrl),
  });
}

// Get contract address for current network
export function getContractAddress(
  network: "sepolia" | "mainnet",
  contract: "poolManager" | "swapRouter" | "commissionTracker" | "emergencyControl"
) {
  const contracts = SMART_CONTRACTS[network];
  return contracts[contract as keyof typeof contracts];
}

// Worldcoin World ID Verification Levels
export const WORLD_ID_LEVELS = {
  device: "device", // Device-level verification
  orb: "orb", // Orb verification (higher security)
} as const;

// Commission Configuration (in basis points)
export const COMMISSION_CONFIG = {
  depositFee: 100, // 1%
  rewardFee: 200, // 2%
  swapFee: 100, // 1%
} as const;

// Pool Configuration
export const POOL_CONFIG = {
  maxPoolsPerUser: 10,
  minLiquidity: "1000", // Minimum liquidity in Wei
  maxLiquidity: "1000000000000000000", // Maximum liquidity (1000 tokens)
} as const;

// Logging Configuration
export const LOGGING_CONFIG = {
  enableDebugLogs: process.env.NODE_ENV === "development",
  logContractEvents: true,
  logTransactions: true,
  logSecurityEvents: true,
} as const;

// Verify World Chain Configuration
export function verifyWorldChainConfig(): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check RPC URLs
  if (!WORLD_CHAIN_CONFIGS.sepolia.rpcUrl) {
    errors.push("Sepolia RPC URL not configured");
  }
  if (!WORLD_CHAIN_CONFIGS.mainnet.rpcUrl) {
    errors.push("Mainnet RPC URL not configured");
  }

  // Check Worldcoin services
  if (!WORLDCOIN_SERVICES.worldIdVerify) {
    errors.push("World ID verify service not configured");
  }

  // Check contract addresses are set
  const sepoliaAddresses = Object.values(SMART_CONTRACTS.sepolia);
  if (sepoliaAddresses.some((addr) => addr === "0x0000000000000000000000000000000000000000")) {
    errors.push("Sepolia contract addresses not yet deployed");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Log configuration verification
export function logWorldChainConfig() {
  const verification = verifyWorldChainConfig();

  console.log("🌍 World Chain Configuration");
  console.log("─".repeat(50));

  console.log(`✅ Sepolia: ${WORLD_CHAIN_CONFIGS.sepolia.name}`);
  console.log(`   Chain ID: ${WORLD_CHAIN_CONFIGS.sepolia.id}`);
  console.log(`   RPC: ${WORLD_CHAIN_CONFIGS.sepolia.rpcUrl.substring(0, 50)}...`);

  console.log(`\n✅ Mainnet: ${WORLD_CHAIN_CONFIGS.mainnet.name}`);
  console.log(`   Chain ID: ${WORLD_CHAIN_CONFIGS.mainnet.id}`);
  console.log(`   RPC: ${WORLD_CHAIN_CONFIGS.mainnet.rpcUrl.substring(0, 50)}...`);

  console.log(`\n✅ Worldcoin Services`);
  console.log(`   World ID Verify: ${WORLDCOIN_SERVICES.worldIdVerify}`);

  if (!verification.valid) {
    console.log(`\n⚠️  Configuration Issues:`);
    verification.errors.forEach((error) => console.log(`   - ${error}`));
  } else {
    console.log(`\n✅ All configurations verified`);
  }

  console.log("─".repeat(50));
}

export default {
  WORLD_CHAIN_CONFIGS,
  WORLDCOIN_SERVICES,
  SMART_CONTRACTS,
  COMMISSION_CONFIG,
  POOL_CONFIG,
  LOGGING_CONFIG,
  getWorldChainConfig,
  createWorldChainClient,
  getContractAddress,
  verifyWorldChainConfig,
  logWorldChainConfig,
};
