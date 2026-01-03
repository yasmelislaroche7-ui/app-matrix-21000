import { ethers } from "ethers";

export const WORLDCHAIN = {
  chainId: 480,
  name: "World Chain",
  rpcUrl: "https://worldchain-mainnet.g.alchemy.com/v2/gIaNvZRviVHFJdqSVKPXg",
};

export const STAKING_CONTRACT_ADDRESS = "0xd4292d1c53d6e025156c6ef0dd3d7645eb85dfe3";

export const MATRIX_TOKEN_CONFIG = {
  decimals: 18,
  symbol: "MATRIX"
};

export function getProvider() {
  return new ethers.JsonRpcProvider(WORLDCHAIN.rpcUrl);
}

export function formatNumber(value: any, decimals: number = 4) {
  if (!value) return "0.0000";
  try {
    const formatted = ethers.formatUnits(value, 18);
    return parseFloat(formatted).toFixed(decimals);
  } catch (e) {
    return "0.0000";
  }
}

export function formatDate(timestamp: any) {
  if (!timestamp || timestamp === "0") return "N/A";
  try {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString();
  } catch (e) {
    return "N/A";
  }
}

export function getExplorerLink(address: string, type: 'address' | 'tx' = 'address') {
  const base = "https://worldscan.org";
  return `${base}/${type}/${address}`;
}

export async function verifyRpcConnection() {
  try {
    const provider = getProvider();
    await provider.getNetwork();
    return true;
  } catch (e) {
    return false;
  }
}

export async function connectWorldWallet() {
  if (typeof window !== 'undefined' && (window as any).ethereum) {
    const accounts = await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
    return accounts[0];
  }
  return null;
}

export async function checkWorldcoinVerification(account: string) {
  return true;
}

export async function completeWorldcoinVerification(account: string) {
  return true;
}
