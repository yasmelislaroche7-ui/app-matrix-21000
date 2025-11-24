/**
 * CONTRACT SECURITY VALIDATION MODULE
 * 
 * Provides security validation functions for smart contract interactions
 * Prevents common vulnerabilities and enforces safe operation parameters
 */

import { Decimal } from 'decimal.js';
import { ethers } from 'ethers';
import { SECURITY_AUDIT, TRANSACTION_FLAGS } from './security-audit';

/**
 * TRANSACTION MUTEX - Prevents reentrancy attacks
 */
class TransactionMutex {
  private locks = new Map<string, Promise<void>>();

  async acquire(key: string, fn: () => Promise<any>): Promise<any> {
    // Wait for previous lock to complete
    await this.locks.get(key);

    // Create new lock
    const lock = fn().finally(() => {
      if (this.locks.get(key) === lock) {
        this.locks.delete(key);
      }
    });

    this.locks.set(key, lock);
    return lock;
  }

  isLocked(key: string): boolean {
    return this.locks.has(key);
  }
}

export const txMutex = new TransactionMutex();

/**
 * SECURITY VALIDATION RESULTS
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  riskLevel: string;
  timestamp: string;
}

/**
 * Validate wallet address security
 */
export function validateWalletSecurity(address: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check format
  if (!ethers.isAddress(address)) {
    errors.push('Invalid Ethereum address format');
  }

  // Check against zero address
  if (address === '0x0000000000000000000000000000000000000000') {
    errors.push('Zero address is not allowed');
  }

  // Check for known malicious addresses (would be populated from external list)
  const knownMalicious: string[] = [];
  if (knownMalicious.some(addr => addr.toLowerCase() === address.toLowerCase())) {
    errors.push('Address flagged as suspicious');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    riskLevel: errors.length > 0 ? 'critical' : 'low',
    timestamp: new Date().toISOString()
  };
}

/**
 * Validate transaction amounts against security bounds
 */
export function validateAmountSecurity(
  amount: string,
  tokenDecimals: number = 18,
  limits = {
    min: 0.0001,
    max: 1000000,
    maxPerBlock: 10000000 // Sum of all txs per block
  }
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    const decimal = new Decimal(amount);

    // Check for negative
    if (decimal.isNegative()) {
      errors.push('Amount cannot be negative');
    }

    // Check for NaN
    if (decimal.isNaN()) {
      errors.push('Amount must be a valid number');
    }

    // Minimum deposit (prevents wei-level exploits)
    if (decimal.lessThan(limits.min)) {
      errors.push(`Amount must be at least ${limits.min}`);
    }

    // Maximum per transaction
    if (decimal.greaterThan(limits.max)) {
      errors.push(`Amount exceeds maximum of ${limits.max}`);
    }

    // Check decimal precision (prevent precision attacks)
    const decimalPlaces = decimal.decimalPlaces() || 0;
    if (decimalPlaces > tokenDecimals) {
      warnings.push(`Precision may be lost. Token supports ${tokenDecimals} decimals`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      riskLevel: errors.length > 0 ? 'high' : 'low',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      valid: false,
      errors: [`Invalid amount format: ${(error as Error).message}`],
      warnings: [],
      riskLevel: 'critical',
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Validate price range (prevents price oracle manipulation)
 */
export function validatePriceRange(
  minPrice: string,
  maxPrice: string,
  currentPrice: string,
  maxPriceDeviation: number = 0.10 // 10% max deviation
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    const min = new Decimal(minPrice);
    const max = new Decimal(maxPrice);
    const current = new Decimal(currentPrice);

    // Validate price format
    if (min.isNaN() || max.isNaN() || current.isNaN()) {
      errors.push('Prices must be valid numbers');
    }

    // Min < Max
    if (min.greaterThanOrEqualTo(max)) {
      errors.push('Minimum price must be less than maximum price');
    }

    // Current price in range
    if (current.lessThan(min) || current.greaterThan(max)) {
      warnings.push('Current price is outside specified range. Position will not earn fees.');
    }

    // Check for unreasonable price ranges
    const range = max.minus(min);
    const midpoint = min.plus(max).dividedBy(2);
    const percentChange = range.dividedBy(midpoint).times(100);

    if (percentChange.greaterThan(100)) {
      warnings.push(`Extremely wide price range (${percentChange.toFixed(0)}%). Consider narrowing for better capital efficiency.`);
    }

    // Price oracle manipulation detection
    const currentDeviation = current.minus(midpoint).abs().dividedBy(midpoint);
    if (currentDeviation.greaterThan(maxPriceDeviation)) {
      warnings.push(`Current price deviates ${(currentDeviation.times(100)).toFixed(2)}% from midpoint. Possible price manipulation.`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      riskLevel: warnings.length > 2 ? 'high' : 'low',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      valid: false,
      errors: [`Price validation failed: ${(error as Error).message}`],
      warnings: [],
      riskLevel: 'critical',
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Validate slippage tolerance (prevents front-running impact)
 */
export function validateSlippageTolerance(
  slippagePercent: number,
  minSlippage: number = 0.1,   // 0.1% minimum
  maxSlippage: number = 10.0   // 10% maximum
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate bounds
  if (slippagePercent < minSlippage) {
    errors.push(`Slippage too low (${slippagePercent}%). Minimum is ${minSlippage}% to account for market volatility.`);
  }

  if (slippagePercent > maxSlippage) {
    errors.push(`Slippage too high (${slippagePercent}%). Maximum is ${maxSlippage}% to prevent excessive losses.`);
  }

  // Warnings for unusual slippage
  if (slippagePercent > 5) {
    warnings.push(`High slippage tolerance (${slippagePercent}%). You may receive significantly fewer tokens.`);
  }

  if (slippagePercent < 0.5) {
    warnings.push(`Low slippage tolerance (${slippagePercent}%). Transaction may fail due to price movements.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    riskLevel: errors.length > 0 ? 'high' : (warnings.length > 0 ? 'medium' : 'low'),
    timestamp: new Date().toISOString()
  };
}

/**
 * Validate position parameters for reentrancy safety
 */
export async function validatePositionWithMutex(
  walletAddress: string,
  fn: () => Promise<any>
): Promise<{ success: boolean; result?: any; error?: string }> {
  const mutex_key = `position-${walletAddress}`;

  // Check if already locked
  if (txMutex.isLocked(mutex_key)) {
    return {
      success: false,
      error: 'Transaction in progress. Please wait before attempting another transaction.'
    };
  }

  try {
    const result = await txMutex.acquire(mutex_key, fn);
    return { success: true, result };
  } catch (error) {
    return {
      success: false,
      error: `Transaction failed: ${(error as Error).message}`
    };
  }
}

/**
 * Validate flashloan attack patterns
 */
export function detectFlashloanRisk(
  transaction: {
    timestamp: number;
    wallet: string;
    amount: number;
    type: string;
    balanceBefore: number;
    balanceAfter: number;
  }
): { isRisky: boolean; reasons: string[] } {
  const reasons: string[] = [];

  // Check for extreme balance changes in single transaction
  const balanceChangePercent = Math.abs(transaction.balanceAfter - transaction.balanceBefore) / 
                              Math.max(transaction.balanceBefore, 0.0001) * 100;

  if (balanceChangePercent > 1000) {
    reasons.push('Extreme balance change detected');
  }

  // Check for high-value claims on new wallet
  if (transaction.type === 'claim_reward' && transaction.amount > 100000) {
    reasons.push('High reward claim on potentially new wallet');
  }

  // Check for rapid sequential transactions
  // (Would need transaction history - tracked elsewhere)

  return {
    isRisky: reasons.length > 0,
    reasons
  };
}

/**
 * Comprehensive transaction security assessment
 */
export async function assessTransactionSecurity(transaction: {
  walletAddress: string;
  amount: string;
  minPrice: string;
  maxPrice: string;
  currentPrice: string;
  slippagePercent: number;
  type: 'deposit' | 'withdraw' | 'claim_reward' | 'swap';
  tokenDecimals?: number;
}): Promise<ValidationResult & { assessments: any }> {
  const allErrors: string[] = [];
  const allWarnings: string[] = [];
  let overallRiskLevel = 'low';

  // 1. Wallet security
  const walletValidation = validateWalletSecurity(transaction.walletAddress);
  allErrors.push(...walletValidation.errors);
  allWarnings.push(...walletValidation.warnings);

  // 2. Amount security
  const amountValidation = validateAmountSecurity(transaction.amount, transaction.tokenDecimals);
  allErrors.push(...amountValidation.errors);
  allWarnings.push(...amountValidation.warnings);

  // 3. Price range security
  const priceValidation = validatePriceRange(
    transaction.minPrice,
    transaction.maxPrice,
    transaction.currentPrice
  );
  allErrors.push(...priceValidation.errors);
  allWarnings.push(...priceValidation.warnings);

  // 4. Slippage security
  const slippageValidation = validateSlippageTolerance(transaction.slippagePercent);
  allErrors.push(...slippageValidation.errors);
  allWarnings.push(...slippageValidation.warnings);

  // Determine overall risk
  if (allErrors.length > 0) {
    overallRiskLevel = 'critical';
  } else if (allWarnings.length > 2) {
    overallRiskLevel = 'high';
  } else if (allWarnings.length > 0) {
    overallRiskLevel = 'medium';
  }

  return {
    valid: allErrors.length === 0,
    errors: allErrors,
    warnings: allWarnings,
    riskLevel: overallRiskLevel,
    timestamp: new Date().toISOString(),
    assessments: {
      wallet: walletValidation,
      amount: amountValidation,
      price: priceValidation,
      slippage: slippageValidation,
      flags: TRANSACTION_FLAGS.assessRisk({
        amount: parseFloat(transaction.amount),
        type: transaction.type
      })
    }
  };
}

/**
 * Validate commission calculation for precision attacks
 */
export function validateCommissionCalculation(
  amount: string,
  commissionRate: number
): { valid: boolean; commission: string; netAmount: string; error?: string } {
  try {
    const decimal = new Decimal(amount);
    const rate = new Decimal(commissionRate).dividedBy(100);
    
    const commission = decimal.times(rate);
    const net = decimal.minus(commission);

    // Verify commission is reasonable
    if (commission.isNegative() || commission.isNaN()) {
      return {
        valid: false,
        commission: '0',
        netAmount: amount,
        error: 'Invalid commission calculation'
      };
    }

    // Verify net amount doesn't exceed original
    if (net.greaterThan(decimal)) {
      return {
        valid: false,
        commission: '0',
        netAmount: amount,
        error: 'Net amount cannot exceed original amount'
      };
    }

    return {
      valid: true,
      commission: commission.toFixed(8),
      netAmount: net.toFixed(8)
    };
  } catch (error) {
    return {
      valid: false,
      commission: '0',
      netAmount: '0',
      error: `Commission calculation failed: ${(error as Error).message}`
    };
  }
}

export default {
  validateWalletSecurity,
  validateAmountSecurity,
  validatePriceRange,
  validateSlippageTolerance,
  validatePositionWithMutex,
  detectFlashloanRisk,
  assessTransactionSecurity,
  validateCommissionCalculation,
  txMutex
};
