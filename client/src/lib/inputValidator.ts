/**
 * Input Validation Utilities
 * Validates all user inputs before processing
 */

import { z } from 'zod';
import { VALIDATION_RULES, SECURITY_LIMITS } from './securityConfig';

/**
 * Validate wallet address format
 */
export const validateWalletAddress = (address: string): boolean => {
  return VALIDATION_RULES.WALLET_ADDRESS.test(address);
};

/**
 * Validate amount is within limits
 */
export const validateAmount = (
  amount: number | string,
  min?: number,
  max?: number
): { valid: boolean; error?: string } => {
  const maxLimit = max ?? SECURITY_LIMITS.MAX_DEPOSIT;
  const minLimit = min ?? SECURITY_LIMITS.MIN_AMOUNT;
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(numAmount)) {
    return { valid: false, error: 'Invalid amount format' };
  }

  if (numAmount <= 0) {
    return { valid: false, error: 'Amount must be positive' };
  }

  if (numAmount < minLimit) {
    return { valid: false, error: `Minimum amount is ${minLimit}` };
  }

  if (numAmount > maxLimit) {
    return { valid: false, error: `Maximum amount is ${maxLimit}` };
  }

  return { valid: true };
};

/**
 * Validate deposit amount
 */
export const validateDeposit = (amount: number | string) => {
  return validateAmount(amount, SECURITY_LIMITS.MIN_AMOUNT, SECURITY_LIMITS.MAX_DEPOSIT);
};

/**
 * Validate withdrawal amount
 */
export const validateWithdrawal = (amount: number | string) => {
  return validateAmount(amount, SECURITY_LIMITS.MIN_AMOUNT, SECURITY_LIMITS.MAX_WITHDRAWAL);
};

/**
 * Validate reward claim amount
 */
export const validateRewardClaim = (amount: number | string) => {
  return validateAmount(amount, SECURITY_LIMITS.MIN_AMOUNT, SECURITY_LIMITS.MAX_REWARD);
};

/**
 * Zod schemas for form validation
 */

export const DepositSchema = z.object({
  amount: z.number()
    .positive('Amount must be positive')
    .max(SECURITY_LIMITS.MAX_DEPOSIT, `Max ${SECURITY_LIMITS.MAX_DEPOSIT} USDC per deposit`)
    .finite('Invalid amount'),
  wallet: z.string()
    .regex(VALIDATION_RULES.WALLET_ADDRESS, 'Invalid wallet address format'),
});

export const WithdrawalSchema = z.object({
  amount: z.number()
    .positive('Amount must be positive')
    .max(SECURITY_LIMITS.MAX_WITHDRAWAL, `Max ${SECURITY_LIMITS.MAX_WITHDRAWAL} USDC per withdrawal`)
    .finite('Invalid amount'),
  wallet: z.string()
    .regex(VALIDATION_RULES.WALLET_ADDRESS, 'Invalid wallet address format'),
});

export const SwapSchema = z.object({
  tokenIn: z.string().regex(VALIDATION_RULES.WALLET_ADDRESS, 'Invalid token address'),
  tokenOut: z.string().regex(VALIDATION_RULES.WALLET_ADDRESS, 'Invalid token address'),
  amount: z.number()
    .positive('Amount must be positive')
    .finite('Invalid amount'),
});

export const RewardClaimSchema = z.object({
  amount: z.number()
    .positive('Amount must be positive')
    .max(SECURITY_LIMITS.MAX_REWARD, `Max ${SECURITY_LIMITS.MAX_REWARD} WLD per claim`)
    .finite('Invalid amount'),
});

// Type exports for form usage
export type DepositInput = z.infer<typeof DepositSchema>;
export type WithdrawalInput = z.infer<typeof WithdrawalSchema>;
export type SwapInput = z.infer<typeof SwapSchema>;
export type RewardClaimInput = z.infer<typeof RewardClaimSchema>;
