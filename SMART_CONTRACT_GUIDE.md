# Smart Contract Integration Guide - WorldSwap V3

## Overview

Your application uses a two-layer smart contract architecture:

1. **CommissionManager.sol** - Manages all commission collection and routing
2. **WorldSwapV3Adapter.sol** - Integrates with Uniswap V3 and commission collection

All commissions are **automatically sent directly to the owner's wallet** without requiring any manual claims.

## Commission Flow

### 1. Deposit Operations (1% Commission)
```
User Deposit → App → Adapter → CommissionManager → Owner's Wallet (automatic)
                    ↓
              Remaining to Pool
```

### 2. Swap Operations (1% Commission)
```
User Swap Amount → App → Adapter → CommissionManager → Owner's Wallet (automatic)
                        ↓
                   Swap Remaining
```

### 3. Reward Claims (2% Commission)
```
Accumulated Fees → App → Adapter → CommissionManager → Owner's Wallet (automatic)
                        ↓
                   Net Fees to User
```

## Smart Contract Features

### CommissionManager.sol

**State Variables:**
- `depositCommissionRate` - 1% (100 basis points)
- `swapCommissionRate` - 1% (100 basis points)
- `rewardCommissionRate` - 2% (200 basis points)
- `commissionWallet` - Owner's address (receives all commissions)
- Pool addresses for all 3 pools

**Key Functions:**

1. **collectDepositCommission()**
   ```solidity
   function collectDepositCommission(
       address token,
       uint256 amount,
       address poolAddress
   ) external nonReentrant returns (uint256 commissionAmount)
   ```
   - Collects 1% commission on deposits
   - Sends directly to `commissionWallet`
   - Returns commission amount

2. **collectSwapCommission()**
   ```solidity
   function collectSwapCommission(
       address token,
       uint256 amount,
       address poolAddress
   ) external nonReentrant returns (uint256 commissionAmount)
   ```
   - Collects 1% commission on swaps
   - Sends directly to `commissionWallet`
   - Returns commission amount

3. **collectRewardCommission()**
   ```solidity
   function collectRewardCommission(
       address token,
       uint256 amount,
       address poolAddress
   ) external nonReentrant returns (uint256 commissionAmount)
   ```
   - Collects 2% commission on reward claims
   - Sends directly to `commissionWallet`
   - Returns commission amount

4. **updateCommissionRates()** (Owner only)
   ```solidity
   function updateCommissionRates(
       uint256 _depositRate,
       uint256 _swapRate,
       uint256 _rewardRate
   ) external onlyOwner
   ```
   - Allows owner to adjust rates if needed
   - Rates in basis points (100 = 1%)

5. **updateCommissionWallet()** (Owner only)
   ```solidity
   function updateCommissionWallet(address _newWallet) external onlyOwner
   ```
   - Change where commissions are sent

6. **recoverStuckTokens()** (Owner only)
   ```solidity
   function recoverStuckTokens(address token, uint256 amount) external onlyOwner
   ```
   - Emergency function to recover tokens if something goes wrong

### WorldSwapV3Adapter.sol

Bridges your app with Uniswap V3 and the commission system:

1. **swapWithCommission()** - Executes swaps with 1% commission deduction
2. **addLiquidityWithCommission()** - Adds liquidity with 1% commission on both tokens
3. **claimFeesWithCommission()** - Claims fees with 2% commission deduction

## Security Features

### 1. Reentrancy Protection
```solidity
function collectDepositCommission(...) external nonReentrant { ... }
```
- All commission functions use `nonReentrant` to prevent reentrancy attacks

### 2. UUPS Proxy Pattern
- Contract is upgradeable via proxy
- Owner can deploy new implementation if bugs are found
- No data loss on upgrade

### 3. Access Control
- Only owner can modify rates
- Only owner can update pool addresses
- Only owner can update commission wallet
- Only owner can recover stuck tokens

### 4. Pool Validation
```solidity
function isValidPool(address poolAddress) public view returns (bool)
```
- All commission functions verify the pool address is valid
- Prevents commissions on unauthorized pools

### 5. Underflow/Overflow Protection
- Uses Solidity ^0.8.20 (built-in overflow protection)
- All arithmetic is checked

## Deployment Steps

### 1. Deploy CommissionManager via UUPS Proxy

```bash
# 1. Deploy implementation
npx hardhat run scripts/deployCommissionManager.js --network worldchain

# 2. Deploy UUPS Proxy pointing to implementation
npx hardhat run scripts/deployProxy.js --network worldchain
```

### 2. Deploy WorldSwapV3Adapter

```bash
npx hardhat run scripts/deployAdapter.js --network worldchain
```

### 3. Initialize CommissionManager

```javascript
const commissionManager = await CommissionManager.attach(proxyAddress);
await commissionManager.initialize(
    WLD_ADDRESS,           // WLD token
    USDC_ADDRESS,          // USDC token
    SUSHI_ADDRESS,         // SUSHI token
    OWNER_WALLET,          // Commission recipient (your wallet)
    WLD_USDC_POOL,         // Pool 1 address
    SUSHI_WLD_POOL,        // Pool 2 address
    SUSHI_USDC_POOL        // Pool 3 address
);
```

## App Integration Example

Your React app would call the contracts like this:

```typescript
// Example: Swap with automatic commission
async function swapTokens(
    tokenIn: string,
    tokenOut: string,
    amount: string,
    poolId: string
) {
    const adapter = new ethers.Contract(
        ADAPTER_ADDRESS,
        ADAPTER_ABI,
        signer
    );
    
    // Approve adapter to spend tokens
    const tokenContract = new ethers.Contract(tokenIn, ERC20_ABI, signer);
    await tokenContract.approve(ADAPTER_ADDRESS, ethers.parseEther(amount));
    
    // Execute swap (1% commission automatically deducted)
    const tx = await adapter.swapWithCommission(
        tokenIn,
        tokenOut,
        ethers.parseEther(amount),
        ethers.parseEther(minOutAmount),
        POOL_ADDRESSES[poolId]
    );
    
    await tx.wait();
}
```

## Error Handling & Recovery

### If Commission Collection Fails

1. The transaction reverts (no partial state)
2. Check if `commissionWallet` is valid:
   ```solidity
   address wallet = await commissionManager.commissionWallet();
   ```

3. Update commission wallet if needed:
   ```solidity
   await commissionManager.updateCommissionWallet(newAddress);
   ```

### If Pool Address is Wrong

1. Update pool addresses:
   ```solidity
   await commissionManager.updatePoolAddresses(pool1, pool2, pool3);
   ```

2. Or remove invalid pool temporarily by setting to address(0)

### If Tokens Get Stuck

1. Use emergency recovery function:
   ```solidity
   await commissionManager.recoverStuckTokens(tokenAddress, amount);
   ```

2. Funds go directly to commission wallet

## Modifying Rates

Rates are stored in basis points (100 = 1%, 200 = 2%):

```solidity
// Change to 0.5% deposit commission
await commissionManager.updateCommissionRates(
    50,    // 0.5% deposit
    100,   // 1% swap (unchanged)
    200    // 2% reward (unchanged)
);
```

## Upgrade Process (if bugs found)

1. Deploy new CommissionManager implementation
2. Call proxy to upgrade:
   ```solidity
   await proxy.upgradeTo(newImplementationAddress);
   ```
3. All state (commissions, rates, addresses) is preserved
4. No need to reconfigure anything

## Event Monitoring

Monitor these events to track commissions in real-time:

```typescript
const filter = commissionManager.filters.CommissionCollected(
    null, // any token
    null, // any amount
    'DEPOSIT' // filter by type if needed
);

provider.on(filter, (event) => {
    console.log(`Commission collected: ${event.args.amount} of ${event.args.token}`);
});
```

## Three Pools Configuration

The system automatically works with all three pools:

1. **WLD/USDC** (Pool 1)
   - `wldUsdcPool` address
   - Commission on WLD and USDC

2. **SUSHI/WLD** (Pool 2)
   - `sushiWldPool` address
   - Commission on SUSHI and WLD

3. **SUSHI/USDC** (Pool 3)
   - `sushiUsdcPool` address
   - Commission on SUSHI and USDC

Each operation automatically tracks which pool the commission came from.

## Commissioning Tracking

Get total commissions collected:

```solidity
uint256 wldCommissions = await commissionManager.getTotalCommissions(WLD_ADDRESS);
uint256 usdcCommissions = await commissionManager.getTotalCommissions(USDC_ADDRESS);
uint256 sushiCommissions = await commissionManager.getTotalCommissions(SUSHI_ADDRESS);
```

View full commission history:

```solidity
uint256 length = await commissionManager.getCommissionHistoryLength();
for (let i = 0; i < length; i++) {
    const record = await commissionManager.getCommissionRecord(i);
    console.log(record);
    // {
    //   token: 0x...,
    //   amount: 1000000000000000000,
    //   commissionType: "SWAP",
    //   timestamp: 1700000000,
    //   poolAddress: 0x...
    // }
}
```

## Important Notes

⚠️ **Commission Wallet**
- Set this to an address you control
- All commissions go here automatically
- No manual claiming needed

✅ **No Manual Claims**
- Commissions are sent immediately on each operation
- You don't need to interact with the smart contract to get paid
- Perfect for automated revenue

🔒 **Security First**
- Test on testnet first
- Use audited Uniswap V3 libraries
- Keep private keys safe

📝 **State Preservation**
- Commission data is stored on-chain
- History is immutable and auditable
- Full transparency for users
