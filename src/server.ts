
import express from 'express';
import cors from 'cors';
import { ethers } from 'ethers';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Worldchain RPC configuration
const WORLDCHAIN_RPC_URL = process.env.WORLDCHAIN_RPC_URL || 'https://worldchain-sepolia.g.alchemy.com/v2/fzWxA2jJTAElrqH52aEQn';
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

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Connected to Worldchain`);
  if (wallet) {
    console.log(`💼 Wallet configured`);
  }
});
