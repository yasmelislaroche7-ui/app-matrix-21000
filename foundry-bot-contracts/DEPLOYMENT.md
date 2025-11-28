# Deployment Guide - Trading Bot Protocol

## Prerequisites

1. Foundry installed
2. World Chain testnet RPC URL
3. Private key with testnet USDC for gas
4. USDC and WLD token addresses (World Chain)

## Step 1: Setup Environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
# Edit .env with your settings
```

## Step 2: Deploy

Using Forge:

```bash
/home/runner/workspace/.config/.foundry/bin/forge create \
  src/TradingBotProtocol.sol:TradingBotProtocol \
  --rpc-url $WORLDCHAIN_RPC_URL \
  --private-key $PRIVATE_KEY \
  --constructor-args $USDC_ADDRESS $WLD_ADDRESS $OWNER_ADDRESS
```

## Step 3: Grant Bot Signer Roles

After deployment, you can interact with the contract:

```bash
/home/runner/workspace/.config/.foundry/bin/cast send \
  <CONTRACT_ADDRESS> \
  "grantRole(bytes32,address)" \
  $(cast keccak256 text:"NEO_SIGNER") \
  <NEO_SIGNER_ADDRESS> \
  --rpc-url $WORLDCHAIN_RPC_URL \
  --private-key $PRIVATE_KEY
```

## Contract Addresses

Store deployed addresses:

- **TradingBotProtocol**: 0x...
- **Owner Address**: 0x...
- **Neo Signer**: 0x...
- **Trinity Signer**: 0x...
- **Morpheo Signer**: 0x...
- **Centinela Signer**: 0x...

## Testing Locally

Run tests with Anvil (local blockchain):

```bash
/home/runner/workspace/.config/.foundry/bin/anvil &
/home/runner/workspace/.config/.foundry/bin/forge test --fork-url http://127.0.0.1:8545
```

## Integration

Update your React app with the deployed contract address in:
- `client/src/lib/smartContractConfig.ts`
- `client/src/lib/contractAbis.ts`
