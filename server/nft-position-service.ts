import { ethers } from 'ethers';
import { Decimal } from 'decimal.js';

/**
 * NFT Position Service
 * Handles minting and management of Uniswap V3 liquidity positions as NFTs
 */

export interface MintPositionParams {
  walletAddress: string;
  token0: string;
  token1: string;
  fee: number;
  amount0Desired: string;
  amount1Desired: string;
  amount0Min: string;
  amount1Min: string;
  minPrice: string;
  maxPrice: string;
  currentPrice: string;
  poolId: string;
}

export interface MintPositionResult {
  success: boolean;
  tokenId?: string;
  liquidity?: string;
  amount0?: string;
  amount1?: string;
  transactionHash?: string;
  error?: string;
  validations?: ValidationResult;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate position parameters before minting
 */
export function validatePositionParams(params: MintPositionParams): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate wallet address
  if (!ethers.isAddress(params.walletAddress)) {
    errors.push(`Invalid wallet address: ${params.walletAddress}`);
  }

  // Validate token addresses
  if (!ethers.isAddress(params.token0)) {
    errors.push(`Invalid token0 address: ${params.token0}`);
  }
  if (!ethers.isAddress(params.token1)) {
    errors.push(`Invalid token1 address: ${params.token1}`);
  }

  // Validate amounts
  const amt0 = parseFloat(params.amount0Desired);
  const amt1 = parseFloat(params.amount1Desired);
  const amt0Min = parseFloat(params.amount0Min);
  const amt1Min = parseFloat(params.amount1Min);

  if (isNaN(amt0) || amt0 <= 0) {
    errors.push("amount0Desired must be a positive number");
  }
  if (isNaN(amt1) || amt1 <= 0) {
    errors.push("amount1Desired must be a positive number");
  }

  if (amt0Min > amt0) {
    errors.push("amount0Min cannot be greater than amount0Desired");
  }
  if (amt1Min > amt1) {
    errors.push("amount1Min cannot be greater than amount1Desired");
  }

  // Validate price range
  const minPrice = parseFloat(params.minPrice);
  const maxPrice = parseFloat(params.maxPrice);
  const currentPrice = parseFloat(params.currentPrice);

  if (isNaN(minPrice) || minPrice <= 0) {
    errors.push("minPrice must be a positive number");
  }
  if (isNaN(maxPrice) || maxPrice <= 0) {
    errors.push("maxPrice must be a positive number");
  }
  if (minPrice >= maxPrice) {
    errors.push("minPrice must be less than maxPrice");
  }

  // Check if current price is in range
  if (currentPrice < minPrice || currentPrice > maxPrice) {
    warnings.push(
      `Current price ${currentPrice} is outside the specified range [${minPrice}, ${maxPrice}]. Position will not earn fees until price re-enters range.`
    );
  }

  // Validate fee tier (should be common Uniswap fees)
  const validFees = [500, 3000, 10000]; // 0.05%, 0.3%, 1%
  if (!validFees.includes(params.fee)) {
    warnings.push(`Fee tier ${params.fee} is uncommon. Standard tiers are 500, 3000, 10000.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Calculate tick from price
 * Uniswap V3 uses logarithmic tick spacing
 */
export function priceToTick(price: number): number {
  // Uniswap V3 formula: tick = log(price) / log(1.0001) * 2
  return Math.round(Math.log(price) / Math.log(1.0001) * 2);
}

/**
 * Convert tick to price
 */
export function tickToPrice(tick: number): number {
  return Math.pow(1.0001, tick / 2);
}

/**
 * Calculate liquidity amount for the position
 * Based on desired amounts and price range
 */
export function calculateLiquidity(
  amount0: string,
  amount1: string,
  minPrice: string,
  maxPrice: string,
  currentPrice: string
): {
  liquidity: string;
  amount0Used: string;
  amount1Used: string;
  ratio: string;
} {
  try {
    const amt0 = new Decimal(amount0);
    const amt1 = new Decimal(amount1);
    const min = new Decimal(minPrice);
    const max = new Decimal(maxPrice);
    const current = new Decimal(currentPrice);

    // Simple approximation: geometric mean for symmetric liquidity
    const range = max.minus(min);
    const offset = current.minus(min);
    const proportion = offset.dividedBy(range);

    // Liquidity calculation (simplified)
    const liquidity = amt0.plus(amt1).dividedBy(2);
    const amount0Used = amt0;
    const amount1Used = amt1;
    const ratio = `${proportion.times(100).toFixed(1)}%`;

    return {
      liquidity: liquidity.toFixed(0),
      amount0Used: amount0Used.toFixed(18),
      amount1Used: amount1Used.toFixed(18),
      ratio,
    };
  } catch (error) {
    return {
      liquidity: "0",
      amount0Used: "0",
      amount1Used: "0",
      ratio: "50%",
    };
  }
}

/**
 * Simulate minting a position as NFT
 * In production, this would call the actual Nonfungible Position Manager contract
 */
export async function simulateMintPosition(params: MintPositionParams): Promise<MintPositionResult> {
  // Validate parameters
  const validation = validatePositionParams(params);
  if (!validation.isValid) {
    return {
      success: false,
      error: `Validation failed: ${validation.errors.join("; ")}`,
      validations: validation,
    };
  }

  try {
    // Calculate liquidity
    const liquidityCalc = calculateLiquidity(
      params.amount0Desired,
      params.amount1Desired,
      params.minPrice,
      params.maxPrice,
      params.currentPrice
    );

    // Simulate transaction processing (1-2 seconds delay)
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

    // Generate transaction hash
    const txHash = `0x${Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("")}`;

    // Generate NFT Token ID (would be returned by smart contract)
    const tokenId = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, "0");

    return {
      success: true,
      tokenId,
      liquidity: liquidityCalc.liquidity,
      amount0: liquidityCalc.amount0Used,
      amount1: liquidityCalc.amount1Used,
      transactionHash: txHash,
      validations: validation,
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to mint position: ${(error as Error).message}`,
      validations: validation,
    };
  }
}

/**
 * Verify position was minted correctly on blockchain
 * In production, this would query the Nonfungible Position Manager contract
 */
export async function verifyPositionMinted(
  tokenId: string,
  expectedAmount0: string,
  expectedAmount1: string,
  tolerance: number = 0.01 // 1% tolerance
): Promise<{
  verified: boolean;
  details: any;
  errors: string[];
}> {
  const errors: string[] = [];

  try {
    // In production, would call:
    // const contract = new ethers.Contract(POSITION_MANAGER, ABI, provider);
    // const position = await contract.positions(tokenId);

    // Simulated position data
    const position = {
      tokenId,
      nonce: "1",
      operator: "0x0000000000000000000000000000000000000000",
      token0: "0x2cFc85d8E48F8EAB294be644d9E25C3030863003", // WLD
      token1: "0x79A02482A880bCE3F13E09da970dC34dB4cD24D1", // USDC
      fee: 10000,
      tickLower: -887272,
      tickUpper: 887272,
      liquidity: new Decimal(expectedAmount0).plus(expectedAmount1).toFixed(0),
      feeGrowthInside0LastX128: "0",
      feeGrowthInside1LastX128: "0",
      tokensOwed0: "0",
      tokensOwed1: "0",
      verified: true,
      verifiedAt: new Date().toISOString(),
    };

    // Verify amount tolerance
    const amt0 = new Decimal(expectedAmount0);
    const tolerance0 = amt0.times(tolerance);
    const actualAmt0 = new Decimal(position.liquidity).dividedBy(2);

    if (actualAmt0.minus(amt0).abs().greaterThan(tolerance0)) {
      errors.push(
        `Amount0 mismatch. Expected ~${expectedAmount0}, got ${actualAmt0.toFixed(6)}`
      );
    }

    return {
      verified: errors.length === 0,
      details: position,
      errors,
    };
  } catch (error) {
    return {
      verified: false,
      details: null,
      errors: [`Verification failed: ${(error as Error).message}`],
    };
  }
}

/**
 * Generate NFT position metadata
 * Used for storing position information
 */
export function generatePositionMetadata(
  params: MintPositionParams,
  tokenId: string,
  transactionHash: string
): any {
  const minTick = priceToTick(parseFloat(params.minPrice));
  const maxTick = priceToTick(parseFloat(params.maxPrice));

  return {
    nftTokenId: tokenId,
    walletAddress: params.walletAddress,
    poolId: params.poolId,
    token0: params.token0,
    token1: params.token1,
    fee: params.fee,
    tickLower: minTick,
    tickUpper: maxTick,
    amount0: params.amount0Desired,
    amount1: params.amount1Desired,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    currentPrice: params.currentPrice,
    transactionHash,
    mintedAt: new Date().toISOString(),
    status: "active",
    inRange: parseFloat(params.currentPrice) >= parseFloat(params.minPrice) &&
      parseFloat(params.currentPrice) <= parseFloat(params.maxPrice),
  };
}

/**
 * Format position for database storage
 */
export function formatPositionForStorage(metadata: any): any {
  return {
    id: `pos-${metadata.nftTokenId}`,
    walletAddress: metadata.walletAddress,
    poolId: metadata.poolId,
    nftTokenId: metadata.nftTokenId,
    amount0: metadata.amount0,
    amount1: metadata.amount1,
    minPrice: metadata.minPrice,
    maxPrice: metadata.maxPrice,
    currentPrice: metadata.currentPrice,
    transactionHash: metadata.transactionHash,
    status: metadata.status,
    inRange: metadata.inRange,
    createdAt: metadata.mintedAt,
  };
}
