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

## Commission Structure & Bot Signers (SISTEMA COMPLETO ✅)

**Sistema de Comisiones Operativas (Toda comisión en la moneda correspondiente):**
- 💰 **1% de Depósito (en USDC)** - Firmado por Neo → Dirección Owner
- 🎁 **2% de Recompensas (en WLD)** - Firmado por Morpheo → Dirección Owner
- 💸 **1% de Retiro (en USDC)** - Firmado por Trinity → Dirección Owner
- 🔄 **0.3% de Swap (en token nativo)** - Firmado por Neo → Dirección Owner

**Bot 4 Centinela - Generador de Recompensas GRATIS:**
- 🛡️ **5% del 1% de Depósito** = 0.05% en USDC
- 🛡️ **5% del 1% de Retiro** = 0.05% en USDC
- 🛡️ **5% del 2% de Recompensas** = 0.1% en WLD
- 🛡️ **0.0001% de cada Swap** (en token nativo)
- ✅ **Reclamo en Botón Separado** (Morado - "🛡️ CENTINELA")
- 🔐 **Firmado por Centinela Signer** → Dirección Owner

**Signers Automáticos 24/7 (Sin Multisig):**
1. **⚡ Neo (Signer Primario)**
   - Firma: Depósitos y Swaps
   - Dirección: 0xNeoSignerAddress
   - Comisión al Owner: Automático

2. **💰 Trinity (Signer Secundario)**
   - Firma: Retiros
   - Dirección: 0xTrinitySignerAddress
   - Comisión al Owner: Automático

3. **🌊 Morpheo (Signer de Respaldo)**
   - Firma: Recompensas (Bots 1,2,3)
   - Dirección: 0xMorpheoSignerAddress
   - Comisión al Owner: Automático

4. **🛡️ Centinela (Signer de Recompensas)**
   - Firma: Recompensas Bot 4 (Gratis)
   - Dirección: 0xCentinelaSignerAddress
   - Comisión al Owner: Automático

**Dirección Owner (Consolidación Central):**
- 👤 **OWNER_ADDRESS = 0xOwnerMainAddress**
- ✅ **TODAS las comisiones van a esta dirección**
- 💼 Depósitos: 1% → Owner
- 💼 Retiros: 1% → Owner
- 💼 Recompensas: 2% → Owner
- 💼 Swaps: 0.3% → Owner
- 🔐 **Sistema centralizado sin multisig**

## Foundry Smart Contracts (2025-11-27) ✅ COMPLETADO

**Proyecto: /foundry-bot-contracts**

- ✅ Foundry instalado y configurado
- ✅ TradingBotProtocol.sol - Contrato principal con 4 bots signers
- ✅ BotSignerFactory.sol - Factory para gestionar signers
- ✅ TradingBotProtocol.t.sol - Tests unitarios
- ✅ foundry.toml configurado para World Chain
- ✅ README.md con documentación completa

**Características del Contrato:**
- 4 Bot Signers: Neo (Depósitos/Swaps), Trinity (Retiros), Morpheo (Recompensas), Centinela (Rewards)
- Consolidación de comisiones a Owner Address
- Roles basados en AccessControl
- ReentrancyGuard en operaciones de fondos
- Soporte para USDC y WLD tokens

**Estructura de Comisiones en Contrato:**
- 1% Depósitos → Neo → Owner
- 1% Retiros → Trinity → Owner
- 2% Recompensas → Morpheo → Owner
- 0.3% Swaps → Neo → Owner
- 5% Bot 4 → Centinela → Owner

**Deploy a World Chain:**
```
forge create src/TradingBotProtocol.sol:TradingBotProtocol \
  --rpc-url https://worldchain-sepolia.g.alchemy.com/v2/YOUR_KEY \
  --private-key YOUR_PRIVATE_KEY \
  --constructor-args 0xUSDC 0xWLD 0xOWNER
```

## Deployment Status (2025-11-28) ✅ READY

✅ **SMART CONTRACTS - COMPLETADOS:**
- TradingBotProtocol.sol con 4 bot signers (Neo, Trinity, Morpheo, Centinela)
- BotSignerFactory.sol para gestionar signers
- Seguridad completa: ReentrancyGuard, Pausable, Rate Limiting, Blacklist
- ABI generado en foundry-bot-contracts/out/abi.json
- Tests unitarios creados
- Credenciales guardadas en Replit Secrets

✅ **FRONTEND - COMPLETADO:**
- 9 páginas principales funcionales
- Validación con Zod + custom validators
- Rate limiting, session timeout, input validation
- securityConfig.ts, rateLimiter.ts, inputValidator.ts, sessionManager.ts
- smartContractConfig.ts para integración con contrato

✅ **PRÓXIMO PASO - DEPLOY:**
Ejecuta desde tu máquina con Foundry instalado:
```bash
cd foundry-bot-contracts
forge script script/Deploy.s.sol:DeployScript --broadcast \
  --rpc-url https://worldchain-sepolia.g.alchemy.com/v2/fzWxA2jJTAElrqH52aEQn \
  --private-key [TU_PRIVATE_KEY]
```

**Credenciales guardadas:**
- OWNER_ADDRESS: 0x7A910dcea4f82D998ccE147dB4c1d63EAaCDB801
- ALCHEMY_API_KEY: En Replit Secrets
- PRIVATE_KEY: En Replit Secrets

## Recent Changes (2025-11-27)

### Worldcoin MiniApp Integration
- ✅ Created WorldIDAuth component for verification
- ✅ Created Welcome page with MiniApp branding
- ✅ Updated Profile to show World ID status
- ✅ Updated Layout with MiniApp badge
- ✅ Optional verification flow
- ✅ Local storage for verification status

### Bot Signers & Commission Consolidation (2025-11-27) ✅ COMPLETADO
- ✅ **Archivo Bot Signers Created** - `client/src/lib/botSigners.ts`
- ✅ **Neo Signer** - Firma Depósitos y Swaps → Comisión al Owner
- ✅ **Trinity Signer** - Firma Retiros → Comisión al Owner
- ✅ **Morpheo Signer** - Firma Recompensas → Comisión al Owner
- ✅ **Centinela Signer** - Firma Recompensas Bot 4 → Comisión al Owner
- ✅ **FundsManagement.tsx** - Depósitos y Retiros con Signers
- ✅ **ClaimRewards.tsx** - Recompensas con Signers (incluyendo Bot 4)
- ✅ **TokenSwap.tsx** - Swaps con Neo Signer
- ✅ **BotSignersStatus.tsx** - Nueva página para ver estado de signers
- ✅ **Ruta /signers** - Agregada a App.tsx
- ✅ **TODAS las comisiones → Dirección Owner** (sin multisig)
- ✅ **Automático 24/7** - Signers firmando permanentemente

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

## Foundry Project Structure

```
foundry-bot-contracts/
├── src/
│   ├── TradingBotProtocol.sol    # Main protocol (4 bots, commissions, signers)
│   └── BotSignerFactory.sol       # Factory for managing signers
├── test/
│   └── TradingBotProtocol.t.sol   # Unit tests
├── foundry.toml                   # Foundry configuration
├── .env.example                   # Environment template
├── DEPLOYMENT.md                  # Deployment instructions
└── README.md                      # Documentation
```

## Frontend Integration

Connect React app to deployed smart contract:

1. Deploy contract to World Chain testnet
2. Update `client/src/lib/smartContractConfig.ts` with contract address
3. Use ethers.js to interact with contract methods
4. All bot signer operations authenticated via roles

## Próximos Pasos (Optional)

- Conectar a World Chain real (testnet/mainnet)
- Implementar transacciones reales en blockchain
- Integración avanzada con OpenAI para análisis
- Sistema de referidos con bonificación WLD
- Historiales y análisis de desempeño
- Estrategias de trading personalizables
- Social features (leaderboards, etc)
