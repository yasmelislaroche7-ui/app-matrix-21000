
# Guía de Compilación y Despliegue - Wallet Normal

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

## 2. Desplegar a World Chain Mainnet (Wallet Normal)

### Preparar Variables

Necesitas:
- `PRIVATE_KEY`: Tu clave privada de la wallet
- `USDC_ADDRESS`: `0x79A02482A880bCE3F13E09da970dC34dB4cD24D1`
- `WLD_ADDRESS`: `0x2cFc85d8E48F8EAB294be644d9E25C3030863003`
- `SUSHI_ADDRESS`: `0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b` (correcto de MiniApp Worldcoin)
- `OWNER_ADDRESS`: Tu dirección de wallet (recibirá todas las comisiones)

### Smart Contract Simplificado para Wallet Normal

El contrato debe tener estas funciones públicas que el usuario puede llamar directamente:

```solidity
// Usuario deposita USDC directamente
function deposit(uint256 amount) external {
    require(amount > 0, "Amount must be > 0");
    
    // Transferir USDC del usuario al contrato
    IERC20(usdc).transferFrom(msg.sender, address(this), amount);
    
    // Calcular comisión
    uint256 commission = (amount * DEPOSIT_COMMISSION) / BASIS_POINTS;
    uint256 netDeposit = amount - commission;
    
    // Enviar comisión al owner
    IERC20(usdc).transfer(owner, commission);
    
    // Actualizar balance del usuario
    userDeposits[msg.sender] += netDeposit;
    
    emit Deposit(msg.sender, amount, commission);
}

// Usuario retira sus fondos
function withdraw(uint256 amount) external {
    require(userDeposits[msg.sender] >= amount, "Insufficient balance");
    
    uint256 commission = (amount * WITHDRAWAL_COMMISSION) / BASIS_POINTS;
    uint256 netWithdrawal = amount - commission;
    
    userDeposits[msg.sender] -= amount;
    
    IERC20(usdc).transfer(msg.sender, netWithdrawal);
    IERC20(usdc).transfer(owner, commission);
    
    emit Withdrawal(msg.sender, amount, commission);
}

// Usuario reclama recompensas
function claimRewards(uint256 amount) external {
    require(userRewards[msg.sender] >= amount, "Insufficient rewards");
    
    uint256 commission = (amount * REWARD_COMMISSION) / BASIS_POINTS;
    uint256 netReward = amount - commission;
    
    userRewards[msg.sender] -= amount;
    
    IERC20(wld).transfer(msg.sender, netReward);
    IERC20(wld).transfer(owner, commission);
    
    emit RewardsClaimed(msg.sender, amount, commission);
}

// Usuario hace swap de tokens
function swap(address tokenIn, address tokenOut, uint256 amount) external {
    require(amount > 0, "Amount must be > 0");
    
    // Transferir token de entrada
    IERC20(tokenIn).transferFrom(msg.sender, address(this), amount);
    
    uint256 commission = (amount * SWAP_COMMISSION) / BASIS_POINTS;
    
    // Enviar comisión al owner
    IERC20(tokenIn).transfer(owner, commission);
    
    // Aquí iría la lógica de swap (Uniswap V3, etc.)
    // Por ahora solo cobramos la comisión
    
    emit SwapExecuted(msg.sender, tokenIn, tokenOut, amount, commission);
}
```

### Comando de Despliegue

**World Chain Mainnet:**
```bash
cd foundry-bot-contracts

forge create --rpc-url https://worldchain-mainnet.g.alchemy.com/public \
  --private-key TU_PRIVATE_KEY \
  src/TradingBotProtocol.sol:TradingBotProtocol \
  --constructor-args 0x79A02482A880bCE3F13E09da970dC34dB4cD24D1 0x2cFc85d8E48F8EAB294be644d9E25C3030863003 TU_OWNER_ADDRESS
```

**Direcciones de tokens verificadas en World Chain Mainnet:**
- USDC: `0x79A02482A880bCE3F13E09da970dC34dB4cD24D1`
- WLD: `0x2cFc85d8E48F8EAB294be644d9E25C3030863003`
- WETH: `0x4200000000000000000000000000000000000006`
- SUSHI: `0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b`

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

## 4. Uso en Frontend (Wallet Normal)

```typescript
import { contractConnection } from '@/lib/contractConnection';

// 1. Conectar MetaMask
await contractConnection.connect();

// 2. Obtener dirección del usuario
const userAddress = await contractConnection.getUserAddress();

// 3. Depositar USDC
const depositTx = await contractConnection.deposit("100"); // 100 USDC
await depositTx.wait();

// 4. Verificar balance
const balance = await contractConnection.getUserBalance(userAddress);
console.log('Balance:', balance);

// 5. Hacer swap
const swapTx = await contractConnection.swap(
  TOKEN_ADDRESSES.WLD,
  TOKEN_ADDRESSES.USDC,
  "10",
  18 // decimales de WLD
);
await swapTx.wait();

// 6. Retirar fondos
const withdrawTx = await contractConnection.withdraw("50");
await withdrawTx.wait();
```

## 5. Ventajas de Wallet Normal vs MultiSig

✅ **Más Simple**: No necesitas roles ni signers
✅ **Más Rápido**: Transacciones directas sin aprobaciones múltiples
✅ **Menos Gas**: Una sola firma por transacción
✅ **Compatible con MetaMask**: Funciona con cualquier wallet estándar

## 6. Errores Comunes

### Error: "Contrato no conectado"
- Solución: Asegúrate de actualizar `CONTRACT_ADDRESS` en `smartContractConfig.ts`

### Error: "Wrong network"
- Solución: Cambia a World Chain Sepolia en MetaMask

### Error: "Insufficient funds"
- Solución: Necesitas ETH en World Chain Sepolia para gas

### Error: "ERC20: insufficient allowance"
- Solución: El approve se hace automáticamente, pero verifica que tienes tokens

## 7. Verificación en Block Explorer

Una vez desplegado, verifica tu contrato en:
https://worldscan.org/address/TU_CONTRACT_ADDRESS
