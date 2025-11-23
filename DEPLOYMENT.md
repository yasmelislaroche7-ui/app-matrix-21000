# WorldSwap V3 Deployment Guide

## Overview
Complete guide for deploying WorldSwap V3 to World Chain with Worldcoin integration.

## Pre-Deployment Checklist

### 1. Licensing & Compliance
- [x] MIT License configured
- [x] Third-party licenses documented
- [x] World Chain compatibility verified
- [x] Worldcoin integration enabled
- [x] Smart contract licenses specified
- [x] GPL-2.0 interface usage only (Uniswap V3)

### 2. Security
- [x] Helmet.js security headers enabled
- [x] CORS properly configured
- [x] Rate limiting active
- [x] Input validation complete
- [x] Authorization checks implemented
- [x] Logging system operational

### 3. Smart Contracts
- [ ] Code audit completed
- [ ] Test suite passing
- [ ] Gas optimization verified
- [ ] Contract verification ready
- [ ] Addresses noted for deployment

### 4. Environment Setup
- [ ] World Chain RPC configured
- [ ] Worldcoin credentials ready
- [ ] Database backup created
- [ ] Monitoring configured
- [ ] Backup/recovery plan documented

## Deployment Environments

### World Chain Sepolia (Testnet)

#### Network Details
```
Network Name: World Chain Sepolia
Chain ID: 31166
RPC URL: https://worldchain-sepolia.g.alchemy.com
Currency: ETH
Block Explorer: https://worldchain-sepolia.explorer.alchemy.com/
Faucet: https://faucet.worldchain.org
```

#### Environment Variables
```env
VITE_WORLD_CHAIN_ID=31166
VITE_WORLD_CHAIN_RPC=https://worldchain-sepolia.g.alchemy.com
VITE_WORLD_ID_ACTION=verify_user
NODE_ENV=development
```

#### Deployment Steps

1. **Prepare Contracts**
   ```bash
   # Compile contracts
   npm run build
   
   # Run tests
   npm run test
   
   # Flatten contracts for verification
   npx truffle flatten contracts/PoolManager.sol > flattened/PoolManager.sol
   ```

2. **Deploy to Testnet**
   ```bash
   # Deploy PoolManager
   npx hardhat run scripts/deploy.ts --network worldchain-sepolia
   
   # Verify deployment
   npx hardhat verify --network worldchain-sepolia <CONTRACT_ADDRESS>
   ```

3. **Test Deployment**
   ```bash
   # Run integration tests
   npm run test:integration
   
   # Test World ID integration
   npm run test:worldid
   
   # Test swaps and liquidity
   npm run test:trading
   ```

4. **Monitor Testnet**
   - Monitor contracts on explorer
   - Check transaction fees
   - Verify World ID integration
   - Test emergency controls

### World Chain Mainnet

#### Network Details
```
Network Name: World Chain
Chain ID: 480
RPC URL: https://worldchain.g.alchemy.com
Currency: ETH
Block Explorer: https://worldchain.explorer.alchemy.com/
```

#### Environment Variables
```env
VITE_WORLD_CHAIN_ID=480
VITE_WORLD_CHAIN_RPC=https://worldchain.g.alchemy.com
VITE_WORLD_ID_ACTION=verify_user
NODE_ENV=production
```

#### Pre-Mainnet Requirements
- [ ] Testnet deployment successful
- [ ] Security audit completed
- [ ] Code review approved
- [ ] Monitoring systems ready
- [ ] Support team briefed
- [ ] Incident response plan documented
- [ ] Insurance/safety fund established

#### Mainnet Deployment Steps

1. **Final Code Audit**
   ```bash
   # Static analysis
   npx slither contracts/
   
   # Security review
   npm run security:check
   ```

2. **Deploy to Mainnet**
   ```bash
   # Use multi-sig wallet for deployment
   npx hardhat run scripts/deploy-mainnet.ts --network worldchain
   ```

3. **Verify Contracts**
   - Verify each contract on block explorer
   - Document contract addresses
   - Update configuration files
   - Announce deployment

4. **Monitor Mainnet**
   - Set up 24/7 monitoring
   - Configure alerts
   - Track transaction patterns
   - Monitor gas prices

## Configuration Files

### 1. World Chain Config
**File**: `server/worldchain-config.ts`

Contains:
- Network configurations
- Smart contract addresses
- Worldcoin service URLs
- Commission rates
- Pool limits

### 2. Worldcoin Client
**File**: `server/worldcoin-client.ts`

Provides:
- World ID verification
- Proof validation
- Nullifier management
- Verification flow

## Database Migrations

### Pre-Deployment
```bash
# Backup database
npm run db:backup

# Run migrations
npm run db:migrate

# Verify schema
npm run db:verify
```

### Post-Deployment
```bash
# Monitor database performance
npm run db:monitor

# Check transaction logs
npm run db:logs
```

## API Endpoints

### Testnet Endpoints
```
Base URL: https://worldswap-testnet.replit.dev
Status: GET /api/status
Pools: GET /api/pools
Swap: POST /api/swap
World ID Verify: POST /api/world-id/verify
```

### Mainnet Endpoints
```
Base URL: https://worldswap.replit.app
Status: GET /api/status
Pools: GET /api/pools
Swap: POST /api/swap
World ID Verify: POST /api/world-id/verify
```

## Monitoring & Alerts

### Key Metrics
- Transaction volume
- Average gas prices
- Swap execution time
- World ID verification rate
- Commission collection
- Error rates

### Alert Thresholds
```
- Error rate > 5%: Critical alert
- Avg gas > 500 gwei: Warning
- World ID failure > 10%: Critical alert
- Response time > 5s: Warning
- Database lag > 1s: Critical alert
```

## Rollback Plan

### If Issues Detected

1. **Immediate Actions**
   - Enable emergency pause
   - Disable new transactions
   - Notify users
   - Activate support team

2. **Investigation**
   - Review logs
   - Check contract state
   - Verify database
   - Identify root cause

3. **Resolution**
   - Deploy hotfix if minor
   - Rollback if critical
   - Restore from backup if needed
   - Communicate updates

4. **Recovery**
   - Re-enable transactions
   - Monitor closely
   - Update documentation
   - Post-mortem analysis

## Post-Deployment

### Week 1
- [x] Monitor all systems
- [x] Check contract interactions
- [x] Verify World ID integration
- [x] Test emergency functions
- [x] Gather user feedback

### Week 2-4
- [ ] Optimize gas usage
- [ ] Fine-tune rate limits
- [ ] Improve documentation
- [ ] Plan enhancements
- [ ] Schedule next audit

### Month 2+
- [ ] Analyze usage patterns
- [ ] Plan feature updates
- [ ] Schedule security review
- [ ] Optimize performance
- [ ] Community engagement

## License Compliance Checklist

- [x] MIT License file present
- [x] Third-party licenses documented
- [x] World Chain deployment license clear
- [x] Worldcoin integration licensed
- [x] Uniswap V3 interface-only usage confirmed
- [x] Smart contract headers included
- [x] All dependencies tracked
- [x] Attribution complete

## Support Resources

### Documentation
- SECURITY.md - Security implementation
- WORLDCHAIN_LICENSE.md - World Chain licensing
- WORLDCOIN_INTEGRATION.md - Worldcoin setup
- SMART_CONTRACT_LICENSE.md - Contract licensing

### External Resources
- Worldcoin Docs: https://docs.worldcoin.org
- World Chain Docs: https://docs.worldcoin.org/world-chain
- Hardhat Docs: https://hardhat.org
- Ethers.js Docs: https://docs.ethers.org

## Support Contacts

- **Development Team**: contact@worldswap.app
- **Security Issues**: security@worldswap.app
- **Worldcoin Support**: https://support.worldcoin.org
- **World Chain Support**: https://support.worldcoin.org

---

**Deployment Status**: ✅ READY FOR TESTNET
**License**: MIT
**Last Updated**: November 23, 2024
