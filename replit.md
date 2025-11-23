# WorldSwap V3 - Uniswap Liquidity Interface on World Chain

## Overview

WorldSwap is a decentralized liquidity management application built for interacting with Uniswap V3 pools on World Chain. The application provides a comprehensive interface for swapping tokens, managing liquidity positions, tracking commissions, and engaging with the community through real-time chat and social features. It includes World ID verification integration and tracks user activities with a commission-based revenue model.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework and Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized production builds
- Wouter for lightweight client-side routing instead of React Router
- Path aliases configured for clean imports (`@/`, `@shared/`, `@assets/`)

**UI Component System**
- Shadcn/ui component library with Radix UI primitives for accessible, unstyled components
- Tailwind CSS v4 with custom theming system using CSS variables
- "New York" style variant with neutral base color
- Custom fonts: Space Grotesk (display), Inter (body), JetBrains Mono (monospace data)
- Matrix-inspired dark theme as default with green accent colors

**State Management**
- TanStack Query (React Query) for server state management with custom query client
- Local component state with React hooks for UI interactions
- WebSocket connections for real-time features (chat, online users)

**Key Design Patterns**
- Compound component patterns for flexible UI composition
- Custom hooks for reusable logic (mobile detection, toast notifications)
- Form validation using React Hook Form with Zod resolvers
- Separation of concerns: pages consume shared UI components and mock data

### Backend Architecture

**Server Framework**
- Express.js HTTP server with TypeScript
- Dual-mode operation: development (with Vite middleware) and production (static file serving)
- WebSocket server for real-time bidirectional communication
- Custom logging middleware for request/response tracking

**API Design**
- RESTful endpoints for CRUD operations
- WebSocket protocol for real-time chat and user presence
- Commission tracking on all financial transactions (1% deposits, 2% rewards, 1% swaps)
- Request/response cycle with JSON payload verification

**Development vs Production**
- Development: Vite dev server integrated as Express middleware with HMR
- Production: Pre-built static assets served from dist/public directory
- Environment-specific entry points (index-dev.ts vs index-prod.ts)

### Data Storage Solutions

**Database**
- PostgreSQL via Neon serverless platform
- Drizzle ORM for type-safe database queries and schema management
- Schema-first approach with migrations stored in `/migrations`

**Schema Design**
- `chatMessages`: Community chat with wallet address, username, creator flag
- `userReactions`: Like/dislike tracking per wallet address
- `userActivity`: Activity log for deposits, swaps, rewards with pool and token details
- `commissions`: Financial tracking with commission type, percentages, amounts, and token symbols (1% deposits, 2% rewards, 1% swaps)
- `openPositions`: Liquidity position management with price ranges, amounts, fee tiers, in-range status, accumulated fees

**Data Access Layer**
- Storage interface (`IStorage`) defining contract for data operations
- Implementation class (`DbStorage`) using Drizzle queries
- Separation between data models (schema) and business logic (storage)

### External Dependencies

**Blockchain Integration**
- World Chain network as primary blockchain
- World ID verification system for user authentication
- Uniswap V3 protocol integration for liquidity pools
- Multiple pool pairs: WLD/USDC, SUSHI/WLD, SUSHI/USDC

**Third-Party Services**
- Neon Database: Serverless PostgreSQL with WebSocket support
- WebSocket library (ws) for real-time server connections
- Google Fonts API: Space Grotesk, Inter, JetBrains Mono

**Development Tools**
- Replit-specific plugins for development experience (cartographer, dev banner, runtime error overlay)
- Custom Vite plugin for OpenGraph image meta tag management
- ESBuild for production server bundling

**UI Libraries**
- Lucide React for iconography
- Recharts for data visualization (price charts)
- CMDK for command palette interfaces
- Decimal.js for precise financial calculations
- date-fns for date formatting and manipulation
- @worldcoin/minikit-js for World ID verification integration

## Recent Implementation (Session 4)

### Features Added

**Crypto Price Ticker**
- Fixed price ticker at top of screen with black background and green text
- Real-time prices for WLD, ETH, SUSHI, USDC from CoinGecko API
- 24-hour price change percentage with trending indicators (↑/↓)
- Auto-refresh every 30 seconds
- Responsive design: horizontal scroll on mobile, centered on desktop
- Uses CoinGecko public API (no authentication required, secure source)

**Community Poll/Voting System**
- Users can create polls with a question and two options (Option A/B)
- Polls display in chat with visual progress bars for each option
- Real-time percentage calculations for voting options
- Vote tracking prevents duplicate votes per user
- Total vote count displayed below each poll
- Create Poll dialog with input validation
- Polls styled to match Matrix theme with green accents

**Database Schema Updates**
- New `polls` table: question, optionA, optionB, creator info, timestamp
- New `pollVotes` table: tracks individual votes with voter address and choice (A/B)
- Updated `chatMessages` table: added isPoll and pollId fields for poll support

**UI/UX Enhancements**
- PriceTicker component with smooth animations and responsive layout
- Poll display with progress bars and vote counts
- Improved chat area height (h-[500px]) to accommodate polls
- "Create Poll" button in chat footer for easy poll creation
- Visual distinction between regular messages and polls in chat

## Previous Implementation Sessions (Session 3)

### Features Added

**Open Positions Management Page**
- New `/positions` route showing all user's active V3 liquidity positions
- Real-time in-range/out-of-range status indicators with color coding
- Flexible withdrawal options: 25%, 50%, 75%, 100% of position
- Close position button with confirmation dialog
- Position summary showing: total count, in-range count, out-of-range count, total value
- Detailed position information: token amounts, price ranges, accumulated fees, fee tiers
- Navigation item added to sidebar and mobile bottom navigation

**World ID Integration**
- WorldcoinProvider context wrapper for app-wide authentication state management
- WorldIDButton component with verification flow and disconnect option
- World ID verification badge showing wallet address when verified
- Gas-free transaction indicator when World ID is verified
- Integration with all transaction handlers (swap, add liquidity, collect rewards)
- World ID requirement validation before executing transactions

**Pool Page Enhancements**
- World ID verification check on Swap, Add Liquidity, and Collect Rewards operations
- Clear user prompts when World ID verification is required
- Commission tracking notifications in success messages
- All three main operations have complete UI with loading states

**Commission System (Complete Implementation)**
- 1% commission on deposit/liquidity provision
- 2% commission on reward/fee claims
- 1% commission on swaps
- Automatic calculation using Decimal.js for precision
- All commissions tracked in database with timestamp and transaction details
- Commission summary endpoint for user statistics

## Licenses & Permissions (Session 5)

### License Compliance ✅
- **Project License**: MIT (open source, commercially usable)
- **Smart Contracts**: MIT (CommissionManager.sol, ExampleIntegration.sol)
- **OpenZeppelin**: MIT (Ownable, ReentrancyGuard, Proxy patterns)
- **Uniswap V3**: GPL-2.0+ (interface-only usage - compatible)
- **MiniKit-JS**: MIT (Worldcoin World App SDK)
- **Ethers.js**: MIT (Web3 library)

### Worldcoin Integration Permissions ✅
- **MiniKit-JS**: v1.9.8 - Full permissions implemented
  - Environment detection: `MiniKit.isInstalled()`
  - Permission checking: `getPermissions()` integrated
  - World ID verification: Enforced for gas-free transactions
  - Notifications permission: Available (optional)

### Deployment Requirements ✅
- App registration in World Developer Portal: ⏳ Pending setup
- Redirect URLs configuration: ⏳ Pending World Dev Portal
- HTTPS endpoint: ✅ Ready for production
- Environment detection: ✅ Implemented
- Permission handling: ✅ Implemented
- Gas-free transaction verification: ✅ Implemented

### GPL Compliance Note ✅
- Only using Uniswap V3 through public interfaces (no code modification)
- Standard DeFi pattern (compatible with MIT licensing)
- All dependencies checked and verified for compatibility
- License verification script available: `verify-licenses.sh`

## Recent Implementation (Session 5)

### Smart Contract ABIs Integration
**New Files Created:**
- `client/src/lib/contractAbis.ts`: Complete ABIs for all Uniswap V3 contracts and ERC20 tokens
  - ERC20_ABI: Standard token interface
  - UNISWAP_V3_POOL_ABI: Pool contract interface with read/write functions
  - UNISWAP_V3_FACTORY_ABI: Factory contract for pool management
  - SWAP_ROUTER_ABI: Router for executing swaps
  - QUOTER_V2_ABI: Quote contract for price predictions
  - NONFUNGIBLE_POSITION_MANAGER_ABI: NFT position management

**APY Calculation Utilities**
- `client/src/lib/apyCalculations.ts`: Complete APY/APR calculation system using Decimal.js for precision
  - calculateDailyFees(): Daily fee earnings from trading volume
  - calculatePoolAPR(): Annual percentage return for entire pool
  - calculateUserAPY(): User-specific APY based on liquidity share
  - calculateImpermanentLoss(): IL risk assessment for price movements
  - calculateNetReturn(): Net return after IL consideration
  - assessILRisk(): Risk classification system
  - classifyAPY(): APY performance classification

**Updated Configuration**
- `client/src/lib/smartContractConfig.ts`: Enhanced with:
  - Integrated ABIs for all Uniswap contracts
  - Token information includes address, ABI, decimals, symbol
  - Pool configuration includes ABI and token symbols
  - All Uniswap contract addresses have corresponding ABIs

### Pool Data Specifications
- **WLD/USDC (1%)**: 0x610E319b3A3Ab56A0eD5562927D37c233774ba39
  - Current liquidity: ~$942,860
  - 24h volume: ~$116,870
  - Estimated APR: ~45.2%
- **SUSHI/WLD (1%)**: 0xE2b3BBE86dA7463e3995488ad07D832760906E54
- **SUSHI/USDC (1%)**: 0x7236180784E5F17a18F9B3f7c321abfD4fd4FcDE

### UI Improvements
- Removed fee tier selection buttons (0.01%, 0.05%, 0.3%)
- Fixed fee tier display to show 1.0% only (standardized across all pools)
- Removed "Contracts" button from mobile/bottom navigation

### Dependencies Added
- @uniswap/v3-core: Core Uniswap V3 contract definitions
- @uniswap/v3-periphery: Periphery contracts (router, position manager, quoter)
- ethers: Web3 library already installed

## Recent Updates (Session 5 - continued)

### Smart Contract Security Enhancements (v2.0.0)

**Emergency Pause Mechanism**
- New `pauseContract(string reason)` function - owner-only
- New `unpauseContract(string reason)` function - owner-only
- All commission collection functions protected with `whenNotPaused` modifier
- Events: `ContractPaused`, `ContractUnpaused` track all pause/unpause actions
- Allows owner to halt operations in case of error or attack

**Owner-Only Address Management**
- `updatePoolAddresses()` - Only owner can modify pool addresses
  - Validates all three pools (WLD/USDC, SUSHI/WLD, SUSHI/USDC)
  - Zero-address validation for safety
- `updateTokenAddresses()` - New function for token updates (owner-only)
  - Individual validation for WLD, USDC, SUSHI addresses
  - Prevents token routing errors
- `updateCommissionWallet()` - Only owner can change commission recipient
  - Zero-address validation

**Enhanced Access Control**
- All address modifications require `onlyOwner` modifier
- All address updates require non-zero validation
- Commission rates capped at 10000 (100%)
- Individual validation for each rate parameter

**Reentrancy Protection**
- All commission collection functions use `nonReentrant` modifier
- Combined with `whenNotPaused` for double protection

**Contract Version**
- Updated to v2.0.0 with security enhancements
- UUPS upgradeable pattern preserved for future fixes