
/**
 * Worldcoin MiniKit & SDK Integration
 * Provides secure identity verification for 100M+ users
 */

import { MiniKit } from '@worldcoin/minikit-js';

// Configuración de Worldcoin
export const WORLDCOIN_CONFIG = {
  appId: process.env.VITE_WORLDCOIN_APP_ID || 'app_staging_xxxxx',
  action: 'verify-identity',
  signal: '', // Se establece dinámicamente
};

/**
 * Inicializa MiniKit de Worldcoin
 */
export function initializeWorldcoinMiniKit() {
  if (typeof window === 'undefined') return;

  try {
    MiniKit.install(WORLDCOIN_CONFIG.appId);
    console.log('✅ Worldcoin MiniKit initialized');
  } catch (error) {
    console.error('❌ Failed to initialize Worldcoin MiniKit:', error);
  }
}

/**
 * Verifica identidad con Worldcoin
 */
export async function verifyWithWorldcoin(
  walletAddress: string
): Promise<{
  success: boolean;
  nullifierHash?: string;
  merkleRoot?: string;
  proof?: string;
  error?: string;
}> {
  try {
    // Establecer signal (dirección del wallet)
    const signal = walletAddress.toLowerCase();

    const response = await MiniKit.commandsAsync.verify({
      action: WORLDCOIN_CONFIG.action,
      signal,
    });

    if (response.finalPayload) {
      const { merkle_root, nullifier_hash, proof } = response.finalPayload;

      return {
        success: true,
        nullifierHash: nullifier_hash,
        merkleRoot: merkle_root,
        proof: proof,
      };
    }

    return {
      success: false,
      error: 'Verification cancelled or failed',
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
 * Verifica prueba en el backend
 */
export async function verifyProofOnChain(
  walletAddress: string,
  nullifierHash: string,
  proof: string
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    const response = await fetch('/api/worldcoin/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        walletAddress,
        nullifierHash,
        proof,
      }),
    });

    const data = await response.json();

    if (data.success) {
      return {
        success: true,
        txHash: data.txHash,
      };
    }

    return {
      success: false,
      error: data.error || 'Verification failed',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

/**
 * Hook de React para verificación Worldcoin
 */
export function useWorldcoinVerification() {
  const [isVerifying, setIsVerifying] = React.useState(false);
  const [verificationStatus, setVerificationStatus] = React.useState<{
    verified: boolean;
    error?: string;
  }>({ verified: false });

  const verify = async (walletAddress: string) => {
    setIsVerifying(true);
    setVerificationStatus({ verified: false });

    try {
      // Paso 1: Verificar con MiniKit
      const worldcoinResult = await verifyWithWorldcoin(walletAddress);

      if (!worldcoinResult.success) {
        throw new Error(worldcoinResult.error);
      }

      // Paso 2: Verificar en blockchain
      const onChainResult = await verifyProofOnChain(
        walletAddress,
        worldcoinResult.nullifierHash!,
        worldcoinResult.proof!
      );

      if (!onChainResult.success) {
        throw new Error(onChainResult.error);
      }

      setVerificationStatus({ verified: true });
      return { success: true, txHash: onChainResult.txHash };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Verification failed';
      setVerificationStatus({ verified: false, error: errorMessage });
      return { success: false, error: errorMessage };
    } finally {
      setIsVerifying(false);
    }
  };

  return {
    verify,
    isVerifying,
    verificationStatus,
  };
}

// Importar React para el hook
import React from 'react';
