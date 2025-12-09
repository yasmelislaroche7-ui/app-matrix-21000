# Compilar y Desplegar - Proyecto Unificado

## Estructura del Proyecto

Este proyecto contiene:
- **1 Smart Contract Principal**: `foundry-bot-contracts/src/TradingBotProtocol.sol`
- **1 Frontend**: Aplicación React en `/client`

## Smart Contract Principal

### Ubicación
```
foundry-bot-contracts/src/TradingBotProtocol.sol
```

### Funcionalidades
- 4 bots de trading automatizados
- Sistema de comisiones (depósitos, retiros, swaps, recompensas)
- Gestión de firmantes (signers) por bot
- Integración con World ID
- Protección contra ataques

### Compilar

```bash
cd foundry-bot-contracts
forge build
```

### Desplegar en World Chain Mainnet

```bash
# Configurar variables de entorno
export PRIVATE_KEY="tu_private_key"
export WORLDCHAIN_RPC="https://worldchain-mainnet.g.alchemy.com/v2/YOUR_API_KEY"

# Desplegar
forge create --rpc-url $WORLDCHAIN_RPC \
  --private-key $PRIVATE_KEY \
  src/TradingBotProtocol.sol:TradingBotProtocol \
  --constructor-args 0x7A910dcea4f82D998ccE147dB4c1d63EAaCDB801

# Verificar en el explorador
forge verify-contract \
  --chain-id 480 \
  --compiler-version v0.8.20 \
  CONTRACT_ADDRESS \
  src/TradingBotProtocol.sol:TradingBotProtocol
```

## Frontend

### Estructura
```
client/
├── src/
│   ├── pages/          # Páginas principales
│   ├── components/     # Componentes reutilizables
│   ├── lib/           # Configuración y utilidades
│   └── App.tsx        # Enrutador principal
```

### Configurar Conexión al Contrato

Actualizar `client/src/lib/smartContractConfig.ts`:

```typescript
export const SMART_CONTRACT_ADDRESS = "0xTU_CONTRATO_DESPLEGADO";
export const WORLD_CHAIN_CONFIG = {
  chainId: 480,
  name: "World Chain",
  rpcUrl: "https://worldchain-mainnet.g.alchemy.com/v2/YOUR_API_KEY",
};
```

### Ejecutar Frontend

```bash
npm run dev
```

Abre http://localhost:5000

### Compilar para Producción

```bash
npm run build
npm run start
```

## Desplegar en Replit

1. **Configurar Secrets** en Replit:
   - `WORLDCHAIN_PRIVATE_KEY`
   - `ALCHEMY_API_KEY`
   - `OWNER_ADDRESS`

2. **Desplegar el contrato**:
```bash
cd foundry-bot-contracts
forge create --rpc-url https://worldchain-mainnet.g.alchemy.com/v2/$ALCHEMY_API_KEY \
  --private-key $WORLDCHAIN_PRIVATE_KEY \
  src/TradingBotProtocol.sol:TradingBotProtocol \
  --constructor-args $OWNER_ADDRESS
```

3. **Actualizar dirección del contrato** en `client/src/lib/smartContractConfig.ts`

4. **Ejecutar la aplicación**:
```bash
npm run dev
```

5. **Deployment automático**: Replit desplegará automáticamente cuando hagas push

## Verificación del Proyecto

### Contrato Único ✅
- `foundry-bot-contracts/src/TradingBotProtocol.sol` - Contrato principal con todas las funcionalidades

### Frontend Único ✅
- `client/src/App.tsx` - Router principal
- Todas las páginas en `client/src/pages/`
- Navegación entre:
  - `/` - Página principal de liquidez
  - `/token-swap` - Intercambio de tokens
  - `/claim-rewards` - Reclamar recompensas
  - `/liquidity` - Pools de liquidez
  - `/apy-monitor` - Monitor de APY en tiempo real
  - `/trading-bots` - Gestión de bots de trading

## Tokens Verificados de World Chain

- **WLD**: `0x2cFc85d8E48F8EAB294be644d9E25C3030863003`
- **USDC**: `0x79A02482A880bCE3F13E09da970dC34dB4cD24D1`
- **WETH**: `0x4200000000000000000000000000000000000006`
- **SUSHI**: `0xab09A728E53d3d6BC438BE95eeD46Da0Bbe7FB38`

## Seguridad

- ✅ Rate limiting implementado
- ✅ Validación de entradas
- ✅ Protección contra reentrancy
- ✅ Sistema de pausa de emergencia
- ✅ Control de acceso por roles
- ✅ Integración con World ID

## Soporte

Para problemas o preguntas:
1. Revisa los logs en la consola
2. Verifica la conexión a World Chain
3. Confirma que las variables de entorno están configuradas