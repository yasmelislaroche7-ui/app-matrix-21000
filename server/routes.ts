import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserTransactionSchema, insertAiMarketAnalysisSchema } from "@shared/schema";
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

  // Get or Create Bot
  app.get("/api/bot/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const bot = await storage.getOrCreateBot(walletAddress);
      res.json(bot);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/bot/:botId/details", async (req, res) => {
    try {
      const { botId } = req.params;
      const bot = await storage.getBotById(botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      
      const latestAnalysis = await storage.getLatestAnalysis(botId);
      const openPositions = await storage.getBotOpenPositions(botId);
      const recentOrders = await storage.getBotOrders(botId, 10);
      const transactions = await storage.getBotTransactions(botId, 10);
      
      res.json({
        bot,
        latestAnalysis,
        openPositions,
        recentOrders,
        transactions
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Deposit endpoint
  app.post("/api/bot/:botId/deposit", async (req, res) => {
    try {
      const { botId } = req.params;
      const { amount, walletAddress } = req.body;
      
      const bot = await storage.getBotById(botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      
      // Create transaction record
      const transaction = await storage.createTransaction({
        botId,
        walletAddress,
        type: "deposit",
        amount: new Decimal(amount).toString(),
        status: "completed"
      });
      
      // Update bot balance
      const newBalance = new Decimal(bot.currentBalance).plus(amount);
      const newDeposited = new Decimal(bot.depositedAmount).plus(amount);
      
      await storage.updateBotBalance(botId, newBalance.toString(), newDeposited.toString(), bot.profitLoss || "0");
      
      res.json({ transaction, bot });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Withdraw endpoint
  app.post("/api/bot/:botId/withdraw", async (req, res) => {
    try {
      const { botId } = req.params;
      const { amount, walletAddress } = req.body;
      
      const bot = await storage.getBotById(botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      
      const withdrawAmount = new Decimal(amount);
      const currentBalance = new Decimal(bot.currentBalance);
      
      if (withdrawAmount.greaterThan(currentBalance)) {
        return res.status(400).json({ error: "Insufficient balance" });
      }
      
      // Create transaction record
      const transaction = await storage.createTransaction({
        botId,
        walletAddress,
        type: "withdraw",
        amount: withdrawAmount.toString(),
        status: "completed"
      });
      
      // Update bot balance
      const newBalance = currentBalance.minus(withdrawAmount);
      const newDeposited = new Decimal(bot.depositedAmount).minus(withdrawAmount);
      
      await storage.updateBotBalance(botId, newBalance.toString(), newDeposited.toString(), bot.profitLoss || "0");
      
      res.json({ transaction, bot });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Claim Rewards endpoint
  app.post("/api/bot/:botId/claim-rewards", async (req, res) => {
    try {
      const { botId } = req.params;
      const { walletAddress } = req.body;
      
      const bot = await storage.getBotById(botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      
      const rewardAmount = new Decimal(bot.totalRewards);
      
      if (rewardAmount.lessThanOrEqualTo(0)) {
        return res.status(400).json({ error: "No rewards to claim" });
      }
      
      // Create transaction record
      const transaction = await storage.createTransaction({
        botId,
        walletAddress,
        type: "reward_claim",
        amount: rewardAmount.toString(),
        status: "completed"
      });
      
      // Update bot balance and clear rewards
      const newBalance = new Decimal(bot.currentBalance).plus(rewardAmount);
      
      await storage.updateBotBalance(botId, newBalance.toString(), bot.depositedAmount || "0", bot.profitLoss || "0");
      await storage.updateBotRewards(botId, "0");
      
      res.json({ transaction, bot });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get transactions
  app.get("/api/bot/:botId/transactions", async (req, res) => {
    try {
      const { botId } = req.params;
      const { limit } = req.query;
      const transactions = await storage.getBotTransactions(botId, limit ? parseInt(limit as string) : 50);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/bot/:botId/analysis", async (req, res) => {
    try {
      const { botId } = req.params;
      const analysis = await storage.getLatestAnalysis(botId);
      
      if (!analysis) {
        return res.json({
          marketTrend: "neutral",
          sentimentScore: 0,
          confidence: 50,
          recommendation: "hold",
          message: "No analysis available yet"
        });
      }
      
      res.json(analysis);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/bot/:botId/analysis/run", async (req, res) => {
    try {
      const { botId } = req.params;
      const { pair, currentPrice } = req.body;
      
      const bot = await storage.getBotById(botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      
      const analysis = await storage.createAiAnalysis({
        botId,
        tradingPair: pair,
        marketTrend: Math.random() > 0.5 ? "bullish" : "bearish",
        sentimentScore: new Decimal(Math.random() * 200 - 100).toString(),
        momentum: new Decimal(Math.random() * 100).toString(),
        volatility: new Decimal(Math.random() * 30).toString(),
        recommendation: ["strong_buy", "buy", "hold", "sell", "strong_sell"][Math.floor(Math.random() * 5)],
        confidence: new Decimal(Math.random() * 50 + 50).toString(),
        analysis: `Market analysis for ${pair} at price ${currentPrice}.`
      });
      
      res.json(analysis);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/bot/:botId/orders", async (req, res) => {
    try {
      const { botId } = req.params;
      const { limit } = req.query;
      const orders = await storage.getBotOrders(botId, limit ? parseInt(limit as string) : 50);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/bot/:botId/positions", async (req, res) => {
    try {
      const { botId } = req.params;
      const positions = await storage.getBotOpenPositions(botId);
      res.json(positions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/bot/:botId/portfolio", async (req, res) => {
    try {
      const { botId } = req.params;
      const { limit } = req.query;
      const history = await storage.getBotPortfolioHistory(botId, limit ? parseInt(limit as string) : 100);
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
