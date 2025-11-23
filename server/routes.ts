import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertTradingBotSchema, insertTradingOrderSchema, insertAiMarketAnalysisSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { Decimal } from "decimal.js";

// Cache for prices
let cachedPrices: any = {
  wld: { usd: 3.45, usd_24h_change: 2.5 },
  eth: { usd: 2450.00, usd_24h_change: -1.2 },
  sushi: { usd: 0.92, usd_24h_change: 0.8 },
  usdc: { usd: 1.00, usd_24h_change: 0.1 },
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
      "https://api.coingecko.com/api/v3/simple/price?ids=worldcoin,ethereum,sushi,usd-coin&vs_currencies=usd&include_24hr_change=true"
    );
    
    if (!response.ok) {
      console.warn(`⚠️  CoinGecko API returned status ${response.status}, using cached prices`);
      return cachedPrices;
    }
    
    const data = await response.json();
    cachedPrices = {
      wld: data.worldcoin || cachedPrices.wld,
      eth: data.ethereum || cachedPrices.eth,
      sushi: data.sushi || cachedPrices.sushi,
      usdc: data["usd-coin"] || cachedPrices.usdc,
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
  
  // WebSocket connection handling for real-time price updates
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
  
  // Broadcast prices every 5 seconds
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

  // Trading Bot API Routes
  
  // Create a new trading bot
  app.post("/api/bots", async (req, res) => {
    try {
      const validated = insertTradingBotSchema.parse(req.body);
      const bot = await storage.createTradingBot(validated);
      res.json(bot);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get user's trading bots
  app.get("/api/bots/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const bots = await storage.getUserBots(walletAddress);
      res.json(bots);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get specific bot details with analysis and positions
  app.get("/api/bots/:walletAddress/:botId", async (req, res) => {
    try {
      const { botId } = req.params;
      const bot = await storage.getBotById(botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      
      const latestAnalysis = await storage.getLatestAnalysis(botId);
      const openPositions = await storage.getBotOpenPositions(botId);
      const recentOrders = await storage.getBotOrders(botId, 10);
      
      res.json({
        bot,
        latestAnalysis,
        openPositions,
        recentOrders
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update bot status
  app.patch("/api/bots/:botId/status", async (req, res) => {
    try {
      const { botId } = req.params;
      const { status } = req.body;
      
      if (!["active", "paused", "stopped"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      
      const updatedBot = await storage.updateBotStatus(botId, status);
      res.json(updatedBot);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get AI market analysis
  app.get("/api/analysis/:botId", async (req, res) => {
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

  // Run AI analysis (placeholder for now, actual AI calls can be added)
  app.post("/api/analysis/:botId/run", async (req, res) => {
    try {
      const { botId } = req.params;
      const { pair, currentPrice } = req.body;
      
      const bot = await storage.getBotById(botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      
      // Mock AI analysis for demo
      const analysis = await storage.createAiAnalysis({
        botId,
        tradingPair: pair,
        marketTrend: Math.random() > 0.5 ? "bullish" : "bearish",
        sentimentScore: new Decimal(Math.random() * 200 - 100).toString(),
        momentum: new Decimal(Math.random() * 100).toString(),
        volatility: new Decimal(Math.random() * 30).toString(),
        recommendation: ["strong_buy", "buy", "hold", "sell", "strong_sell"][Math.floor(Math.random() * 5)],
        confidence: new Decimal(Math.random() * 50 + 50).toString(),
        analysis: `Market analysis for ${pair} at price ${currentPrice}. Current trend shows momentum-based movements.`
      });
      
      res.json(analysis);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get bot's trading orders
  app.get("/api/orders/:botId", async (req, res) => {
    try {
      const { botId } = req.params;
      const { limit } = req.query;
      const orders = await storage.getBotOrders(botId, limit ? parseInt(limit as string) : 50);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get open positions for a bot
  app.get("/api/positions/:botId", async (req, res) => {
    try {
      const { botId } = req.params;
      const positions = await storage.getBotOpenPositions(botId);
      res.json(positions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get portfolio history
  app.get("/api/portfolio/:botId", async (req, res) => {
    try {
      const { botId } = req.params;
      const { limit } = req.query;
      const history = await storage.getBotPortfolioHistory(botId, limit ? parseInt(limit as string) : 100);
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get bot performance stats
  app.get("/api/stats/:botId", async (req, res) => {
    try {
      const { botId } = req.params;
      const bot = await storage.getBotById(botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      
      const orders = await storage.getBotOrders(botId, 1000);
      const positions = await storage.getBotOpenPositions(botId);
      
      const executedOrders = orders.filter(o => o.status === "executed");
      const winningOrders = executedOrders.filter(o => 
        o.profitLoss && new Decimal(o.profitLoss).greaterThan(0)
      );
      
      const totalTrades = executedOrders.length;
      const winRate = totalTrades > 0 ? (winningOrders.length / totalTrades) * 100 : 0;
      const totalProfit = executedOrders.reduce((sum, order) => {
        return sum.plus(order.profitLoss || 0);
      }, new Decimal(0));
      
      res.json({
        totalTrades,
        winRate: winRate.toFixed(2),
        totalProfit: totalProfit.toString(),
        openPositions: positions.length,
        currentBalance: bot.currentBalance,
        profitLoss: bot.profitLoss,
        profitLossPercentage: bot.profitLossPercentage
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
