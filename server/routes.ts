import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { Decimal } from "decimal.js";

let cachedPrices: any = {
  wld: { usd: 3.45, usd_24h_change: 2.5 },
  eth: { usd: 2450.00, usd_24h_change: -1.2 },
  sushi: { usd: 0.92, usd_24h_change: 0.8 },
  usdc: { usd: 1.00, usd_24h_change: 0.1 },
  wbtc: { usd: 98000.00, usd_24h_change: 3.2 },
};

let lastFetchTime = 0;
const FETCH_COOLDOWN = 30000;
const DEPOSIT_COMMISSION_PERCENT = 1; // 1% commission on deposits

async function fetchCryptoPrices() {
  try {
    const now = Date.now();
    if (now - lastFetchTime < FETCH_COOLDOWN) {
      return cachedPrices;
    }
    
    const response = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=worldcoin,ethereum,sushi,usd-coin,wrapped-bitcoin&vs_currencies=usd&include_24hr_change=true"
    );
    
    if (!response.ok) {
      console.warn(`⚠️  CoinGecko API status ${response.status}`);
      return cachedPrices;
    }
    
    const data = await response.json();
    cachedPrices = {
      wld: data.worldcoin || cachedPrices.wld,
      eth: data.ethereum || cachedPrices.eth,
      sushi: data.sushi || cachedPrices.sushi,
      usdc: data["usd-coin"] || cachedPrices.usdc,
      wbtc: data["wrapped-bitcoin"] || cachedPrices.wbtc,
    };
    
    lastFetchTime = now;
    console.log("✅ Price update from CoinGecko", new Date().toLocaleTimeString());
    return cachedPrices;
  } catch (error) {
    console.warn("⚠️  Error fetching prices:", (error as Error).message);
    return cachedPrices;
  }
}

function calculateUserRewards(userSharePercentage: Decimal, totalPoolGains: Decimal): Decimal {
  const userGainsPool = totalPoolGains.times(0.95);
  return userGainsPool.times(userSharePercentage.dividedBy(100));
}

async function recalculateShares() {
  const allShares = await storage.getAllUserShares();
  const totalDeposits = allShares.reduce((sum, share) => 
    sum.plus(new Decimal(share.depositAmount)), new Decimal(0)
  );
  
  if (totalDeposits.isZero()) return;
  
  for (const share of allShares) {
    const percentage = new Decimal(share.depositAmount)
      .dividedBy(totalDeposits)
      .times(100);
    
    await storage.updateUserShare(share.walletAddress, share.depositAmount, percentage.toString());
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  const connectedClients = new Set<WebSocket>();
  
  wss.on("connection", (ws: WebSocket) => {
    connectedClients.add(ws);
    ws.on("message", (data: string) => {
      try {
        const message = JSON.parse(data);
        if (message.type === "ping") {
          ws.send(JSON.stringify({ type: "pong" }));
        }
      } catch (e) {
        console.error("WebSocket message error:", e);
      }
    });
    
    ws.on("close", () => {
      connectedClients.delete(ws);
    });
  });
  
  setInterval(async () => {
    const prices = await fetchCryptoPrices();
    const message = JSON.stringify({
      type: "prices",
      data: prices,
      timestamp: new Date().toISOString()
    });
    
    connectedClients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }, 5000);

  // Get or create user profile
  app.get("/api/user/profile/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const profile = await storage.getOrCreateUserProfile(walletAddress);
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Verify World ID
  app.post("/api/user/verify-world-id", async (req, res) => {
    try {
      const { walletAddress, worldId, verificationTx } = req.body;
      
      if (!walletAddress || !worldId) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      await storage.updateUserProfile(walletAddress, {
        worldId,
        isVerified: true,
        verificationTx
      });
      
      const profile = await storage.getUserProfile(walletAddress);
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get pool info
  app.get("/api/pool", async (req, res) => {
    try {
      const pool = await storage.getOrCreatePool();
      const allShares = await storage.getAllUserShares();
      
      res.json({
        pool,
        userCount: allShares.length,
        totalDeposited: allShares.reduce((sum, s) => 
          sum.plus(new Decimal(s.depositAmount)), new Decimal(0)).toString()
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Deposit - Add to pool (with 1% commission)
  app.post("/api/deposit", async (req, res) => {
    try {
      const { walletAddress, amount } = req.body;
      
      if (!amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }
      
      // Check if user is verified
      const profile = await storage.getOrCreateUserProfile(walletAddress);
      if (!profile.isVerified) {
        return res.status(403).json({ error: "Must verify World ID first" });
      }
      
      const pool = await storage.getOrCreatePool();
      const userShare = await storage.getOrCreateUserShare(walletAddress);
      
      const depositAmount = new Decimal(amount);
      const commission = depositAmount.times(DEPOSIT_COMMISSION_PERCENT / 100);
      const netDeposit = depositAmount.minus(commission);
      
      // Update user deposit
      const newDeposit = new Decimal(userShare.depositAmount).plus(netDeposit);
      
      // Update pool total
      const newPoolTotal = new Decimal(pool.totalCapital).plus(netDeposit);
      const newCommissionFees = new Decimal(pool.commissionFees).plus(commission);
      
      await storage.updatePool({
        totalCapital: newPoolTotal.toString(),
        currentValue: newPoolTotal.toString(),
        commissionFees: newCommissionFees.toString()
      });
      
      // Recalculate shares
      await storage.updateUserShare(walletAddress, newDeposit.toString(), "0");
      await recalculateShares();
      
      // Record transaction
      const transaction = await storage.createTransaction({
        walletAddress,
        type: "deposit",
        amount: depositAmount.toString(),
        commission: commission.toString(),
        status: "completed"
      });
      
      const updatedShare = await storage.getUserShare(walletAddress);
      
      res.json({
        transaction,
        userShare: updatedShare,
        commission: commission.toString(),
        netDeposit: netDeposit.toString(),
        poolTotal: newPoolTotal.toString()
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Withdraw - Remove from pool
  app.post("/api/withdraw", async (req, res) => {
    try {
      const { walletAddress, amount } = req.body;
      
      if (!amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }
      
      const pool = await storage.getOrCreatePool();
      const userShare = await storage.getUserShare(walletAddress);
      
      if (!userShare) {
        return res.status(404).json({ error: "No deposits found" });
      }
      
      const withdrawAmount = new Decimal(amount);
      const userDeposit = new Decimal(userShare.depositAmount);
      
      if (withdrawAmount.greaterThan(userDeposit)) {
        return res.status(400).json({ error: "Insufficient deposit amount" });
      }
      
      // Update user deposit
      const newDeposit = userDeposit.minus(withdrawAmount);
      
      // Update pool total
      const newPoolTotal = new Decimal(pool.totalCapital).minus(withdrawAmount);
      await storage.updatePool({
        totalCapital: newPoolTotal.toString(),
        currentValue: newPoolTotal.toString()
      });
      
      // Recalculate shares
      await storage.updateUserShare(walletAddress, newDeposit.toString(), "0");
      await recalculateShares();
      
      // Record transaction
      const transaction = await storage.createTransaction({
        walletAddress,
        type: "withdraw",
        amount: withdrawAmount.toString(),
        status: "completed"
      });
      
      const updatedShare = await storage.getUserShare(walletAddress);
      
      res.json({
        transaction,
        userShare: updatedShare,
        poolTotal: newPoolTotal.toString()
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get user info and rewards
  app.get("/api/user/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      
      const profile = await storage.getOrCreateUserProfile(walletAddress);
      const userShare = await storage.getOrCreateUserShare(walletAddress);
      const pool = await storage.getOrCreatePool();
      
      const userShareDec = new Decimal(userShare.sharePercentage);
      const poolGains = new Decimal(pool.totalGains);
      
      // Calculate rewards: 95% of pool gains, distributed by user share
      const userRewards = calculateUserRewards(userShareDec, poolGains);
      const claimedRewards = new Decimal(userShare.claimedRewards);
      const pendingRewards = userRewards.minus(claimedRewards);
      
      const transactions = await storage.getUserTransactions(walletAddress);
      
      res.json({
        profile,
        userShare,
        pool,
        rewards: {
          totalEarned: userRewards.toString(),
          claimed: claimedRewards.toString(),
          pending: pendingRewards.toString(),
          sharePercentage: userShare.sharePercentage
        },
        transactions
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Claim rewards
  app.post("/api/claim-rewards", async (req, res) => {
    try {
      const { walletAddress } = req.body;
      
      const userShare = await storage.getUserShare(walletAddress);
      if (!userShare) {
        return res.status(404).json({ error: "No account found" });
      }
      
      const pool = await storage.getOrCreatePool();
      const userShareDec = new Decimal(userShare.sharePercentage);
      const poolGains = new Decimal(pool.totalGains);
      
      const userRewards = calculateUserRewards(userShareDec, poolGains);
      const claimedRewards = new Decimal(userShare.claimedRewards);
      const pendingRewards = userRewards.minus(claimedRewards);
      
      if (pendingRewards.lessThanOrEqualTo(0)) {
        return res.status(400).json({ error: "No pending rewards to claim" });
      }
      
      // Update claimed rewards
      const newClaimedRewards = claimedRewards.plus(pendingRewards);
      await storage.updateUserShare(walletAddress, userShare.depositAmount, userShare.sharePercentage);
      
      // Record transaction
      const transaction = await storage.createTransaction({
        walletAddress,
        type: "reward_claim",
        amount: pendingRewards.toString(),
        status: "completed"
      });
      
      res.json({
        transaction,
        claimedAmount: pendingRewards.toString(),
        totalClaimed: newClaimedRewards.toString()
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Simulate bot trading
  app.post("/api/bot/trade", async (req, res) => {
    try {
      const pool = await storage.getOrCreatePool();
      
      if (new Decimal(pool.totalCapital).isZero()) {
        return res.status(400).json({ error: "No capital in pool" });
      }
      
      const gainPercentage = Math.random() * 5;
      const gains = new Decimal(pool.totalCapital).times(gainPercentage / 100);
      
      const ownerFee = gains.times(0.05);
      const userGains = gains.times(0.95);
      
      const newTotalGains = new Decimal(pool.totalGains).plus(gains);
      const newOwnerFees = new Decimal(pool.ownerFees).plus(ownerFee);
      const newUserRewards = new Decimal(pool.userRewards).plus(userGains);
      
      const newPoolValue = new Decimal(pool.currentValue).plus(gains);
      
      await storage.updatePool({
        totalGains: newTotalGains.toString(),
        ownerFees: newOwnerFees.toString(),
        userRewards: newUserRewards.toString(),
        currentValue: newPoolValue.toString()
      });
      
      res.json({
        simulatedGain: gains.toString(),
        ownerFee: ownerFee.toString(),
        userGains: userGains.toString(),
        gainPercentage: gainPercentage.toFixed(2),
        newPoolValue: newPoolValue.toString()
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
