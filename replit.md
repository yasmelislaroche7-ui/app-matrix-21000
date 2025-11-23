# Trading Bot AI - Automated Trading Pool on World Chain

## Overview

Trading Bot AI es una plataforma de inversión conjunta donde todos los usuarios depositan USDC en un pool común. El bot invierte automáticamente el capital total del pool en múltiples pares de trading. Las ganancias se distribuyen: 5% para el owner, 95% para los usuarios (proporcional a su depósito).

**IMPORTANTE:** Solo acepta USDC en World Chain y requiere verificación World ID para depositar.

## Project Structure

### Frontend Pages
- **Dashboard** (`/`): Vista del pool de inversión, depósitos, retiros, reclamación de recompensas con protecciones de seguridad
- **Profile** (`/profile`): Perfil de usuario con World ID verification usando Worldcoin Minikit

### Backend Features
- RESTful API para gestión del pool de inversión
- WebSocket para actualizaciones en tiempo real de precios (CoinGecko)
- Sistema de distribución automática de ganancias (5% owner, 95% usuarios)
- **Protecciones de Seguridad:**
  - Stop Loss automático: -5% max drawdown
  - Reserva del 25% para recovery
  - Recovery mode automático en caídas
  - APY 1000% anual con cálculo diario
  - Protección contra pérdidas permanentes
- Cálculo de share basado en depósito
- Comisión de 1% en depósitos (automática)

### Database Schema
- **user_profiles**: Perfil de usuario, World ID verification status
- **investment_pool**: Capital, ganancias, reservas, estado de seguridad
- **user_pool_shares**: Share de cada usuario en el pool
- **user_transactions**: Depósitos, retiros, reclamaciones con comisión
- **trading_orders**: Órdenes ejecutadas por el pool
- **trading_positions**: Posiciones abiertas del pool

## Current Status

✅ **COMPLETADO:**
- ✅ Pool de inversión compartido
- ✅ Botones Deposit, Withdraw, Claim Rewards
- ✅ Comisión 1% en depósitos (automáticamente deducida)
- ✅ 5 pares de trading automáticos
- ✅ Distribución de ganancias (5% owner, 95% usuarios)
- ✅ Página de Perfil de Usuario con World ID
- ✅ **NUEVAS PROTECCIONES DE SEGURIDAD:**
  - ✅ Stop Loss contra caídas repentinas (-5% max)
  - ✅ Reserva del 25% para recuperación automática
  - ✅ Recovery mode en caso de drawdown
  - ✅ APY 1000% anual con protecciones
  - ✅ Protección contra pérdidas permanentes

## Technical Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Wouter routing
- **Backend**: Express.js, TypeScript, WebSocket (ws), Decimal.js
- **Database**: PostgreSQL with Drizzle ORM
- **Blockchain**: World Chain, USDC como moneda base
- **Identity**: Worldcoin World ID para verificación

## API Endpoints

```
GET /api/pool - Obtener info del pool con protecciones
GET /api/user/profile/:walletAddress - Obtener perfil del usuario
POST /api/user/verify-world-id - Verificar con World ID
POST /api/deposit - Depositar USDC al pool (con 1% comisión)
POST /api/withdraw - Retirar del pool
GET /api/user/:walletAddress - Obtener info y rewards
POST /api/claim-rewards - Reclamar recompensas
POST /api/bot/trade - Trading con protecciones de seguridad
```

## Safety Protections

### 1. Stop Loss Protection
- Máximo drawdown permitido: 5%
- Se activa automáticamente si la caída del pool excede el -5%
- Detiene pérdidas en cascada

### 2. Reserve Fund (25%)
- 25% del capital total se mantiene en reserva
- Se usa automáticamente para recuperarse de caídas
- Protege contra pérdidas permanentes

### 3. Recovery Mode
- Se activa cuando hay drawdown negativo
- Usa gradualmente la reserva (10% por ciclo) para recuperarse
- Se desactiva cuando se recupera el 50% de la caída

### 4. APY 1000% Anual
- Objetivo de rendimiento del 1000% anual
- Cálculo diario: 1000% / 365 ≈ 2.74% diario
- Con volatilidad ±20% para realismos

### 5. Anti-Loss Mechanism
- Si hay pérdida, se aplica protección automática
- Usa hasta 50% de la pérdida desde la reserva
- Garantiza mínimas caídas permanentes

## Pool Mechanics

### Cómo Funciona
1. **Usuario verifica con World ID** → Acceso a depositar
2. **Usuario deposita USDC** → 1% comisión automática
3. **Pool total sube** → Con 99% del depósito (neto)
4. **25% se reserva** → Para protección y recovery
5. **Bot invierte 75% activo** → En los 5 pares
6. **Ganancias se generan** → Con protecciones activas
7. **Distribución**: 5% owner, 95% usuarios

### Ejemplo Seguro
```
Usuario deposita: $10,000 USDC
- Comisión 1%: $100
- Al pool: $9,900
- Reserva 25%: $2,475
- Capital activo: $7,425

Escenario 1: Ganancia
- Bot genera: $75 (1% diario target)
- Owner: $3.75, Usuarios: $71.25

Escenario 2: Pérdida -3% (sin stop loss)
- Pérdida: -$222.75
- Protección activa: $111.37 desde reserva
- Pérdida final: -$111.38
- Reserva queda: $2,363.63
```

## Trading Pairs (Automático)
- USDC/ETH
- USDC/WBTC
- USDC/WETH
- USDC/WLD
- USDC/SUSHI

## User Preferences

Preferred communication style: Simple, everyday language (Spanish when appropriate).

## Smart Contract Features (Future)
- Upgradeable proxy para actualizaciones
- Automatic commission routing
- Emergency pause controls
- On-chain audit trail
- Tiempo-lock para cambios críticos

## Próximos Pasos Opcionales
- Integración con OpenAI para análisis avanzado
- Conectar a World Chain real (testnet/mainnet)
- Implementar transacciones reales en blockchain
- Dashboard de estadísticas avanzadas
- Historiales y análisis de desempeño
- Sistema de referidos con bonificación
- Estrategias de trading personalizables

## Recent Changes (2025-11-23)

### Security & Protection Updates
- ✅ Added Stop Loss protection (-5% max drawdown)
- ✅ Implemented 25% reserve fund for recovery
- ✅ Added automatic recovery mode
- ✅ APY 1000% annual with daily calculations
- ✅ Anti-loss mechanism with reserve protection
- ✅ Added safety status indicators to Dashboard
- ✅ Reserve balance tracking in pool data
- ✅ Drawdown calculations in trading logic

### Database Schema
- ✅ Added `reserveBalance` column to investmentPool
- ✅ Added `maxDrawdown` column (default 5%)
- ✅ Added `stopLossTriggered` boolean flag
- ✅ Added `recoveryMode` boolean flag
- ✅ Added `targetApy` (default 1000%)
