
# Configuración de World ID para Matrix Staking

## App ID
```
app_f84357b08826b22ace9ea93d03aef932
```

## Action ID
```
matrix-staking-verification
```

## Pasos de Configuración

### 1. Configurar en el Portal de Worldcoin

1. Ve a [developer.worldcoin.org](https://developer.worldcoin.org)
2. Selecciona tu app: `app_f84357b08826b22ace9ea93d03aef932`
3. En el menú lateral, ve a **"Actions"**
4. Crea una nueva Action con:
   - **Action ID**: `matrix-staking-verification`
   - **Description**: "Verify unique user for Matrix Staking"
   - **Max verifications**: 1 (cada usuario solo puede verificarse una vez)

### 2. Habilitar Redes

En el portal de Worldcoin:
1. Ve a **Settings** → **Networks**
2. Habilita las redes donde vas a deployar:
   - **Testnet**: Polygon Mumbai (para pruebas)
   - **Mainnet**: Polygon o Optimism (para producción)

### 3. Direcciones de World ID Router

- **Polygon Mumbai (Testnet)**: `0x11cA3127182f7583EfC416a8771BD4d11Fae4334`
- **Polygon Mainnet**: `0x163b09b4fE21177c455D850BD815B6D583732432`
- **Optimism Mainnet**: `0x163b09b4fE21177c455D850BD815B6D583732432`

### 4. Integración en Frontend

Para integrar World ID en tu interfaz web, usa el SDK de IDKit:

```javascript
import { IDKitWidget } from '@worldcoin/idkit'

<IDKitWidget
  app_id="app_f84357b08826b22ace9ea93d03aef932"
  action="matrix-staking-verification"
  onSuccess={(proof) => {
    // Llamar a verifyAndStake con la prueba
    contract.verifyAndStake(amount, proof.merkle_root, proof.nullifier_hash, proof.proof)
  }}
  verification_level="orb"
>
  {({ open }) => <button onClick={open}>Verify with World ID</button>}
</IDKitWidget>
```

### 5. Flujo de Usuario

1. Usuario conecta su wallet
2. Usuario inicia verificación con World ID (escaneando con Worldcoin App)
3. Una vez verificado, puede hacer stake
4. Cada dirección solo puede verificarse una vez (previene sybil attacks)

## Beneficios

- ✅ Cada usuario es único (verificación biométrica)
- ✅ Previene bots y cuentas múltiples
- ✅ Mayor confianza en el protocolo
- ✅ Protección contra ataques sybil

## Testing

Para probar en testnet:
1. Descarga la Worldcoin Simulator app
2. Usa la red Polygon Mumbai
3. Verifica que el contrato usa la dirección de testnet de World ID
