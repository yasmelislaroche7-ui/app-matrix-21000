# Worldcoin Integration Guide

## Overview
WorldSwap V3 is fully integrated with Worldcoin services including World ID for authentication and World Chain for smart contract deployment.

## Installation & Setup

### 1. Worldcoin MiniKit-JS (Already Installed)
```bash
npm install @worldcoin/minikit-js@1.9.8
```

**Usage**:
```typescript
import { MiniKit } from '@worldcoin/minikit-js';

// Initialize
MiniKit.install();

// Check installation
MiniKit.isInstalled(); // boolean
```

### 2. World ID React Integration
```bash
npm install @worldcoin/world-id-react
```

**Usage**:
```typescript
import { IDKitWidget } from '@worldcoin/id-react';

<IDKitWidget
  action="verify_user"
  onSuccess={(result) => {
    // Handle successful verification
  }}
  onError={(error) => {
    // Handle error
  }}
  handleVerify={handleVerifyRequest}
/>
```

## Configuration

### Environment Variables

Add to `.env` or `.env.local`:

```env
# Worldcoin Configuration
VITE_WORLD_ID_APP_ID=your_app_id
VITE_WORLD_CHAIN_RPC=https://worldchain-sepolia.g.alchemy.com
VITE_WORLD_CHAIN_ID=31166
VITE_WORLD_ID_ACTION=verify_user
```

### World Chain Networks

#### Testnet (Sepolia)
```
Network Name: World Chain Sepolia
Chain ID: 31166
RPC URL: https://worldchain-sepolia.g.alchemy.com
Currency: ETH
Block Explorer: https://worldchain-sepolia.explorer.alchemy.com/
```

#### Mainnet
```
Network Name: World Chain
Chain ID: 480
RPC URL: https://worldchain.g.alchemy.com
Currency: ETH
Block Explorer: https://worldchain.explorer.alchemy.com/
```

## Smart Contract Deployment

### 1. Contract Compatibility Check

WorldSwap V3 contracts are compatible with World Chain:

```solidity
// Example: ERC-20 Token
pragma solidity ^0.8.0;

contract WorldToken is ERC20 {
    constructor() ERC20("WorldToken", "WLD") {
        _mint(msg.sender, 1000000 * 10 ** 18);
    }
}
```

### 2. Deployment Process

```typescript
import { ethers } from 'ethers';

// Connect to World Chain
const provider = new ethers.JsonRpcProvider(
  'https://worldchain-sepolia.g.alchemy.com'
);

const signer = new ethers.Wallet(PRIVATE_KEY, provider);

// Deploy contract
const factory = new ethers.ContractFactory(
  ABI,
  BYTECODE,
  signer
);

const contract = await factory.deploy();
await contract.waitForDeployment();

console.log(`Contract deployed to: ${await contract.getAddress()}`);
```

### 3. Verification via Block Explorer

1. Navigate to World Chain Explorer
2. Search for contract address
3. Click "Verify & Publish"
4. Upload contract code
5. Verify deployment

## World ID Authentication Flow

### Step 1: User Initiates Verification
```typescript
const [user, setUser] = useState(null);

const handleVerifyRequest = async (proof: any) => {
  try {
    const response = await fetch('/api/world-id/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(proof)
    });
    
    const data = await response.json();
    if (data.success) {
      setUser(data.user);
    }
  } catch (error) {
    console.error('Verification failed:', error);
  }
};
```

### Step 2: Backend Verification
```typescript
// server/routes.ts
app.post('/api/world-id/verify', async (req, res) => {
  try {
    const { merkle_root, nullifier_hash, proof } = req.body;
    
    // Verify proof with World ID API
    const verificationResponse = await fetch(
      'https://id.worldcoin.org/verify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merkle_root,
          nullifier_hash,
          verification_level: 'orb',
          action: process.env.VITE_WORLD_ID_ACTION,
          signal: 'your_signal'
        })
      }
    );
    
    const verification = await verificationResponse.json();
    
    if (verification.success) {
      // User verified, create session
      res.json({ success: true, user: userData });
    } else {
      res.status(401).json({ error: 'Verification failed' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Step 3: Session Management
```typescript
// Store verified user in session
req.session.worldcoinVerified = true;
req.session.nullifierHash = proof.nullifier_hash;
req.session.userId = userData.id;
```

## Testing World ID Integration

### Local Testing
1. Install World ID local simulator
2. Configure in development environment
3. Test verification flow
4. Verify proof generation

### Testnet Testing
1. Use World Chain Sepolia
2. Get testnet funds from faucet
3. Deploy test contracts
4. Test with real World ID verification

### Production Checklist
- [ ] World ID credentials configured
- [ ] World Chain mainnet RPC set up
- [ ] Contract deployed to mainnet
- [ ] Security audit completed
- [ ] Monitoring enabled
- [ ] Rate limiting configured

## API Endpoints

### World ID Verification
```
POST /api/world-id/verify
Headers: Content-Type: application/json
Body: {
  merkle_root: string,
  nullifier_hash: string,
  proof: string[],
  verification_level: 'orb' | 'device'
}
Response: { success: boolean, user?: object }
```

### Get User Info
```
GET /api/world-id/user/:id
Headers: Authorization: Bearer token
Response: { id, address, verified_at, nullifier_hash }
```

### Check Verification Status
```
GET /api/world-id/status
Headers: Authorization: Bearer token
Response: { verified: boolean, level: string, expiry: timestamp }
```

## Security Considerations

### 1. Proof Validation
- ✅ Verify merkle root matches current one
- ✅ Check nullifier hash uniqueness
- ✅ Validate proof signature
- ✅ Rate limit verification attempts

### 2. Privacy Protection
- ✅ Never log full proof data
- ✅ Hash nullifier hashes before storage
- ✅ Use secure random signals
- ✅ Implement proof expiration

### 3. Session Security
- ✅ Use secure, HTTP-only cookies
- ✅ Implement session timeout
- ✅ Bind session to IP address (optional)
- ✅ Invalidate on logout

## Troubleshooting

### Issue: "MiniKit not installed"
**Solution**: 
```typescript
import { MiniKit } from '@worldcoin/minikit-js';
MiniKit.install();
```

### Issue: "World Chain RPC connection failed"
**Solution**: 
- Verify RPC URL in environment variables
- Check network connectivity
- Use Alchemy API key if required

### Issue: "World ID verification failed"
**Solution**:
- Verify proof with World ID API
- Check merkle root is current
- Ensure signal matches action
- Review error response from World ID

## Best Practices

### 1. Error Handling
```typescript
try {
  const result = await verifyWithWorldId(proof);
} catch (error) {
  if (error.code === 'INVALID_PROOF') {
    // Handle invalid proof
  } else if (error.code === 'EXPIRED_MERKLE_ROOT') {
    // Request fresh verification
  } else {
    // Log error securely
  }
}
```

### 2. Performance
- Cache valid merkle roots
- Use proof caching with expiration
- Implement batch verification
- Monitor verification latency

### 3. Monitoring
- Log all verification attempts
- Track success/failure rates
- Monitor latency
- Alert on anomalies

## Resources

- **Worldcoin Documentation**: https://worldcoin.org
- **World ID Docs**: https://docs.worldcoin.org/world-id
- **World Chain Docs**: https://docs.worldcoin.org/world-chain
- **MiniKit Repo**: https://github.com/worldcoin/minikit-js
- **World ID React**: https://github.com/worldcoin/id-react

## License
This integration guide is part of WorldSwap V3 licensed under MIT License.
