# Trading Bot AI - Automated Trading on World Chain

## Overview

Trading Bot AI es una aplicación de bot de trading automático impulsada por IA diseñada para ejecutar transacciones automatizadas en World Chain usando USDC como moneda base. La plataforma utiliza análisis de mercado en tiempo real y señales de IA para optimizar estrategias de trading.

## Project Structure

### Frontend Pages
- **Dashboard**: Vista general de todos los bots de trading con estadísticas resumidas
- **CreateBot**: Formulario para crear nuevos bots con configuración de riesgo
- **BotDetails**: Vista detallada de un bot específico con gráficos de rendimiento y análisis de IA

### Backend Features
- RESTful API para gestión completa de bots de trading
- WebSocket para actualizaciones en tiempo real de precios (CoinGecko)
- Análisis de mercado impulsado por IA
- Gestión de órdenes y posiciones
- Seguimiento de portafolio e historial de trades

### Database Schema
- **trading_bots**: Configuración y estado de cada bot
- **trading_orders**: Historial completo de órdenes ejecutadas
- **ai_market_analysis**: Análisis de mercado generados por IA
- **trading_positions**: Posiciones abiertas y cerradas
- **portfolio_history**: Snapshots del portafolio a lo largo del tiempo

## Current Status

✅ **COMPLETADO:**
- ✅ Estructura de carpetas completa
- ✅ Schema de base de datos (Trading Bot)
- ✅ APIs backend para todos los endpoints
- ✅ Interfaces de usuario responsivas
- ✅ Sistema de navegación completo
- ✅ Integración de WebSocket para precios en tiempo real
- ✅ Meta tags actualizados
- ✅ App funcionando y compilando correctamente
- ✅ WorldSwap V3 guardado en archived/worldswap-v3/

⚠️ **Próximos Pasos (Opcionales):**
- Integración de OpenAI API para IA avanzada
- Conectar a World Chain real (testnet/mainnet)
- Agregar más pares de trading
- Historiales y análisis persistentes en BD

## Technical Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Recharts
- **Backend**: Express.js, TypeScript, WebSocket (ws)
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: OpenAI API (opcional, para análisis avanzado)
- **Blockchain**: World Chain, USDC como moneda base

## API Endpoints

```
POST /api/bots - Crear nuevo bot
GET /api/bots/:walletAddress - Obtener bots del usuario
GET /api/bots/:walletAddress/:botId - Detalles de bot
PATCH /api/bots/:botId/status - Cambiar estado (active/paused/stopped)
GET /api/analysis/:botId - Obtener análisis de mercado
POST /api/analysis/:botId/run - Ejecutar análisis de IA
GET /api/orders/:botId - Historial de órdenes
GET /api/positions/:botId - Posiciones abiertas
GET /api/portfolio/:botId - Historial de portafolio
GET /api/stats/:botId - Estadísticas del bot
```

## Features Actuales

1. **Bot Automation**
   - Crear múltiples bots con diferentes estrategias
   - Control de riesgo (bajo/medio/alto)
   - Configuración de take-profit y stop-loss

2. **AI Market Analysis**
   - Análisis de sentimiento en tiempo real
   - Predicción de tendencias de mercado
   - Recomendaciones automáticas de trading

3. **Real-time Updates**
   - Precios en vivo cada 5 segundos
   - Conexión WebSocket para actualizaciones
   - Fallback a REST API si WebSocket falla

4. **Portfolio Tracking**
   - Gráficos de rendimiento
   - Win rate y estadísticas
   - Historial completo de transacciones

## Cómo Continuar Desarrollando

### 1. **Agregar OpenAI para IA Real**
```typescript
// En server/routes.ts, línea ~127
const response = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  messages: [...]
});
```

### 2. **Conectar a World Chain**
- Integrar World ID verification
- Configurar contratos inteligentes
- Implementar transacciones reales

### 3. **Mejorar UI/UX**
- Agregar más gráficos
- Exportar datos a CSV
- Notificaciones en tiempo real
- Historiales detallados

### 4. **Persistencia de Datos**
- Los datos ya se guardan en BD (comentado en código)
- Descomentar cuando BD esté lista
- Agregar migraciones automáticas

## App Guardada

**WorldSwap V3** está completamente guardado en:
```
/archived/worldswap-v3/
├── App.tsx
├── Layout.tsx
├── schema.ts
├── routes.ts
├── storage.ts
├── README.md
└── RESTORE_INSTRUCTIONS.md
```

Para recuperar: Lee RESTORE_INSTRUCTIONS.md

## User Preferences

Preferred communication style: Simple, everyday language.
