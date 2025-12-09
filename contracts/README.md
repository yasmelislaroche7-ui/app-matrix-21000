
# SimpleVault Contract

Contrato básico de vault para Worldchain Mainnet.

## Características

- ✅ Depósito de ETH
- ✅ Retiro con fee del 0.5%
- ✅ Gestión de ownership
- ✅ Retiro de fees acumulados por el owner
- ✅ Configuración de fees

## Funciones Principales

### Para Usuarios

- `deposit()` - Depositar ETH (también acepta envíos directos)
- `withdraw(uint256 amount)` - Retirar ETH con fee
- `getBalance(address user)` - Ver balance de un usuario

### Para Owner

- `setWithdrawalFee(uint256 newFee)` - Actualizar fee de retiro (máx 10%)
- `withdrawFees()` - Retirar fees acumulados
- `transferOwnership(address newOwner)` - Transferir ownership

## Deployment

```bash
npm run deploy:contract
```

El script guardará la información del deployment en `deployment.json`.

## Variables de Estado

- `balances` - Balance de cada usuario
- `totalDeposits` - Total depositado en el vault
- `owner` - Dirección del propietario
- `withdrawalFee` - Fee de retiro en basis points (50 = 0.5%)

## Eventos

- `Deposit(address indexed user, uint256 amount)`
- `Withdrawal(address indexed user, uint256 amount, uint256 fee)`
- `FeeUpdated(uint256 newFee)`

## Seguridad

- Checks-Effects-Interactions pattern
- Validación de inputs
- Modificador onlyOwner
- Límite de fee máximo (10%)
