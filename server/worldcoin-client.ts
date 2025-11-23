/**
 * Worldcoin Client
 * Licensed under MIT License
 * 
 * Handles interaction with Worldcoin services:
 * - World ID verification
 * - Identity proof validation
 * - Merkle root verification
 */

import { WORLDCOIN_SERVICES, WORLD_ID_LEVELS } from "./worldchain-config";

export interface WorldIdProof {
  merkle_root: string;
  nullifier_hash: string;
  proof: string[];
  verification_level: (typeof WORLD_ID_LEVELS)[keyof typeof WORLD_ID_LEVELS];
}

export interface WorldIdVerificationRequest {
  merkle_root: string;
  nullifier_hash: string;
  verification_level: string;
  action: string;
  signal: string;
}

export interface WorldIdVerificationResponse {
  success: boolean;
  use_count?: number;
  nullifier_hash?: string;
  error?: string;
}

export interface VerificationResult {
  verified: boolean;
  nullifierHash: string;
  verificationLevel: string;
  timestamp: number;
  error?: string;
}

/**
 * Verify World ID proof with Worldcoin service
 */
export async function verifyWorldIdProof(
  proof: WorldIdProof,
  action: string,
  signal: string = "0x0"
): Promise<VerificationResult> {
  try {
    const verificationRequest: WorldIdVerificationRequest = {
      merkle_root: proof.merkle_root,
      nullifier_hash: proof.nullifier_hash,
      verification_level: proof.verification_level,
      action,
      signal,
    };

    const response = await fetch(WORLDCOIN_SERVICES.worldIdVerify, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(verificationRequest),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("World ID verification failed:", error);
      return {
        verified: false,
        nullifierHash: proof.nullifier_hash,
        verificationLevel: proof.verification_level,
        timestamp: Date.now(),
        error: error.message || "Verification failed",
      };
    }

    const result = (await response.json()) as WorldIdVerificationResponse;

    return {
      verified: result.success,
      nullifierHash: result.nullifier_hash || proof.nullifier_hash,
      verificationLevel: proof.verification_level,
      timestamp: Date.now(),
      error: result.error,
    };
  } catch (error) {
    console.error("Error verifying World ID proof:", error);
    return {
      verified: false,
      nullifierHash: proof.nullifier_hash,
      verificationLevel: proof.verification_level,
      timestamp: Date.now(),
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Validate World ID proof format
 */
export function validateProofFormat(proof: unknown): proof is WorldIdProof {
  if (!proof || typeof proof !== "object") return false;

  const p = proof as Record<string, unknown>;

  return (
    typeof p.merkle_root === "string" &&
    typeof p.nullifier_hash === "string" &&
    Array.isArray(p.proof) &&
    p.proof.every((item) => typeof item === "string") &&
    (p.verification_level === "orb" || p.verification_level === "device")
  );
}

/**
 * Hash nullifier for storage (prevent storing raw nullifier)
 */
export function hashNullifier(nullifier: string): string {
  // Use crypto for hashing
  const crypto = require("crypto");
  return crypto
    .createHash("sha256")
    .update(nullifier)
    .digest("hex");
}

/**
 * Check if proof is expired
 */
export function isProofExpired(
  timestamp: number,
  maxAge: number = 3600000 // 1 hour in milliseconds
): boolean {
  return Date.now() - timestamp > maxAge;
}

/**
 * Verify nullifier hash hasn't been used (in-memory check)
 * For production, implement database-backed check
 */
const usedNullifiers = new Set<string>();

export function markNullifierUsed(nullifier: string): void {
  usedNullifiers.add(nullifier);
}

export function isNullifierUsed(nullifier: string): boolean {
  return usedNullifiers.has(nullifier);
}

/**
 * Reset used nullifiers (for development/testing)
 */
export function resetUsedNullifiers(): void {
  usedNullifiers.clear();
}

/**
 * Verify complete World ID flow
 */
export async function verifyWorldIdFlow(
  proof: unknown,
  action: string,
  signal: string = "0x0"
): Promise<VerificationResult> {
  // 1. Validate proof format
  if (!validateProofFormat(proof)) {
    return {
      verified: false,
      nullifierHash: "",
      verificationLevel: "",
      timestamp: Date.now(),
      error: "Invalid proof format",
    };
  }

  // 2. Check if nullifier was already used
  if (isNullifierUsed(proof.nullifier_hash)) {
    return {
      verified: false,
      nullifierHash: proof.nullifier_hash,
      verificationLevel: proof.verification_level,
      timestamp: Date.now(),
      error: "Nullifier already used",
    };
  }

  // 3. Verify with Worldcoin service
  const result = await verifyWorldIdProof(proof, action, signal);

  // 4. Mark as used if successful
  if (result.verified) {
    markNullifierUsed(proof.nullifier_hash);
  }

  return result;
}

/**
 * Get verification level description
 */
export function getVerificationLevelDescription(
  level: (typeof WORLD_ID_LEVELS)[keyof typeof WORLD_ID_LEVELS]
): string {
  switch (level) {
    case "device":
      return "Device-level verification (faster, lower security)";
    case "orb":
      return "Orb verification (slower, higher security)";
    default:
      return "Unknown verification level";
  }
}

export default {
  verifyWorldIdProof,
  validateProofFormat,
  hashNullifier,
  isProofExpired,
  markNullifierUsed,
  isNullifierUsed,
  resetUsedNullifiers,
  verifyWorldIdFlow,
  getVerificationLevelDescription,
};
