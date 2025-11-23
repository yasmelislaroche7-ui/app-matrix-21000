# Trading Bot AI - Automated Trading Pool on World Chain

## Overview

Trading Bot AI es una plataforma de inversión conjunta donde todos los usuarios depositan USDC en un pool común. El bot invierte automáticamente el capital total del pool en múltiples pares de trading. Las ganancias se distribuyen: 5% para el owner, 95% para los usuarios (proporcional a su depósito).

**IMPORTANTE:** Solo acepta USDC en World Chain y requiere verificación World ID para depositar.

## Project Structure

### Frontend Pages
- **Dashboard** (`/`): Vista del pool de inversión, depósitos, retiros, reclamación de recompensas con comisión 1%
- **Profile** (`/profile`): Perfil de usuario con World ID verification usando Worldcoin Minikit

### Backend Features
- RESTful API para gestión del pool de inversión
- WebSocket para actualizaciones en tiempo real de precios (CoinGecko)
- Sistema de distribución automática de ganancias (5% owner, 95% usuarios)
- Cálculo de share basado en depósito
- **Comisión de 1% en depósitos** - Automáticamente deducida
- Verificación World ID requerida para depositar
- API endpoint para verificar World ID

### Database Schema
- **user_profiles**: Perfil de usuario, World ID verification status
- **investment_pool**: Capital total, ganancias, comisión 1%, estado del pool
- **user_pool_shares**: Share de cada usuario en el pool
- **user_transactions**: Depósitos, retiros, reclamación de recompensas con comisión
- **trading_orders**: Órdenes ejecutadas por el pool
- **trading_positions**: Posiciones abiertas del pool

## Current Status

✅ **COMPLETADO:**
- ✅ Pool de inversión compartido
- ✅ Botones Deposit, Withdraw, Claim Rewards
- ✅ **Comisión 1% en depósitos** (automáticamente deducida)
- ✅ 5 pares de trading automáticos
- ✅ Distribución de ganancias (5% owner, 95% usuarios)
- ✅ Cálculo de share proporcional
- ✅ APIs backend para transacciones
- ✅ UI Dashboard responsive
- ✅ WebSocket para precios en tiempo real
- ✅ **Página de Perfil de Usuario**
- ✅ **World ID Verification con Worldcoin Minikit**
- ✅ **Validación: Solo USDC en World Chain**
- ✅ WorldSwap V3 guardado en archived/worldswap-v3/

## Technical Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Wouter routing
- **Backend**: Express.js, TypeScript, WebSocket (ws), Decimal.js
- **Database**: PostgreSQL with Drizzle ORM
- **Blockchain**: World Chain, USDC como moneda base
- **Identity**: Worldcoin World ID, Minikit para verificación

## API Endpoints

```
GET /api/pool - Obtener info del pool
GET /api/user/profile/:walletAddress - Obtener perfil del usuario
POST /api/user/verify-world-id - Verificar con World ID
POST /api/deposit - Depositar USDC al pool (con 1% comisión)
POST /api/withdraw - Retirar del pool
GET /api/user/:walletAddress - Obtener info del usuario y rewards
POST /api/claim-rewards - Reclamar recompensas
POST /api/bot/trade - Simular trading del pool
```

## Pool Mechanics

### Cómo Funciona
1. **Usuario verifica con World ID** → Obtiene acceso a depositar
2. **Usuario deposita** USDC → 1% comisión automática
3. **Pool total sube** → Con el 99% del depósito (neto de comisión)
4. **Bot invierte pool total** en los 5 pares automáticamente
5. **Ganancias se generan** → Se dividen automáticamente
6. **Distribución**: 5% owner, 95% usuarios (por porcentaje de depósito)
7. **Usuario reclama recompensas** → Recibe su parte del 95%

### Ejemplo
```
Usuario deposita: $5,000 USDC
- Comisión 1%: $50
- Al pool: $4,950 (99%)

Pool total: $100,000
Usuario A share: 4.95% ($4,950 / $100,000)

Bot genera ganancias: $1,000 (1% de retorno)
- Owner recibe: $50 (5% de $1,000)
- Usuarios comparten: $950 (95% de $1,000)
- Usuario A recibe: $47.025 (4.95% de $950)
```

## Features

1. **Investment Pool**
   - Todos los depósitos se juntan
   - Bot invierte el 100% del capital neto
   - Sin operaciones separadas

2. **1% Deposit Commission**
   - Automáticamente deducida en cada depósito
   - Visible en el toast de confirmación
   - Aparece en historial de transacciones

3. **World ID Verification**
   - Minikit de Worldcoin integrado
   - Requerido para depositar USDC
   - Perfil de usuario con estado de verificación
   - Privacidad garantizada - sin recolección de datos personales

4. **Automatic Distribution**
   - Cálculo automático de rewards
   - Distribución proporcional al depósito
   - Transparencia total

5. **Real-time Updates**
   - Precios en vivo
   - Saldo del pool actualizado
   - Recompensas calculadas dinámicamente

6. **User Profile**
   - Dirección de wallet
   - Estado de verificación World ID
   - Estadísticas de participación
   - Información de comisión

## Trading Pairs (Automático)
- USDC/ETH
- USDC/WBTC
- USDC/WETH
- USDC/WLD
- USDC/SUSHI

## User Preferences

Preferred communication style: Simple, everyday language (Spanish when appropriate).

## Próximos Pasos Opcionales
- Integración con OpenAI para análisis avanzado
- Conectar a World Chain real (testnet/mainnet)
- Implementar transacciones reales en blockchain
- Dashboard de estadísticas avanzadas
- Historiales y análisis de desempeño
- Sistema de referidos con bonificación

## Recent Changes (2025-11-23)

### Database Schema Updates
- ✅ Added `user_profiles` table for user management and World ID verification
- ✅ Added `commissionFees` column to `investmentPool` 
- ✅ Added `commission` column to `userTransactions`
- ✅ Updated storage interface with user profile methods

### Frontend Changes
- ✅ Created new Profile page with World ID verification
- ✅ Integrated Worldcoin Minikit for identity verification
- ✅ Added Profile route to navigation (accessible from sidebar)
- ✅ Updated Dashboard to show 1% commission on deposits
- ✅ Commission info displayed in deposit confirmation toast

### Backend Changes
- ✅ Added `/api/user/profile/:walletAddress` endpoint
- ✅ Added `/api/user/verify-world-id` endpoint for World ID verification
- ✅ Updated `/api/deposit` to:
  - Calculate and deduct 1% commission
  - Verify user World ID before allowing deposit
  - Return commission details in response
- ✅ Commission tracking in pool and transactions
