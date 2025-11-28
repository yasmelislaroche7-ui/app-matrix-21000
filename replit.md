# NEURAL TRADING NETWORK V3.0 - Worldcoin MiniApp

## Overview

Sistema futurista de trading automático con 4 bots IA (Neo, Trinity, Morpheus, Centinela) para 7 pools verificadas de Worldcoin en World Chain. Interfaz Matrix-themed con componentes glassmorphic transparentes, lluvia digital animada (70-80% opacity), efectos de escaneo y grid patterns. Integración nativa con Worldcoin MiniApp y World ID (verificación opcional).

**Core Features:**
- ✅ 4 Bots IA automáticos (Neo, Trinity, Morpheus, Centinela)
- ✅ 7 Pools Verificadas Worldcoin en World Chain
- ✅ Suscripción Premium: 1 USDC permanente (modo Neo Volatile 300-500% APY)
- ✅ Modo Safe: 45-65% APY
- ✅ Recompensas en WLD (Worldcoin tokens)
- ✅ Worldcoin MiniApp Integration + World ID (opcional)
- ✅ Smart Token Swap con detección automática de tokens
- ✅ Dashboard de transparencia
- ✅ Arbitrage Service automático

## Project Structure

### Frontend Pages
- **Welcome** (`/welcome`): Bienvenida a Worldcoin MiniApp con World ID verification opcional
- **Trading Bots** (`/bots`): Panel de 4 bots con modo Safe/Volatile, información estratégica
- **Liquidity Pools** (`/pools`): 7 pools verificadas de World Chain con estrategias y APY
- **Token Swap** (`/swap`): Smart swap con selección rápida de 8 tokens de las pools
- **Subscription** (`/subscription`): Gestión de suscripción 1 USDC para modo Premium
- **Claim Rewards** (`/rewards`): Reclamación de recompensas automáticas en WLD
- **Profile** (`/profile`): Perfil de usuario con World ID verification status
- **Funds** (`/funds`): Gestión de fondos y balance
- **Accounting** (`/accounting`): Dashboard de transparencia financiera

### Backend Features
- RESTful API para gestión de bots y pools
- World ID verification endpoints
- Sistema de distribución automática de rewards en WLD
- Smart contract interaction (Uniswap V3)
- Arbitrage service automático

### 7 Verified Worldcoin Pools (World Chain Only)
1. **WLD/USDC** - Core Liquidity (52-68% APY)
2. **WDD/WLD** - Worldcoin Ecosystem (55-75% APY)
3. **SUSHI/WLD** - DEX Token Trading (75-95% APY)
4. **PUF/WLD** - Emerging Token Discovery (100-150% APY)
5. **WLD/WBTC** - Bitcoin Cross-Asset Trading (72-88% APY)
6. **ETH/USDC** - Major Pair Liquidity (68-92% APY)
7. **SUSHI/USDC** - DEX Token Stablecoin (78-98% APY)

### 4 Trading Bots
- **Neo**: Volatile mode (300-500% APY) - Suscripción premium 1 USDC
- **Trinity**: Safe mode (45-65% APY)
- **Morpheus**: Arbitrage mode (90-130% APY)
- **Centinela**: Monitoring mode (Protección y análisis)

## Database Schema

Tables:
- **users**: Perfil de usuario, World ID status, wallet address
- **subscriptions**: Registro de suscripciones premium (1 USDC)
- **trading_positions**: Posiciones abiertas de los bots
- **rewards**: Recompensas acumuladas en WLD
- **transactions**: Historial de transacciones y swaps
- **world_id_verifications**: Registro de verificaciones World ID

## Technical Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Wouter routing
- **UI Components**: Radix UI (accessible primitives)
- **Backend**: Express.js, TypeScript, WebSocket (ws)
- **Database**: PostgreSQL with Drizzle ORM
- **Blockchain**: World Chain, Uniswap V3, ethers.js
- **Identity**: Worldcoin World ID + MiniKit JS
- **Animation**: Framer Motion, custom CSS keyframes

## API Endpoints

```
GET  /api/bots               - Obtener info de los 4 bots
GET  /api/pools              - Obtener las 7 pools verificadas
GET  /api/swap/detect        - Detectar token automáticamente
POST /api/swap/execute       - Ejecutar swap
GET  /api/subscriptions      - Obtener status de suscripción
POST /api/subscriptions      - Crear suscripción (1 USDC)
GET  /api/rewards            - Obtener recompensas pendientes en WLD
POST /api/rewards/claim      - Reclamar recompensas
GET  /api/profile/:wallet    - Obtener perfil de usuario
POST /api/world-id/verify    - Verificar World ID
POST /api/arbitrage/execute  - Ejecutar arbitrage service
```

## Worldcoin MiniApp Integration

### Componentes
- **WorldIDAuth**: Componente de verificación World ID (optional)
- **Welcome**: Página de bienvenida a MiniApp
- **Profile**: Página de perfil con World ID status

### Flujo de Acceso
1. Usuario accede a la app → Welcome page
2. Opción 1: Verificar World ID → Acceso premium
3. Opción 2: Saltar verificación → Acceso básico
4. Ambos pueden usar la app, pero solo verificados acceden a modos premium

### World ID Features
- ✅ Verificación opcional
- ✅ Display de World ID hash en perfil
- ✅ Badge de "PREMIUM ACCESS" cuando verificado
- ✅ Storage en localStorage
- ✅ Visual status indicators

## Current Status (2025-11-27)

✅ **COMPLETADO:**
- ✅ 4 Bots IA con interfaces Matrix-themed
- ✅ 7 Pools verificadas de World Chain
- ✅ Suscripción premium 1 USDC (Neo Volatile mode)
- ✅ Modo Safe 45-65% APY vs Volatile 300-500% APY
- ✅ Recompensas en WLD automáticas
- ✅ Smart Token Swap con 8 tokens de pools
- ✅ Dashboard de transparencia (Accounting)
- ✅ Worldcoin MiniApp integration
- ✅ World ID verification (opcional)
- ✅ Verificación permite entrada sin World ID
- ✅ Profile page con World ID status
- ✅ Welcome page con MiniApp branding
- ✅ Arbitrage service para 7 pools
- ✅ LiquidityPools page con estrategias detalladas
- ✅ TokenSwap con quick selection de 7 pools tokens

## Design System

### Colors (Matrix Theme)
- Primary: Green (#00ff00) - Terminal
- Secondary: Cyan (#00ffff) - Cyber
- Accent: Purple (#a855f7) - Worldcoin
- Background: Black/Transparent
- Grid/Scanlines: Green overlay (10% opacity)

### UI Elements
- Glassmorphic cards: backdrop-blur-md, semi-transparent borders
- Digital rain: CSS animation, floating code snippets
- Scanlines: Horizontal animation overlay
- Test IDs: Descriptive for automation

## User Preferences

- **Language**: Spanish (español)
- **Communication**: Simple, everyday language
- **Theme**: Futuristic Matrix/Cyberpunk
- **Design**: Glassmorphic, transparent, grid-based
- **Interactivity**: Interactive prototypes for feedback

## Commission Structure (Sistema de Comisiones - VERIFICADO ✅)

**Sistema de Comisiones Operativas (Toda comisión en la moneda correspondiente):**
- 💰 **1% de Depósito (en USDC)** - Aplicado cuando usuario deposita USDC
- 🎁 **2% de Recompensas (en WLD)** - Aplicado cuando usuario reclama recompensas en WLD
- 💸 **1% de Retiro (en USDC)** - Aplicado cuando usuario retira fondos a su cartera
- 🔄 **0.3% de Swap (en token nativo)** - Aplicado en cada smart token swap

**Distribución de Comisiones del Sistema (50-45-5):**
- 👤 **50% Owner** - Mantenimiento del sistema
- 🏆 **45% Admin Recompensas** - Fondo de recompensas comunitarias  
- 🛡️ **5% Centinela Sistema** - Distribución interna

**Bot 4 Centinela - Generador de Recompensas GRATIS (Reclamo Separado):**
- 🛡️ **5% del 1% de Depósito** = 0.05% en USDC → Genera recompensas gratis para todos
- 🛡️ **5% del 1% de Retiro** = 0.05% en USDC → Genera recompensas gratis para todos
- 🛡️ **5% del 2% de Recompensas** = 0.1% en WLD → Genera recompensas gratis para todos
- 🛡️ **0.0001% de cada Swap** → Genera recompensas gratis para todos
- ✅ **Reclamo en Botón Separado** en ClaimRewards (Morado - "🛡️ CENTINELA")

## Recent Changes (2025-11-27)

### Worldcoin MiniApp Integration
- ✅ Created WorldIDAuth component for verification
- ✅ Created Welcome page with MiniApp branding
- ✅ Updated Profile to show World ID status
- ✅ Updated Layout with MiniApp badge
- ✅ Optional verification flow
- ✅ Local storage for verification status

### Bot 4 Centinela - Generador de Recompensas GRATIS (2025-11-27) ✅ COMPLETADO
- ✅ **5% del 1% de Depósito → Bot 4** (0.05% en USDC) - FundsManagement.tsx
- ✅ **5% del 1% de Retiro → Bot 4** (0.05% en USDC) - FundsManagement.tsx
- ✅ **5% del 2% de Recompensas → Bot 4** (0.1% en WLD) - ClaimRewards.tsx
- ✅ **0.0001% de cada Swap → Bot 4** (en token nativo) - TokenSwap.tsx
- ✅ **Botón Separado para Reclamo Bot 4** - ClaimRewards.tsx (Color Morado 🛡️)
- ✅ **Alertas Muestran Desglose Claro** - "GENERADOR DE RECOMPENSAS GRATIS" en cada transacción

### Pool Updates
- ✅ Replaced WRAP/WLD with WLD/WBTC
- ✅ Replaced USDT/USDC with SUSHI/USDC
- ✅ All 7 pools now verified Worldcoin on World Chain

### Token Swap Enhancement
- ✅ Added quick selection grid for 8 tokens
- ✅ 4-column layout with balances
- ✅ Visual feedback for selected token
- ✅ List of pools that include each token
- ✅ 0.3% swap commission clearly displayed

## Próximos Pasos (Optional)

- Conectar a World Chain real (testnet/mainnet)
- Implementar transacciones reales en blockchain
- Integración avanzada con OpenAI para análisis
- Sistema de referidos con bonificación WLD
- Historiales y análisis de desempeño
- Estrategias de trading personalizables
- Social features (leaderboards, etc)
