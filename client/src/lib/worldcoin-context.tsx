import { createContext, useContext, useEffect, useState } from "react";
import { MiniKit, type VerificationLevel, type ISuccessResult } from "@worldcoin/minikit-js";

interface WorldcoinContextType {
  isReady: boolean;
  isInstalled: boolean;
  isVerified: boolean;
  userAddress: string | null;
  walletId: string | null;
  verificationLevel: VerificationLevel | null;
  verify: () => Promise<void>;
  sendTransaction: (to: string, value: string, data?: string) => Promise<string>;
  signMessage: (message: string) => Promise<string>;
  logout: () => void;
}

const WorldcoinContext = createContext<WorldcoinContextType | undefined>(undefined);

export function WorldcoinProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [walletId, setWalletId] = useState<string | null>(null);
  const [verificationLevel, setVerificationLevel] = useState<VerificationLevel | null>(null);

  useEffect(() => {
    const initWorldcoin = async () => {
      try {
        if (typeof window !== "undefined") {
          // Instalar MiniKit
          MiniKit.install();
          
          // Verificar si MiniKit está instalado
          const installed = MiniKit.isInstalled();
          setIsInstalled(installed);
          setIsReady(true);
          
          // Recuperar datos de verificación almacenados
          const storedAddress = localStorage.getItem("worldcoin_address");
          const storedWalletId = localStorage.getItem("worldcoin_wallet_id");
          const storedLevel = localStorage.getItem("worldcoin_verification_level") as VerificationLevel;
          
          if (storedAddress && storedWalletId && storedLevel) {
            setUserAddress(storedAddress);
            setWalletId(storedWalletId);
            setVerificationLevel(storedLevel);
            setIsVerified(true);
          }
        }
      } catch (error) {
        console.error("Error initializing Worldcoin:", error);
        setIsReady(true);
      }
    };

    initWorldcoin();
  }, []);

  const verify = async () => {
    try {
      if (!MiniKit.isInstalled()) {
        // Si no está instalado, usar mock para desarrollo
        const mockAddress = "0x" + Math.random().toString(16).substr(2, 40);
        const mockWalletId = "wallet_" + Math.random().toString(36).substr(2, 9);
        const mockLevel: VerificationLevel = "orb";
        
        setUserAddress(mockAddress);
        setWalletId(mockWalletId);
        setVerificationLevel(mockLevel);
        setIsVerified(true);
        
        localStorage.setItem("worldcoin_address", mockAddress);
        localStorage.setItem("worldcoin_wallet_id", mockWalletId);
        localStorage.setItem("worldcoin_verification_level", mockLevel);
        return;
      }

      // Verificar con World ID real
      const { finalPayload } = await MiniKit.commandsAsync.verify({
        action: "verify_user",
        signal: "",
        verification_level: "orb", // o "device"
      });

      if (finalPayload.status === "success") {
        const result = finalPayload as ISuccessResult;
        
        // Enviar el proof al backend para verificación
        const response = await fetch("/api/world-id/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            proof: result.proof,
            merkle_root: result.merkle_root,
            nullifier_hash: result.nullifier_hash,
            verification_level: result.verification_level,
          }),
        });

        const data = await response.json();
        
        if (data.verified) {
          setUserAddress(data.walletAddress);
          setWalletId(data.worldIdToken);
          setVerificationLevel(result.verification_level as VerificationLevel);
          setIsVerified(true);
          
          localStorage.setItem("worldcoin_address", data.walletAddress);
          localStorage.setItem("worldcoin_wallet_id", data.worldIdToken);
          localStorage.setItem("worldcoin_verification_level", result.verification_level);
        } else {
          throw new Error(data.error || "Verification failed");
        }
      } else {
        throw new Error("World ID verification cancelled or failed");
      }
    } catch (error) {
      console.error("World ID verification failed:", error);
      throw error;
    }
  };

  const sendTransaction = async (to: string, value: string, data?: string): Promise<string> => {
    if (!MiniKit.isInstalled()) {
      throw new Error("MiniKit not installed");
    }

    const { finalPayload } = await MiniKit.commandsAsync.sendTransaction({
      transaction: [
        {
          address: to,
          abi: [],
          functionName: "",
          args: [],
        },
      ],
    });

    if (finalPayload.status === "success") {
      return (finalPayload as ISuccessResult).transaction_id || "";
    }

    throw new Error("Transaction failed");
  };

  const signMessage = async (message: string): Promise<string> => {
    if (!MiniKit.isInstalled()) {
      throw new Error("MiniKit not installed");
    }

    const { finalPayload } = await MiniKit.commandsAsync.signMessage({
      message,
    });

    if (finalPayload.status === "success") {
      return (finalPayload as ISuccessResult).signature || "";
    }

    throw new Error("Message signing failed");
  };

  const logout = () => {
    setUserAddress(null);
    setWalletId(null);
    setVerificationLevel(null);
    setIsVerified(false);
    localStorage.removeItem("worldcoin_address");
    localStorage.removeItem("worldcoin_wallet_id");
    localStorage.removeItem("worldcoin_verification_level");
  };

  return (
    <WorldcoinContext.Provider 
      value={{ 
        isReady, 
        isInstalled, 
        isVerified, 
        userAddress, 
        walletId, 
        verificationLevel,
        verify, 
        sendTransaction,
        signMessage,
        logout 
      }}
    >
      {children}
    </WorldcoinContext.Provider>
  );
}

export function useWorldcoin() {
  const context = useContext(WorldcoinContext);
  if (!context) {
    throw new Error("useWorldcoin must be used within WorldcoinProvider");
  }
  return context;
}
