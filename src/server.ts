import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// In-memory database (simple demo)
interface UserData {
  balance: number;
  staked: number;
  rewards: number;
  lastUpdate: number;
}

const users: Map<string, UserData> = new Map();
const APR = 12.5; // 12.5% APR
let totalStaked = 0;

// Helper function to calculate rewards
function calculateRewards(userData: UserData): number {
  const now = Date.now();
  const timeElapsed = (now - userData.lastUpdate) / 1000; // seconds
  const rewardsPerSecond = (userData.staked * APR) / (100 * 365 * 24 * 60 * 60);
  return userData.rewards + (rewardsPerSecond * timeElapsed);
}

// Get user data
app.get('/api/user-data', (req, res) => {
  const { address } = req.query;

  if (!address) {
    return res.status(400).json({ error: 'Address required' });
  }

  let userData = users.get(address as string);

  if (!userData) {
    // New user - give them 1000 tokens to start
    userData = {
      balance: 1000,
      staked: 0,
      rewards: 0,
      lastUpdate: Date.now()
    };
    users.set(address as string, userData);
  } else {
    // Update rewards
    userData.rewards = calculateRewards(userData);
    userData.lastUpdate = Date.now();
  }

  res.json({
    balance: userData.balance.toFixed(4),
    staked: userData.staked.toFixed(4),
    rewards: userData.rewards.toFixed(4)
  });
});

// Get pool data
app.get('/api/pool-data', (req, res) => {
  res.json({
    apr: APR,
    tvl: Math.floor(totalStaked * 2.45) // Assuming token price of $2.45
  });
});

// Stake tokens
app.post('/api/stake', (req, res) => {
  const { address, amount } = req.body;

  if (!address || !amount) {
    return res.status(400).json({ success: false, error: 'Missing parameters' });
  }

  const stakeAmount = parseFloat(amount);

  if (stakeAmount <= 0) {
    return res.status(400).json({ success: false, error: 'Invalid amount' });
  }

  let userData = users.get(address);

  if (!userData) {
    userData = {
      balance: 1000,
      staked: 0,
      rewards: 0,
      lastUpdate: Date.now()
    };
    users.set(address, userData);
  }

  if (userData.balance < stakeAmount) {
    return res.status(400).json({ success: false, error: 'Insufficient balance' });
  }

  // Update rewards before staking
  userData.rewards = calculateRewards(userData);

  // Execute stake
  userData.balance -= stakeAmount;
  userData.staked += stakeAmount;
  userData.lastUpdate = Date.now();

  totalStaked += stakeAmount;

  res.json({
    success: true,
    staked: stakeAmount.toFixed(4)
  });
});

// Unstake tokens
app.post('/api/unstake', (req, res) => {
  const { address, amount } = req.body;

  if (!address || !amount) {
    return res.status(400).json({ success: false, error: 'Missing parameters' });
  }

  const unstakeAmount = parseFloat(amount);

  if (unstakeAmount <= 0) {
    return res.status(400).json({ success: false, error: 'Invalid amount' });
  }

  const userData = users.get(address);

  if (!userData) {
    return res.status(400).json({ success: false, error: 'User not found' });
  }

  if (userData.staked < unstakeAmount) {
    return res.status(400).json({ success: false, error: 'Insufficient staked amount' });
  }

  // Update rewards before unstaking
  userData.rewards = calculateRewards(userData);

  // Execute unstake
  userData.staked -= unstakeAmount;
  userData.balance += unstakeAmount;
  userData.lastUpdate = Date.now();

  totalStaked -= unstakeAmount;

  res.json({
    success: true,
    unstaked: unstakeAmount.toFixed(4)
  });
});

// Claim rewards
app.post('/api/claim', (req, res) => {
  const { address } = req.body;

  if (!address) {
    return res.status(400).json({ success: false, error: 'Missing address' });
  }

  const userData = users.get(address);

  if (!userData) {
    return res.status(400).json({ success: false, error: 'User not found' });
  }

  // Calculate and claim rewards
  const claimableRewards = calculateRewards(userData);

  if (claimableRewards <= 0) {
    return res.status(400).json({ success: false, error: 'No rewards to claim' });
  }

  userData.balance += claimableRewards;
  userData.rewards = 0;
  userData.lastUpdate = Date.now();

  res.json({
    success: true,
    amount: claimableRewards.toFixed(4)
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'online', timestamp: new Date().toISOString() });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Matrix Staking Protocol running on port ${PORT}`);
  console.log(`💚 APR: ${APR}%`);
  console.log(`🔐 Ready to accept connections`);
});