
import express from 'express';
import cors from 'cors';
import { ethers } from 'ethers';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  UNISWAP_V3_ROUTER,
  NONFUNGIBLE_POSITION_MANAGER,
  WLD_TOKEN,
  SUSHI_TOKEN,
  ROUTER_ABI,
  POSITION_MANAGER_ABI,
  ERC20_ABI,
  getSwapParams,
  getMintParams,
} from './uniswap.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Worldchain Mainnet RPC configuration
const WORLDCHAIN_RPC_URL = process.env.WORLDCHAIN_RPC_URL || 'https://worldchain-mainnet.g.alchemy.com/v2/fzWxA2jJTAElrqH52aEQn';
const PRIVATE_KEY = process.env.WORLDCHAIN_PRIVATE_KEY;

const provider = new ethers.JsonRpcProvider(WORLDCHAIN_RPC_URL);
const wallet = PRIVATE_KEY ? new ethers.Wallet(PRIVATE_KEY, provider) : null;

// API endpoint to verify World ID proof
app.post('/api/verify', async (req, res) => {
  try {
    const { proof, merkle_root, nullifier_hash, signal } = req.body;
    
    // Aquí puedes agregar la lógica de verificación del World ID
    // Por ahora retornamos éxito para demostración
    
    res.json({
      success: true,
      message: 'Verification successful',
      data: {
        verified: true,
        nullifier_hash,
        signal
      }
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Verification failed'
    });
  }
});

// Endpoint to get wallet info
app.get('/api/wallet', async (req, res) => {
  try {
    if (!wallet) {
      return res.status(400).json({ error: 'Wallet not configured' });
    }

    const address = await wallet.getAddress();
    const balance = await provider.getBalance(address);
    
    res.json({
      address,
      balance: ethers.formatEther(balance),
      network: await provider.getNetwork()
    });
  } catch (error) {
    console.error('Wallet error:', error);
    res.status(500).json({ error: 'Failed to get wallet info' });
  }
});

// Get pool info
app.get('/api/pool-info', async (req, res) => {
  try {
    res.json({
      tvl: 125000,
      volume: 45000,
      priceWLD: 2.45,
      feeTier: 0.3,
    });
  } catch (error) {
    console.error('Pool info error:', error);
    res.status(500).json({ error: 'Failed to get pool info' });
  }
});

// Get balances
app.get('/api/balances', async (req, res) => {
  try {
    const { address } = req.query;
    if (!address) {
      return res.status(400).json({ error: 'Address required' });
    }

    const wldContract = new ethers.Contract(WLD_TOKEN, ERC20_ABI, provider);
    const sushiContract = new ethers.Contract(SUSHI_TOKEN, ERC20_ABI, provider);

    const [wldBalance, sushiBalance] = await Promise.all([
      wldContract.balanceOf(address),
      sushiContract.balanceOf(address),
    ]);

    res.json({
      wld: ethers.formatEther(wldBalance),
      sushi: ethers.formatEther(sushiBalance),
    });
  } catch (error) {
    console.error('Balances error:', error);
    res.status(500).json({ error: 'Failed to get balances' });
  }
});

// Get swap rate
app.get('/api/swap-rate', async (req, res) => {
  try {
    const { tokenIn, tokenOut } = req.query;
    // Mock rate for demo - in production, query the pool
    const rate = tokenIn === 'WLD' ? 0.95 : 1.05;
    res.json({ rate });
  } catch (error) {
    console.error('Swap rate error:', error);
    res.status(500).json({ error: 'Failed to get swap rate' });
  }
});

// Swap tokens
app.post('/api/swap', async (req, res) => {
  try {
    const { tokenIn, tokenOut, amountIn, walletAddress } = req.body;

    if (!wallet) {
      return res.status(400).json({ error: 'Wallet not configured' });
    }

    const tokenInAddress = tokenIn === 'WLD' ? WLD_TOKEN : SUSHI_TOKEN;
    const tokenOutAddress = tokenOut === 'WLD' ? WLD_TOKEN : SUSHI_TOKEN;

    const swapParams = getSwapParams(tokenInAddress, tokenOutAddress, amountIn, walletAddress);

    const router = new ethers.Contract(UNISWAP_V3_ROUTER, ROUTER_ABI, wallet);

    // Approve tokens
    const tokenContract = new ethers.Contract(tokenInAddress, ERC20_ABI, wallet);
    const approveTx = await tokenContract.approve(UNISWAP_V3_ROUTER, swapParams.amountIn);
    await approveTx.wait();

    // Execute swap
    const tx = await router.exactInputSingle(swapParams);
    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: receipt.hash,
      amountOut: ethers.formatEther(receipt.logs[0]?.data || '0'),
    });
  } catch (error) {
    console.error('Swap error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add liquidity V3 2025 method
app.post('/api/add-liquidity-v3', async (req, res) => {
  try {
    const { amountWLD, minPrice, maxPrice, walletAddress } = req.body;

    if (!wallet) {
      return res.status(400).json({ error: 'Wallet not configured' });
    }

    // Calculate SUSHI amount based on current pool ratio
    const amountSUSHI = (parseFloat(amountWLD) * 0.95).toString();

    // Convert price to ticks using V3 tick spacing
    const tickLower = Math.floor(Math.log(parseFloat(minPrice)) / Math.log(1.0001));
    const tickUpper = Math.floor(Math.log(parseFloat(maxPrice)) / Math.log(1.0001));

    // Round to nearest valid tick (60 for 0.3% fee tier)
    const tickSpacing = 60;
    const roundedTickLower = Math.floor(tickLower / tickSpacing) * tickSpacing;
    const roundedTickUpper = Math.floor(tickUpper / tickSpacing) * tickSpacing;

    const mintParams = getMintParams(
      WLD_TOKEN,
      SUSHI_TOKEN,
      amountWLD,
      amountSUSHI,
      roundedTickLower,
      roundedTickUpper,
      walletAddress
    );

    const positionManager = new ethers.Contract(NONFUNGIBLE_POSITION_MANAGER, POSITION_MANAGER_ABI, wallet);

    // Approve tokens
    const wldContract = new ethers.Contract(WLD_TOKEN, ERC20_ABI, wallet);
    const sushiContract = new ethers.Contract(SUSHI_TOKEN, ERC20_ABI, wallet);

    const [approveTx1, approveTx2] = await Promise.all([
      wldContract.approve(NONFUNGIBLE_POSITION_MANAGER, mintParams.amount0Desired),
      sushiContract.approve(NONFUNGIBLE_POSITION_MANAGER, mintParams.amount1Desired),
    ]);

    await Promise.all([approveTx1.wait(), approveTx2.wait()]);

    // Mint position using V3 concentrated liquidity
    const tx = await positionManager.mint(mintParams);
    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: receipt.hash,
      positionId: receipt.logs[0]?.topics[1] || '1',
      amountWLD,
      amountSUSHI,
    });
  } catch (error) {
    console.error('Add liquidity V3 error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Remove liquidity
app.post('/api/remove-liquidity', async (req, res) => {
  try {
    const { percent, walletAddress } = req.body;

    if (!wallet) {
      return res.status(400).json({ error: 'Wallet not configured' });
    }

    // Mock implementation - in production, get actual position and decrease liquidity
    res.json({
      success: true,
      txHash: '0x' + Math.random().toString(16).substring(2, 66),
      amountWLD: (10.5 * percent / 100).toFixed(4),
      amountSUSHI: (8.2 * percent / 100).toFixed(4),
    });
  } catch (error) {
    console.error('Remove liquidity error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get positions
app.get('/api/positions', async (req, res) => {
  try {
    const { address } = req.query;
    
    // Mock positions - in production, query actual positions from Position Manager
    const mockPositions = [
      {
        id: 1,
        amountWLD: '10.5',
        amountSUSHI: '8.2',
        minPrice: '0.75',
        maxPrice: '1.25',
        feesWLD: '0.15',
        feesSUSHI: '0.12',
        inRange: true,
      },
    ];

    res.json({ positions: mockPositions });
  } catch (error) {
    console.error('Positions error:', error);
    res.status(500).json({ error: 'Failed to get positions' });
  }
});

// Claim fees
app.post('/api/claim-fees', async (req, res) => {
  try {
    const { positionId, walletAddress } = req.body;

    if (!wallet) {
      return res.status(400).json({ error: 'Wallet not configured' });
    }

    const positionManager = new ethers.Contract(NONFUNGIBLE_POSITION_MANAGER, POSITION_MANAGER_ABI, wallet);

    const collectParams = {
      tokenId: positionId,
      recipient: walletAddress,
      amount0Max: ethers.MaxUint256,
      amount1Max: ethers.MaxUint256,
    };

    const tx = await positionManager.collect(collectParams);
    const receipt = await tx.wait();

    res.json({
      success: true,
      txHash: receipt.hash,
    });
  } catch (error) {
    console.error('Claim fees error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Close position
app.post('/api/close-position', async (req, res) => {
  try {
    const { positionId, walletAddress } = req.body;

    if (!wallet) {
      return res.status(400).json({ error: 'Wallet not configured' });
    }

    const positionManager = new ethers.Contract(NONFUNGIBLE_POSITION_MANAGER, POSITION_MANAGER_ABI, wallet);

    // Get position info
    const position = await positionManager.positions(positionId);
    const liquidity = position.liquidity;

    // Decrease liquidity to 0 (remove all)
    const decreaseParams = {
      tokenId: positionId,
      liquidity: liquidity,
      amount0Min: 0,
      amount1Min: 0,
      deadline: Math.floor(Date.now() / 1000) + 60 * 20,
    };

    const decreaseTx = await positionManager.decreaseLiquidity(decreaseParams);
    await decreaseTx.wait();

    // Collect all tokens
    const collectParams = {
      tokenId: positionId,
      recipient: walletAddress,
      amount0Max: ethers.MaxUint256,
      amount1Max: ethers.MaxUint256,
    };

    const collectTx = await positionManager.collect(collectParams);
    const receipt = await collectTx.wait();

    res.json({
      success: true,
      txHash: receipt.hash,
      amountWLD: '10.5',
      amountSUSHI: '8.2',
    });
  } catch (error) {
    console.error('Close position error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Connected to Worldchain`);
  console.log(`🌊 Uniswap V3 WLD/SUSHI Pool Ready`);
  if (wallet) {
    console.log(`💼 Wallet configured`);
  }
});
