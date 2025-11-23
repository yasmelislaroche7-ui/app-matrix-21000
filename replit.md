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
- `commissions`: Financial tracking with commission type, percentages, amounts, and token symbols
- `openPositions`: Liquidity position management with price ranges, amounts, fee tiers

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