import { ethers } from "ethers";

/* ===============================
   WORLD CHAIN CONFIG
================================ */

export const WORLDCHAIN = {
  chainId: 480,
  name: "World Chain",
  rpcUrl: "https://worldchain-mainnet.g.alchemy.com/v2/gIaNvZRviVHFJdqSVKPXg",
};

/* ===============================
   CONTRACT ADDRESSES
================================ */

export const STAKING_CONTRACT =
  "0xd4292d1c53d6e025156c6ef0dd3d7645eb85dfe3";

/* ===============================
   ERC20 DECIMALS
================================ */

export const TOKEN_DECIMALS = 18;

/* ===============================
   STAKING ABI (MINIMAL)
================================ */

export const STAKING_ABI = [
  // WRITE
  "function stake(uint256 amount)",
  "function unstake(uint256 amount)",
  "function claim()",

  // READ
  "function pendingRewards(address user) view returns (uint256)",
  "function getUserInfo(address user) view returns (uint256,uint256,uint256,uint256)",
  "function apr() view returns (uint256)",

  // ERC20 (approve)
  "function approve(address spender, uint256 amount) returns (bool)",
];

/* ===============================
   PROVIDER
================================ */

export function getProvider() {
  return new ethers.JsonRpcProvider(WORLDCHAIN.rpcUrl);
}