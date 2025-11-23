# Smart Contract ABIs and APY Calculations Guide

## Overview

This guide explains how to use the smart contract ABIs and APY calculation utilities integrated into WorldSwap V3.

## Files Created

### 1. `client/src/lib/contractAbis.ts`
Contains all necessary ABIs (Application Binary Interfaces) for interacting with Uniswap V3 contracts and tokens on World Chain.

#### Available ABIs:
- **ERC20_ABI**: Standard token interface for all ERC20 tokens (WLD, USDC, SUSHI)
- **UNISWAP_V3_POOL_ABI**: Pool contract interface for reading pool state and executing swaps/liquidity operations
- **UNISWAP_V3_FACTORY_ABI**: Factory contract for pool management
- **SWAP_ROUTER_ABI**: Router contract for executing swaps
- **QUOTER_V2_ABI**: Quoter contract for price quotes
- **NONFUNGIBLE_POSITION_MANAGER_ABI**: NFT position manager for liquidity positions

### 2. `client/src/lib/apyCalculations.ts`
Utility functions for calculating APY (Annual Percentage Yield) based on pool data.

#### Key Functions:

##### Basic Calculations
```typescript
calculateDailyFees(dailyVolume, feeTier): Decimal
// Calculates daily fees from trading volume
// dailyVolume: Trading volume in USD
// feeTier: Fee tier in basis points (10000 = 1%)

calculateAnnualFees(dailyFees): Decimal
// Annualizes daily fees (dailyFees × 365)

calculatePoolAPR(annualFees, totalLiquidity): Decimal
// Annual Percentage Return for the entire pool
// APR = (Annual Fees / Total Liquidity) × 100

calculatePoolAPY(stats): { dailyFees, annualFees, apr, apy }
// Complete pool APY calculation
```

##### User Position Calculations
```typescript
calculateUserDailyFees(userLiquidity, totalLiquidity, dailyFees): Decimal
// Calculate fees earned by a specific user position

calculateUserAPY(userLiquidity, stats): { dailyFees, annualFees, apr, apy }
// Complete APY calculation for a user position
```

##### Risk Assessment
```typescript
calculateImpermanentLoss(priceRatio): Decimal
// Calculate IL percentage for a price movement
// priceRatio: New price / Original price

calculateNetReturn(apy, priceChangePercent): { apy, il, netReturn }
// Net return after considering impermanent loss

assessILRisk(priceChangePercent): string
// Risk classification: "Minimal Risk" to "Very High Risk"
```

## Updated Configuration

### `client/src/lib/smartContractConfig.ts`

Now includes ABIs and expanded token/pool information:

#### Pool Configuration Example:
```typescript
pools: {
  "1": {
    name: "WLD/USDC",
    address: "0x610E319b3A3Ab56A0eD5562927D37c233774ba39",
    abi: UNISWAP_V3_POOL_ABI,  // NEW
    tokens: ["WLD", "USDC"],
    fee: 10000,  // 1% in basis points
    feeBasisPoints: 10000,
    token0Symbol: "WLD",
    token1Symbol: "USDC",
  }
}
```

#### Token Configuration Example:
```typescript
tokens: {
  WLD: {
    address: "0x2cFc85d8E48F8EAB294be644d9E25C3030863003",
    abi: ERC20_ABI,  // NEW
    decimals: 18,
    symbol: "WLD",
  }
}
```

#### Uniswap Contracts with ABIs:
```typescript
uniswap: {
  factory: { address: "0x7a5...", abi: UNISWAP_V3_FACTORY_ABI },
  swapRouter: { address: "0x091...", abi: SWAP_ROUTER_ABI },
  positionManager: { address: "0xec1...", abi: NONFUNGIBLE_POSITION_MANAGER_ABI },
  quoterV2: { address: "0x101...", abi: QUOTER_V2_ABI },
}
```

## Usage Examples

### Example 1: Fetch Pool Data and Calculate APY

```typescript
import { ethers } from 'ethers';
import { SMART_CONTRACT_CONFIG } from '@/lib/smartContractConfig';
import { calculatePoolAPY } from '@/lib/apyCalculations';
import Decimal from 'decimal.js';

const provider = new ethers.providers.JsonRpcProvider('YOUR_RPC_URL');
const poolConfig = SMART_CONTRACT_CONFIG.pools["1"]; // WLD/USDC pool

// Create contract instance
const poolContract = new ethers.Contract(
  poolConfig.address,
  poolConfig.abi,
  provider
);

// Fetch pool data
const liquidity = await poolContract.liquidity();
const slot0 = await poolContract.slot0();
const [sqrtPriceX96, tick] = slot0;

// Calculate APY (example with mock data)
const stats = {
  totalLiquidity: 942_860,      // $942,860
  dailyVolume: 116_870,          // $116,870
  feeTier: 10000,                // 1% = 10000 basis points
  token0Decimals: 18,
  token1Decimals: 6,
};

const apyResult = calculatePoolAPY(stats);
console.log(`Pool APY: ${apyResult.apy.toFixed(2)}%`);
```

### Example 2: Calculate User Position APY

```typescript
import { calculateUserAPY } from '@/lib/apyCalculations';

const userLiquidityAmount = 10000; // $10,000

const userAPY = calculateUserAPY(userLiquidityAmount, stats);
console.log(`Your Daily Fees: $${userAPY.dailyFees.toFixed(2)}`);
console.log(`Your Annual Fees: $${userAPY.annualFees.toFixed(2)}`);
console.log(`Your APY: ${userAPY.apy.toFixed(2)}%`);
```

### Example 3: Assess Impermanent Loss Risk

```typescript
import { calculateNetReturn, assessILRisk } from '@/lib/apyCalculations';

const priceChange = 20; // 20% price increase
const netReturn = calculateNetReturn(apyResult.apy, priceChange);

console.log(`Pool APY: ${netReturn.apy.toFixed(2)}%`);
console.log(`Impermanent Loss: ${netReturn.il.toFixed(2)}%`);
console.log(`Net Return: ${netReturn.netReturn.toFixed(2)}%`);
console.log(`Risk Level: ${assessILRisk(priceChange)}`);
```

### Example 4: Interact with Token Contract

```typescript
import { ethers } from 'ethers';
import { SMART_CONTRACT_CONFIG } from '@/lib/smartContractConfig';

const signer = provider.getSigner();
const wldToken = SMART_CONTRACT_CONFIG.tokens.WLD;

const wldContract = new ethers.Contract(
  wldToken.address,
  wldToken.abi,
  signer
);

// Check balance
const balance = await wldContract.balanceOf(userAddress);
console.log(`WLD Balance: ${ethers.utils.formatUnits(balance, wldToken.decimals)}`);

// Approve spending
const approveTx = await wldContract.approve(
  SMART_CONTRACT_CONFIG.uniswap.swapRouter.address,
  ethers.constants.MaxUint256
);
await approveTx.wait();
```

## Pool Data on World Chain

### WLD/USDC (1% Fee)
- **Address**: 0x610E319b3A3Ab56A0eD5562927D37c233774ba39
- **Current Liquidity**: ~$942,860
- **24h Volume**: ~$116,870
- **Estimated APR**: ~45.2%
- **Fee Tier**: 1% (10000 basis points)

### SUSHI/WLD (1% Fee)
- **Address**: 0xE2b3BBE86dA7463e3995488ad07D832760906E54
- **Fee Tier**: 1% (10000 basis points)

### SUSHI/USDC (1% Fee)
- **Address**: 0x7236180784E5F17a18F9B3f7c321abfD4fd4FcDE
- **Fee Tier**: 1% (10000 basis points)

## Commission Integration

All commissions are integrated with the smart contract configuration:

```typescript
commissions: {
  deposit: 100,      // 1% on deposits
  swap: 100,         // 1% on swaps
  reward: 200,       // 2% on rewards
}
```

All commissions automatically route to the owner wallet:
- **Owner Wallet**: 0xf64631733443d6d3c637fef03de7e24088daf12c

## Web3 Integration Points

### For Reading Pool Data:
```typescript
const poolData = {
  sqrtPriceX96,     // Current price in sqrtPrice format
  tick,             // Current tick
  liquidity,        // Total liquidity in pool
  token0,           // Token 0 address
  token1,           // Token 1 address
  fee,              // Fee tier
  feeGrowthGlobal0X128, // Fee growth for token 0
  feeGrowthGlobal1X128, // Fee growth for token 1
};
```

### For Executing Transactions:
1. **Swaps**: Use SwapRouter02 with SWAP_ROUTER_ABI
2. **Add Liquidity**: Use NonfungiblePositionManager with NONFUNGIBLE_POSITION_MANAGER_ABI
3. **Collect Fees**: Use NonfungiblePositionManager collect function
4. **Price Quotes**: Use QuoterV2 with QUOTER_V2_ABI

## World Chain Network Details

- **Chain ID**: 480
- **RPC URL**: https://worldchain-mainnet.g.alchemy.com/public
- **Block Explorer**: https://worldscan.org
- **Native Token**: ETH (with WETH wrapper at 0x4200000000000000000000000000000000000006)

## Dependencies

Required packages:
- `ethers`: Web3 interaction
- `decimal.js`: Precise financial calculations
- `@uniswap/v3-core`: Uniswap V3 core ABIs
- `@uniswap/v3-periphery`: Uniswap V3 periphery ABIs

## Notes

- All decimals are handled via the `decimals` field in token configuration
- APY calculations use Decimal.js for precision (no floating-point errors)
- All contract addresses are verified on World Scan
- Impermanent loss calculations assume constant product formula
- Fee earnings are proportional to share of total liquidity
