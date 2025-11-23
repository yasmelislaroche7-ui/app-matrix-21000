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

✅ **Completado:**
- Estructura completa de carpetas
- Schema de base de datos (lista para crear)
- APIs backend para todos los endpoints
- Interfaces de usuario responsivas
- Sistema de navegación
- Integración de WebSocket para precios en tiempo real
- Meta tags actualizados

⚠️ **Pendiente:**
- Confirmar migración de base de datos (necesita "y" en confirmación interactiva)
- Integración opcional de OpenAI API para IA avanzada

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

## Features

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

## Next Steps

1. Confirmar migración de BD cuando se solicite
2. (Opcional) Agregar API key de OpenAI para análisis avanzado
3. Comenzar a crear bots y monitorear su rendimiento
4. Ajustar parámetros según el desempeño

## User Preferences

Preferred communication style: Simple, everyday language.
