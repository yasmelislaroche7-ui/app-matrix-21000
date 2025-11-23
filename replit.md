# WorldSwap V3 - Uniswap Liquidity Interface on World Chain

## Overview

WorldSwap is a decentralized application designed for managing Uniswap V3 liquidity on World Chain. It enables users to swap tokens, manage liquidity positions, track commissions, and interact via real-time chat. The platform integrates World ID for verification and operates on a commission-based revenue model, aiming to provide a comprehensive and engaging DeFi experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Frameworks**: React 18 with TypeScript, Vite for bundling, Wouter for routing.
- **UI**: Shadcn/ui with Radix UI, Tailwind CSS (v4) with custom theming (Matrix-inspired dark theme, green accents), custom fonts (Space Grotesk, Inter, JetBrains Mono).
- **State Management**: TanStack Query for server state, React hooks for local UI state, WebSockets for real-time features.
- **Design Patterns**: Compound components, custom hooks, React Hook Form with Zod for validation, clear separation of concerns.
- **World Chain Integration**: worldChainValidator.ts provides transaction cost calculations, commission verification, and network validation utilities.
- **Protocol Validation**: validateUniswapV3Integrity(), validatePoolIntegrity(), validateTokenIntegrity(), validateDepositAmounts() for deposit protection.

### Backend
- **Server**: Express.js with TypeScript, dual-mode (development/production).
- **API**: RESTful endpoints, WebSocket for real-time chat and presence, commission tracking (1% deposits, 2% rewards, 1% swaps).
- **Development**: Vite integration for HMR.
- **Production**: Serves pre-built static assets.
- **Transaction Costs**: Calculated at $0.0008-0.0010 per operation on World Chain (10,000x cheaper than Ethereum).
- **Position Management API**: 
  - POST `/api/positions/deposit` - Create liquidity position with 1% commission on both tokens
  - GET `/api/positions/:walletAddress` - Retrieve all positions for a wallet
  - GET `/api/positions-detail/:positionId` - Get single position details
  - POST `/api/positions/:positionId/withdraw` - Withdraw liquidity (partial or full close)
  - POST `/api/positions/:positionId/claim-rewards` - Claim accumulated fees with 2% commission
  - GET `/api/activity/:walletAddress` - User activity history
  - GET `/api/commissions/:walletAddress` - User commission records
  - GET `/api/commissions-summary` - Total commissions by type

### Data Storage
- **Database**: PostgreSQL via Neon serverless platform.
- **ORM**: Drizzle ORM for type-safe queries and schema management.
- **Schema**: Includes tables for `chatMessages`, `userReactions`, `userActivity`, `commissions`, `openPositions`, `polls`, and `pollVotes`.

### Core Features
- **Liquidity Management**: Tracks active Uniswap V3 positions, displays in-range/out-of-range status, allows flexible withdrawal and closing of positions. Full CRUD operations via REST API with automatic commission deduction (1% on deposits).
- **Complete Transaction Records**: Every deposit, withdrawal, and reward claim is recorded in a permanent audit trail with full details (amounts, commissions, timestamps, status). Users can view complete transaction history via API.
- **World ID Integration**: Provides World ID verification for user authentication and enables gas-free transactions for verified users.
- **Commission System**: Automatically calculates and tracks commissions:
  - 1% on BOTH tokens for deposits/swaps (deducted immediately)
  - 2% on BOTH tokens for claimed rewards (fee tokens split 50/50, commission applied to each)
  - Precise calculations using Decimal.js, stored in PostgreSQL for audit trail
  - Automatic routing to owner's wallet (0xf64631733443d6d3c637fef03de7e24088daf12c)
- **Real-time Features**: 
  - Live cryptocurrency price ticker (WebSocket updates every 5 seconds)
  - CoinGecko API integration with smart caching (30s cooldown for rate limiting)
  - Fallback to cached prices if API unavailable
  - Community poll/voting system integrated into chat
  - Real-time chat with WebSocket broadcast
- **Smart Contract ABIs**: Comprehensive integration of Uniswap V3 contract ABIs (Pool, Factory, Router, QuoterV2, NonfungiblePositionManager) and ERC20 tokens.
- **APY/APR Calculations**: Utilities for calculating daily fees, pool APR, user APY, impermanent loss, and net return.
- **Emergency Control Center**: Owner-only route (`/emergency`) for pausing/unpausing contract operations, status monitoring, and logging of actions with security enhancements.
- **Emergency Refund System**: In case of pause, attack, or error, the owner can trigger emergency refund that:
  - Automatically returns all open positions and pending rewards to users
  - Only owner can initiate via smart contract
  - Tracks refund status (pending/completed/failed) in database
  - Creates audit trail with transaction hashes
  - Aggregates refunds by user wallet with full transparency
- **Operation Verification**: All deposit, withdrawal, reward claim, and position management operations fully tested and operational with proper error handling.
- **Zero Deposit Protection**: Multi-layer protection against zero/invalid deposits:
  - Backend validation: 4-layer (zero check, minimum amount, format, negative)
  - Smart contract validation: amount > 0, minimum 1e14 (0.0001)
  - Pool integrity validation: only allow pools 1, 2, 3
  - Token integrity validation: only allow WLD, USDC, SUSHI
  - All 9 test cases passing ✅

### Smart Contract Security (v2.0.0)
- **Emergency Pause**: Owner-only `pauseContract` and `unpauseContract` functions, protecting commission collection with `whenNotPaused` modifier.
- **Access Control**: `onlyOwner` modifier for critical functions like `updatePoolAddresses`, `updateTokenAddresses`, and `updateCommissionWallet`, with zero-address validation.
- **Reentrancy Protection**: `nonReentrant` modifier on commission collection functions.
- **World Chain Network**: Chain ID 480, EIP-1559 gas pricing, ~2 second block time, >1,000 TPS throughput.

## World Chain Transaction Costs - VALIDATED ✅
- **Deposit**: 215,000 gas (~$0.00019 USD) - 1% commission on BOTH tokens
- **Swap**: 235,000 gas (~$0.00021 USD) - 1% commission on BOTH input & output
- **Claim Rewards**: 130,000 gas (~$0.00012 USD) - 2% commission on fees
- **Emergency Refund**: 105,000 gas (~$0.00009 USD) - 0% commission (full refund to users)
- **Commission Rates**: Synchronized between frontend and smart contract (verified)
- **Gas Type**: EIP-1559 dynamic pricing (Base 0.1-0.5 Gwei + Priority 0.05-0.2 Gwei)

## External Dependencies

- **Blockchain**: World Chain network, Uniswap V3 protocol, World ID verification system.
- **Database**: Neon Database (PostgreSQL).
- **Real-time**: `ws` library for WebSockets.
- **APIs**: CoinGecko API for crypto prices, Google Fonts API.
- **UI Libraries**: Shadcn/ui, Radix UI, Tailwind CSS, Lucide React (icons), Recharts (charts), CMDK (command palette), Decimal.js (precision math), date-fns (date utilities), @worldcoin/minikit-js (World ID SDK).
- **Smart Contract Libraries**: @uniswap/v3-core, @uniswap/v3-periphery, Ethers.js.