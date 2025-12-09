
# Guía de Compilación y Despliegue

## 1. Compilar Smart Contracts

### Compilar con Foundry

```bash
cd foundry-bot-contracts
forge build
```

Esto generará los archivos ABI en `foundry-bot-contracts/out/`.

### Verificar Compilación

```bash
forge test
```

## 2. Desplegar a World Chain Sepolia

### Preparar Variables

Necesitas:
- `PRIVATE_KEY`: Tu clave privada de la wallet
- `USDC_ADDRESS`: `0x79A02482A880bCE3F13E09da970dC34dB4cD24D1`
- `WLD_ADDRESS`: `0x2cFc85d8E48F8EAB294be644d9E25C3030863003`
- `OWNER_ADDRESS`: Tu dirección de wallet (recibirá todas las comisiones)

### Comando de Despliegue

```bash
forge create --rpc-url https://worldchain-sepolia.g.alchemy.com/v2/fzWxA2jJTAElrqH52aEQn \
  --private-key TU_PRIVATE_KEY \
  src/TradingBotProtocol.sol:TradingBotProtocol \
  --constructor-args 0x79A02482A880bCE3F13E09da970dC34dB4cD24D1 0x2cFc85d8E48F8EAB294be644d9E25C3030863003 TU_OWNER_ADDRESS
```

### Ejemplo de Output

```
Deployer: 0xYourAddress
Deployed to: 0x1234567890123456789012345678901234567890
Transaction hash: 0xabcdef...
```

## 3. Configurar Frontend

Copia la dirección del contrato desplegado y actualízala en:

```typescript
// client/src/lib/smartContractConfig.ts
export const CONTRACT_ADDRESS = "0x1234567890123456789012345678901234567890";
```

## 4. Verificar Conexión

```typescript
import { contractConnection } from '@/lib/contractConnection';

// Conectar wallet
await contractConnection.connect();

// Verificar que el contrato está desplegado
const isDeployed = contractConnection.isContractDeployed();
console.log('Contrato desplegado:', isDeployed);
```

## 5. Errores Comunes

### Error: "Contrato no conectado"
- Solución: Asegúrate de actualizar `CONTRACT_ADDRESS` en `smartContractConfig.ts`

### Error: "Wrong network"
- Solución: Cambia a World Chain Sepolia en tu wallet

### Error: "Insufficient funds"
- Solución: Necesitas ETH en World Chain Sepolia para gas

## 6. Testing Local

```bash
# Iniciar un nodo local de Anvil
anvil

# En otra terminal, desplegar al nodo local
forge create --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  src/TradingBotProtocol.sol:TradingBotProtocol \
  --constructor-args USDC_MOCK WLD_MOCK OWNER
```

## 7. Verificación en Block Explorer

Una vez desplegado, verifica tu contrato en:
https://worldchain-sepolia.explorer.alchemy.com/address/TU_CONTRACT_ADDRESS
