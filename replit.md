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

### Backend
- **Server**: Express.js with TypeScript, dual-mode (development/production).
- **API**: RESTful endpoints, WebSocket for real-time chat and presence, commission tracking (1% deposits, 2% rewards, 1% swaps).
- **Development**: Vite integration for HMR.
- **Production**: Serves pre-built static assets.

### Data Storage
- **Database**: PostgreSQL via Neon serverless platform.
- **ORM**: Drizzle ORM for type-safe queries and schema management.
- **Schema**: Includes tables for `chatMessages`, `userReactions`, `userActivity`, `commissions`, `openPositions`, `polls`, and `pollVotes`.

### Core Features
- **Liquidity Management**: Tracks active Uniswap V3 positions, displays in-range/out-of-range status, allows flexible withdrawal and closing of positions.
- **World ID Integration**: Provides World ID verification for user authentication and enables gas-free transactions for verified users.
- **Commission System**: Automatically calculates and tracks commissions (1% deposits, 2% rewards, 1% swaps) with precise Decimal.js calculations.
- **Real-time Features**: Crypto price ticker from CoinGecko, community poll/voting system integrated into chat, and real-time chat.
- **Smart Contract ABIs**: Comprehensive integration of Uniswap V3 contract ABIs (Pool, Factory, Router, QuoterV2, NonfungiblePositionManager) and ERC20 tokens.
- **APY/APR Calculations**: Utilities for calculating daily fees, pool APR, user APY, impermanent loss, and net return.
- **Emergency Control Center**: Owner-only route (`/emergency`) for pausing/unpausing contract operations, status monitoring, and logging of actions with security enhancements.

### Smart Contract Security (v2.0.0)
- **Emergency Pause**: Owner-only `pauseContract` and `unpauseContract` functions, protecting commission collection with `whenNotPaused` modifier.
- **Access Control**: `onlyOwner` modifier for critical functions like `updatePoolAddresses`, `updateTokenAddresses`, and `updateCommissionWallet`, with zero-address validation.
- **Reentrancy Protection**: `nonReentrant` modifier on commission collection functions.

## External Dependencies

- **Blockchain**: World Chain network, Uniswap V3 protocol, World ID verification system.
- **Database**: Neon Database (PostgreSQL).
- **Real-time**: `ws` library for WebSockets.
- **APIs**: CoinGecko API for crypto prices, Google Fonts API.
- **UI Libraries**: Shadcn/ui, Radix UI, Tailwind CSS, Lucide React (icons), Recharts (charts), CMDK (command palette), Decimal.js (precision math), date-fns (date utilities), @worldcoin/minikit-js (World ID SDK).
- **Smart Contract Libraries**: @uniswap/v3-core, @uniswap/v3-periphery, Ethers.js.