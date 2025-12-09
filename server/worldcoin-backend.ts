
/**
 * Backend Worldcoin Verification Service
 * Handles on-chain verification of Worldcoin proofs
 */

import { ethers } from 'ethers';

const SECURE_CONTRACT_ADDRESS = process.env.SECURE_CONTRACT_ADDRESS || '';
const WORLDCOIN_VERIFIER_ADDRESS = process.env.WORLDCOIN_VERIFIER || '';

// ABI simplificado del contrato
const SECURE_CONTRACT_ABI = [
  'function verifyWithWorldcoin(address user, bytes32 nullifierHash, bytes memory proof) external',
  'function isUserVerified(address user) external view returns (bool)',
];

/**
 * Verifica prueba de Worldcoin y registra en blockchain
 */
export async function verifyWorldcoinOnChain(
  walletAddress: string,
  nullifierHash: string,
  proof: string
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    // Conectar al provider (World Chain)
    const provider = new ethers.JsonRpcProvider(
      process.env.WORLD_CHAIN_RPC_URL || 'https://worldchain-sepolia.g.alchemy.com/v2/fzWxA2jJTAElrqH52aEQn'
    );

    // Wallet del operador (tiene OPERATOR_ROLE)
    const operatorWallet = new ethers.Wallet(
      process.env.OPERATOR_PRIVATE_KEY || '',
      provider
    );

    // Conectar al contrato
    const contract = new ethers.Contract(
      SECURE_CONTRACT_ADDRESS,
      SECURE_CONTRACT_ABI,
      operatorWallet
    );

    // Verificar si ya está verificado
    const isVerified = await contract.isUserVerified(walletAddress);
    if (isVerified) {
      return {
        success: false,
        error: 'User already verified',
      };
    }

    // Convertir nullifierHash a bytes32
    const nullifierBytes32 = ethers.zeroPadValue(nullifierHash, 32);

    // Convertir proof a bytes
    const proofBytes = ethers.toUtf8Bytes(proof);

    // Llamar función de verificación
    const tx = await contract.verifyWithWorldcoin(
      walletAddress,
      nullifierBytes32,
      proofBytes,
      {
        gasLimit: 500000,
      }
    );

    // Esperar confirmación
    const receipt = await tx.wait();

    return {
      success: true,
      txHash: receipt.hash,
    };
  } catch (error) {
    console.error('Worldcoin verification error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Endpoint API para verificación
 */
export async function handleWorldcoinVerification(req: any, res: any) {
  try {
    const { walletAddress, nullifierHash, proof } = req.body;

    // Validaciones
    if (!walletAddress || !nullifierHash || !proof) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      });
    }

    if (!ethers.isAddress(walletAddress)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid wallet address',
      });
    }

    // Verificar en blockchain
    const result = await verifyWorldcoinOnChain(
      walletAddress,
      nullifierHash,
      proof
    );

    if (result.success) {
      return res.json({
        success: true,
        txHash: result.txHash,
        message: 'Verification successful',
      });
    }

    return res.status(400).json({
      success: false,
      error: result.error,
    });
  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}
