
# WLDSushiPoolVault Contract

Contrato específico para gestionar la pool WLD/SUSHI en Worldchain Mainnet con comisiones integradas.

## Características

- ✅ Registro de swaps con comisión del 0.5%
- ✅ Depósito de liquidez con comisión del 1% (en WLD)
- ✅ Reclamo de recompensas con comisión del 3% (en SUSHI)
- ✅ Gestión de posiciones de liquidez V3
- ✅ Tracking de balance total y recompensas sin reclamar
- ✅ Retiro de fees acumulados por el owner

## Tokens

- **WLD**: `0x2cFc85d8E48F8EAb294be644d9E25C3030863003`
- **SUSHI**: `0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506`

## Comisiones

- **Swap**: 0.5% (50 basis points)
- **Depósito**: 1% sobre WLD (100 basis points)
- **Reclamo**: 3% sobre recompensas SUSHI (300 basis points)

## Funciones Principales

### Para Usuarios (llamadas desde el backend)

- `recordSwap()` - Registrar un swap y aplicar comisión
- `recordLiquidityDeposit()` - Registrar depósito de liquidez con comisión
- `updatePositionFees()` - Actualizar comisiones acumuladas en posición
- `claimRewards()` - Reclamar recompensas de una posición
- `claimAllRewards()` - Reclamar todas las recompensas
- `closePosition()` - Cerrar posición y remover liquidez
- `getUserPositions()` - Obtener todas las posiciones del usuario
- `getUserInfo()` - Obtener balance total y recompensas sin reclamar
- `getPosition()` - Obtener información de una posición específica

### Para Owner

- `withdrawFees()` - Retirar fees acumulados
- `transferOwnership()` - Transferir ownership
- `getAccumulatedFees()` - Ver fees acumulados

## Estructura de Posición

```solidity
struct Position {
    uint256 tokenId;        // ID de la posición NFT de Uniswap V3
    uint256 amountWLD;      // Cantidad de WLD depositada
    uint256 amountSUSHI;    // Cantidad de SUSHI depositada
    uint256 feesWLD;        // Comisiones WLD acumuladas
    uint256 feesSUSHI;      // Comisiones SUSHI acumuladas
    bool active;            // Estado de la posición
}
```

## Deployment

```bash
npm run deploy:contract
```

El script guardará la información del deployment en `deployment.json`.

## Integración con Frontend

El contrato trabaja en conjunto con el backend Express que maneja las llamadas a Uniswap V3. El flujo es:

1. Frontend solicita acción (swap, add liquidity, etc.)
2. Backend ejecuta la transacción en Uniswap V3
3. Backend registra la acción en el contrato para aplicar comisiones
4. Contrato actualiza balances y tracking de posiciones

## Eventos

- `SwapExecuted(address user, address tokenIn, address tokenOut, uint256 amountIn, uint256 amountOut, uint256 fee)`
- `LiquidityAdded(address user, uint256 positionId, uint256 amountWLD, uint256 amountSUSHI, uint256 fee)`
- `LiquidityRemoved(address user, uint256 positionId, uint256 amountWLD, uint256 amountSUSHI)`
- `RewardsClaimed(address user, uint256 amount, uint256 fee)`
- `FeesWithdrawn(address owner, uint256 amountWLD, uint256 amountSUSHI)`

## Seguridad

- Validación de tokens (solo WLD y SUSHI)
- Validación de cantidades
- Modificador onlyOwner para funciones administrativas
- Tracking preciso de posiciones y fees
