import { createContext, useContext, useEffect, useState } from "react";

interface WorldcoinContextType {
  isReady: boolean;
  isVerified: boolean;
  userAddress: string | null;
  walletId: string | null;
  verify: () => Promise<void>;
  logout: () => void;
}

const WorldcoinContext = createContext<WorldcoinContextType | undefined>(undefined);

export function WorldcoinProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [walletId, setWalletId] = useState<string | null>(null);

  useEffect(() => {
    // Initialize Worldcoin minikit
    const initWorldcoin = async () => {
      try {
        // Check if minikit is available
        if (typeof window !== "undefined") {
          // Minikit is automatically injected by Worldcoin
          setIsReady(true);
          
          // Check for existing verified data in localStorage
          const storedAddress = localStorage.getItem("worldcoin_address");
          const storedWalletId = localStorage.getItem("worldcoin_wallet_id");
          
          if (storedAddress && storedWalletId) {
            setUserAddress(storedAddress);
            setWalletId(storedWalletId);
            setIsVerified(true);
          }
        }
      } catch (error) {
        console.error("Error initializing Worldcoin:", error);
        setIsReady(true); // Still mark as ready even if there's an error
      }
    };

    initWorldcoin();
  }, []);

  const verify = async () => {
    try {
      // In production, this would handle the actual World ID verification
      // For now, we'll simulate the verification process
      const mockAddress = "0x" + Math.random().toString(16).substr(2, 40);
      const mockWalletId = "wallet_" + Math.random().toString(36).substr(2, 9);
      
      setUserAddress(mockAddress);
      setWalletId(mockWalletId);
      setIsVerified(true);
      
      // Store in localStorage for persistence
      localStorage.setItem("worldcoin_address", mockAddress);
      localStorage.setItem("worldcoin_wallet_id", mockWalletId);
    } catch (error) {
      console.error("World ID verification failed:", error);
      throw error;
    }
  };

  const logout = () => {
    setUserAddress(null);
    setWalletId(null);
    setIsVerified(false);
    localStorage.removeItem("worldcoin_address");
    localStorage.removeItem("worldcoin_wallet_id");
  };

  return (
    <WorldcoinContext.Provider value={{ isReady, isVerified, userAddress, walletId, verify, logout }}>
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
