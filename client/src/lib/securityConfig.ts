/**
 * Security Configuration for Frontend
 * Implements rate limiting, validation, and session management
 */

// Rate Limiting Configuration
export const RATE_LIMIT_CONFIG = {
  // API endpoints rate limits (requests per minute)
  DEPOSIT: 10,
  WITHDRAWAL: 5,
  CLAIM_REWARDS: 10,
  SWAP: 20,
  DEFAULT: 100,
  WINDOW_MS: 60 * 1000, // 1 minute
};

// Security Limits (matching smart contract)
export const SECURITY_LIMITS = {
  MAX_DEPOSIT: 1_000_000, // USDC
  MAX_WITHDRAWAL: 500_000, // USDC
  MAX_REWARD: 100_000, // WLD
  DAILY_LIMIT: 5_000_000, // USDC per user per day
  MIN_WITHDRAWAL_INTERVAL: 60 * 60 * 1000, // 1 hour
};

// Session Configuration
export const SESSION_CONFIG = {
  TIMEOUT_MS: 30 * 60 * 1000, // 30 minutes
  ACTIVITY_CHECK_INTERVAL: 5 * 60 * 1000, // 5 minutes
  REQUIRE_CONFIRMATION_ABOVE: 50_000, // USDC
};

// API Configuration
export const API_CONFIG = {
  TIMEOUT_MS: 30 * 1000, // 30 seconds
  MAX_RETRIES: 3,
  RETRY_DELAY_MS: 1000,
};

// Validation Rules
export const VALIDATION_RULES = {
  WALLET_ADDRESS: /^0x[a-fA-F0-9]{40}$/,
  AMOUNT_DECIMALS: 2,
  MIN_AMOUNT: 0.01,
  MAX_AMOUNT: 10_000_000,
};

// Storage Configuration (what can be stored where)
export const SAFE_STORAGE_KEYS = [
  'userWallet', // Public wallet address
  'appAccessed', // Boolean flag
  'worldIdVerified', // Boolean flag (public)
  'worldIdHash', // Hashed World ID (anonymized)
  'lastSession', // Timestamp
  'preferredCurrency', // User preference
  'theme', // UI preference
];

// Keys that should NEVER be stored
export const FORBIDDEN_STORAGE_KEYS = [
  'privateKey',
  'privateSecret',
  'mnemonic',
  'seedPhrase',
  'authToken', // Should be in sessionStorage only
  'apiSecret',
  'apiKey',
];

// Content Security Policy
export const CSP_HEADERS = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'"], // Unsafe for development only
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'https:'],
  'connect-src': ["'self'", 'https://worldchain-sepolia.g.alchemy.com', 'https://api.worldcoin.org'],
  'font-src': ["'self'", 'https://fonts.googleapis.com'],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
};

// Wallet Security
export const WALLET_SECURITY = {
  MIN_BALANCE_FOR_GAS: 0.1, // ETH
  CONFIRM_ABOVE_AMOUNT: 100_000, // USDC - require confirmation
  SHOW_WARNING_ABOVE: 1_000_000, // USDC - show warning
};
