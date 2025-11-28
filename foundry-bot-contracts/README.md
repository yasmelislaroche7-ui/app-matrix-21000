# Uniswap V3 Trading Bot Protocol - Smart Contracts

Foundry-based smart contracts for 4 automated trading bots (Neo, Trinity, Morpheo, Centinela) operating on World Chain Worldcoin pools.

## Overview

### TradingBotProtocol.sol
Main smart contract managing:
- 4 automated bot signers (24/7 operation)
- Commission consolidation to Owner's address
- Deposit/Withdrawal/Reward/Swap fee collection
- Role-based access control (OpenZeppelin AccessControl)
- Reentrancy protection (ReentrancyGuard)

### BotSignerFactory.sol
Factory for registering and managing bot signers

## Features

✅ **Automated 24/7 Bot Signers**
- **⚡ Neo Signer**: Deposits & Swaps (1% + 0.3%)
- **💰 Trinity Signer**: Withdrawals (1%)
- **🌊 Morpheo Signer**: Rewards (2%)
- **🛡️ Centinela Signer**: Free Community Rewards (5% of commissions)

✅ **Commission Structure**
- 1% Deposits (USDC) → Owner
- 1% Withdrawals (USDC) → Owner
- 2% Rewards (WLD) → Owner
- 0.3% Swaps (tokens) → Owner
- 5% of all to Centinela for free rewards

✅ **No Multisig Wallets** - Individual bot signers handle payments

## Quick Start

### Build
```bash
/home/runner/workspace/.config/.foundry/bin/forge build
```

### Test
```bash
/home/runner/workspace/.config/.foundry/bin/forge test
```

### Deploy to World Chain Testnet
```bash
/home/runner/workspace/.config/.foundry/bin/forge create src/TradingBotProtocol.sol:TradingBotProtocol \
  --rpc-url https://worldchain-sepolia.g.alchemy.com/v2/YOUR_API_KEY \
  --private-key YOUR_PRIVATE_KEY \
  --constructor-args 0xUSDC_ADDRESS 0xWLD_ADDRESS 0xOWNER_ADDRESS
```

## Contract Methods

### processDeposit(address user, uint256 amount)
Neo Signer processes user deposits with 1% commission

### processWithdrawal(address user, uint256 amount)
Trinity Signer processes withdrawals with 1% commission

### processRewardsClaim(address user, uint256 amount)
Morpheo Signer processes reward claims with 2% commission

### processSwap(address token, uint256 amount)
Neo Signer processes token swaps with 0.3% commission

### distributeFreeRewards(address[] calldata recipients, uint256[] calldata amounts)
Centinela Signer distributes free community rewards

## World Chain Integration

- **Network**: World Chain (Worldcoin Layer 2)
- **Tokens**: USDC, WLD
- **Pools**: 7 verified Worldcoin liquidity pools on Uniswap V3
- **RPC**: https://worldchain-sepolia.g.alchemy.com/v2/

## Architecture

```
┌──────────────────────────────────┐
│  TradingBotProtocol.sol          │
│  (AccessControl + ReentrancyGuard)
├──────────────────────────────────┤
│ ⚡ Neo Signer (1% + 0.3%)         │
│ 💰 Trinity Signer (1%)            │
│ 🌊 Morpheo Signer (2%)            │
│ 🛡️ Centinela Signer (5%)          │
└──────────────┬───────────────────┘
               │
               ▼
        ┌──────────────────┐
        │ OWNER_ADDRESS    │
        │ (Consolidate all │
        │ commissions)     │
        └──────────────────┘
```

## Security

- ✅ ReentrancyGuard on all fund operations
- ✅ Role-based access control (OpenZeppelin)
- ✅ Input validation on all functions
- ✅ No external calls to untrusted contracts
- ✅ Reviewed commission calculations
- ✅ Unit tests for all operations

## Dependencies

- OpenZeppelin Contracts v5.5.0
- Foundry v1.5.0
- Solidity ^0.8.20

## License

MIT
