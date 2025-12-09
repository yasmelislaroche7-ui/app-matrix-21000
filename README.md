
# Worldcoin MiniApp

Una aplicación completa integrada con Worldcoin World ID y Worldchain.

## Características

- ✅ Verificación con World ID
- 🌍 Integración con Worldchain Sepolia
- 💼 Gestión de wallet con ethers.js
- 🎨 Interfaz moderna y responsiva
- 🚀 Backend con Express y TypeScript

## Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Backend**: Node.js, Express, TypeScript
- **Blockchain**: ethers.js, viem
- **World ID**: @worldcoin/idkit

## Configuración

Las variables de entorno ya están configuradas en Replit. Solo ejecuta:

```bash
npm install
npm run dev
```

## Endpoints API

- `GET /api/health` - Estado del servidor
- `GET /api/wallet` - Información de la wallet
- `POST /api/verify` - Verificar World ID proof

## Desarrollo

El servidor se ejecuta en el puerto 5000 por defecto y está configurado para recarga automática con tsx.
