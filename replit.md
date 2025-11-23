# Trading Bot AI - Automated Trading Pool on World Chain

## Overview

Trading Bot AI es una plataforma de inversión conjunta donde todos los usuarios depositan USDC en un pool común. El bot invierte automáticamente el capital total del pool en múltiples pares de trading. Las ganancias se distribuyen: 5% para el owner, 95% para los usuarios (proporcional a su depósito).

## Project Structure

### Frontend Pages
- **Dashboard**: Vista del pool de inversión, depósitos, retiros, reclamación de recompensas

### Backend Features
- RESTful API para gestión del pool de inversión
- WebSocket para actualizaciones en tiempo real de precios (CoinGecko)
- Sistema de distribución automática de ganancias (5% owner, 95% usuarios)
- Cálculo de share basado en depósito
- Simulación de trading del pool

### Database Schema
- **investment_pool**: Capital total, ganancias, estado del pool
- **user_pool_shares**: Share de cada usuario en el pool
- **user_transactions**: Depósitos, retiros, reclamación de recompensas
- **trading_orders**: Órdenes ejecutadas por el pool
- **trading_positions**: Posiciones abiertas del pool

## Current Status

✅ **COMPLETADO:**
- ✅ Pool de inversión compartido
- ✅ Botones Deposit, Withdraw, Claim Rewards
- ✅ 5 pares de trading automáticos
- ✅ Distribución de ganancias (5% owner, 95% usuarios)
- ✅ Cálculo de share proporcional
- ✅ APIs backend para transacciones
- ✅ UI Dashboard responsive
- ✅ WebSocket para precios en tiempo real
- ✅ WorldSwap V3 guardado en archived/worldswap-v3/

## Technical Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: Express.js, TypeScript, WebSocket (ws)
- **Database**: PostgreSQL with Drizzle ORM
- **Blockchain**: World Chain, USDC como moneda base

## API Endpoints

```
GET /api/pool - Obtener info del pool
POST /api/deposit - Depositar USDC al pool
POST /api/withdraw - Retirar del pool
GET /api/user/:walletAddress - Obtener info del usuario
POST /api/claim-rewards - Reclamar recompensas
POST /api/bot/trade - Simular trading del pool
```

## Pool Mechanics

### Cómo Funciona
1. **Usuario deposita** USDC → Se suma al pool total
2. **Bot invierte pool total** en los 5 pares automáticamente
3. **Ganancias se generan** → Se dividen automáticamente
4. **Distribución**: 5% owner, 95% usuarios (por porcentaje de depósito)
5. **Usuario reclama recompensas** → Recibe su parte del 95%

### Ejemplo
```
Pool total: $100,000 (100 usuarios)
Usuario A deposita: $5,000 (5% del pool)
Bot genera ganancias: $1,000 (1% de retorno)
- Owner recibe: $50 (5% de $1,000)
- Usuarios comparten: $950 (95% de $1,000)
- Usuario A recibe: $47.50 (5% de $950)
```

## Features

1. **Investment Pool**
   - Todos los depósitos se juntan
   - Bot invierte el 100% del capital
   - Sin operaciones separadas

2. **Automatic Distribution**
   - Cálculo automático de rewards
   - Distribución proporcional al depósito
   - Transparencia total

3. **Real-time Updates**
   - Precios en vivo
   - Saldo del pool actualizado
   - Recompensas calculadas dinámicamente

4. **User Share Tracking**
   - Porcentaje de participación en el pool
   - Recompensas acumuladas
   - Historial de transacciones

## Trading Pairs (Automático)
- USDC/ETH
- USDC/WBTC
- USDC/WETH
- USDC/WLD
- USDC/SUSHI

## User Preferences

Preferred communication style: Simple, everyday language.

## Próximos Pasos Opcionales
- Integración con OpenAI para análisis avanzado
- Conectar a World Chain real (testnet/mainnet)
- Implementar transacciones reales en blockchain
- Dashboard de estadísticas avanzadas
- Historiales y análisis de desempeño
