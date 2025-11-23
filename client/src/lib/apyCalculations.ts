/**
 * APY Calculation Utilities for Uniswap V3 Pools
 * 
 * Calculates Annual Percentage Yield (APY) based on:
 * - Pool liquidity and 24h trading volume
 * - Fee tier (0.01%, 0.05%, 0.3%, 1%)
 * - Individual position liquidity
 */

import Decimal from 'decimal.js';

/**
 * Pool statistics needed for APY calculation
 */
export interface PoolStats {
  totalLiquidity: bigint | number;  // Total USD value of liquidity in pool
  dailyVolume: bigint | number;     // Daily trading volume in USD
  feeTier: number;                   // Fee tier in basis points (100 = 1%)
  token0Decimals: number;
  token1Decimals: number;
}

/**
 * Calculate Daily Fees from pool volume
 * Daily Fees = Daily Volume × Fee Tier
 */
export function calculateDailyFees(dailyVolume: Decimal, feeTier: Decimal): Decimal {
  return dailyVolume.mul(feeTier).div(10000);
}

/**
 * Calculate Annual Fees
 * Annual Fees = Daily Fees × 365
 */
export function calculateAnnualFees(dailyFees: Decimal): Decimal {
  return dailyFees.mul(365);
}

/**
 * Calculate Pool-wide APR (Annual Percentage Return)
 * APR = (Annual Fees / Total Liquidity) × 100
 */
export function calculatePoolAPR(
  annualFees: Decimal,
  totalLiquidity: Decimal
): Decimal {
  if (totalLiquidity.isZero()) {
    return new Decimal(0);
  }
  return annualFees.div(totalLiquidity).mul(100);
}

/**
 * Calculate User-specific Daily Fees
 * User Daily Fees = (User Liquidity / Total Liquidity) × Daily Fees
 */
export function calculateUserDailyFees(
  userLiquidity: Decimal,
  totalLiquidity: Decimal,
  dailyFees: Decimal
): Decimal {
  if (totalLiquidity.isZero()) {
    return new Decimal(0);
  }
  return userLiquidity.div(totalLiquidity).mul(dailyFees);
}

/**
 * Calculate User APR
 * Same as pool APR but based on user's share of liquidity
 */
export function calculateUserAPR(
  userDailyFees: Decimal,
  userLiquidity: Decimal
): Decimal {
  if (userLiquidity.isZero()) {
    return new Decimal(0);
  }
  return userDailyFees.div(userLiquidity).mul(365).mul(100);
}

/**
 * Calculate APY (Annual Percentage Yield) with compounding
 * APY = (1 + Daily Return)^365 - 1
 * For Uniswap V3, we approximate with: APY ≈ APR for simplicity
 * (since fees are compounded continuously in DeFi)
 */
export function calculateAPY(apr: Decimal): Decimal {
  // For practical purposes, APY ≈ APR in DeFi
  // More accurate: APY = (1 + APR/365)^365 - 1
  return apr;
}

/**
 * Complete APY calculation for a pool
 */
export function calculatePoolAPY(stats: PoolStats): {
  dailyFees: Decimal;
  annualFees: Decimal;
  apr: Decimal;
  apy: Decimal;
} {
  const dailyVolume = new Decimal(stats.dailyVolume.toString());
  const totalLiquidity = new Decimal(stats.totalLiquidity.toString());
  const feeTier = new Decimal(stats.feeTier);

  const dailyFees = calculateDailyFees(dailyVolume, feeTier);
  const annualFees = calculateAnnualFees(dailyFees);
  const apr = calculatePoolAPR(annualFees, totalLiquidity);
  const apy = calculateAPY(apr);

  return {
    dailyFees,
    annualFees,
    apr,
    apy,
  };
}

/**
 * Complete APY calculation for a user position
 */
export function calculateUserAPY(
  userLiquidity: Decimal | number,
  stats: PoolStats
): {
  dailyFees: Decimal;
  annualFees: Decimal;
  apr: Decimal;
  apy: Decimal;
} {
  const userLiq = new Decimal(userLiquidity.toString());
  const dailyVolume = new Decimal(stats.dailyVolume.toString());
  const totalLiquidity = new Decimal(stats.totalLiquidity.toString());
  const feeTier = new Decimal(stats.feeTier);

  const dailyFees = calculateDailyFees(dailyVolume, feeTier);
  const userDailyFees = calculateUserDailyFees(userLiq, totalLiquidity, dailyFees);
  const annualFees = calculateAnnualFees(userDailyFees);
  const apr = calculateUserAPR(userDailyFees, userLiq);
  const apy = calculateAPY(apr);

  return {
    dailyFees: userDailyFees,
    annualFees,
    apr,
    apy,
  };
}

/**
 * Calculate impermanent loss (IL) for a position
 * IL = 2 × √(price_ratio) / (1 + price_ratio) - 1
 */
export function calculateImpermanentLoss(priceRatio: Decimal): Decimal {
  if (priceRatio.isZero() || priceRatio.isNegative()) {
    return new Decimal(0);
  }
  
  const sqrtRatio = priceRatio.sqrt();
  const numerator = sqrtRatio.mul(2);
  const denominator = sqrtRatio.add(1);
  const il = numerator.div(denominator).sub(1);
  
  return il.mul(100); // Return as percentage
}

/**
 * Calculate net return after impermanent loss
 * Net Return = APY + IL (IL is negative)
 */
export function calculateNetReturn(
  apy: Decimal,
  priceChangePercent: number
): {
  apy: Decimal;
  il: Decimal;
  netReturn: Decimal;
} {
  // Convert price change percent to ratio
  const priceRatio = new Decimal(1 + priceChangePercent / 100);
  const il = calculateImpermanentLoss(priceRatio);
  const netReturn = apy.add(il); // IL is negative, so this subtracts

  return {
    apy,
    il,
    netReturn,
  };
}

/**
 * Format APY/APR for display
 */
export function formatAPY(apy: Decimal | number): string {
  const value = new Decimal(apy.toString());
  return `${value.toFixed(2)}%`;
}

/**
 * Pool APY thresholds and classifications
 */
export function classifyAPY(apy: Decimal): string {
  if (apy.gte(100)) return "Exceptional";
  if (apy.gte(50)) return "Very High";
  if (apy.gte(25)) return "High";
  if (apy.gte(10)) return "Good";
  if (apy.gte(5)) return "Moderate";
  return "Low";
}

/**
 * Risk assessment for impermanent loss
 */
export function assessILRisk(priceChangePercent: number): string {
  const absChange = Math.abs(priceChangePercent);
  if (absChange >= 50) return "Very High Risk";
  if (absChange >= 30) return "High Risk";
  if (absChange >= 15) return "Moderate Risk";
  if (absChange >= 5) return "Low Risk";
  return "Minimal Risk";
}
