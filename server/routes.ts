import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertChatMessageSchema, insertUserReactionSchema, insertUserActivitySchema, insertCommissionSchema, insertOpenPositionSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { Decimal } from "decimal.js";

// Commission percentages
const COMMISSION_RATES = {
  deposit: 1,    // 1% on deposits
  reward: 2,     // 2% on rewards
  swap: 1        // 1% on swaps
};

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time chat and updates
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  
  const connectedClients = new Set<WebSocket>();
  
  wss.on("connection", (ws) => {
    connectedClients.add(ws);
    
    // Send current online count to all clients
    broadcastOnlineCount();
    
    ws.on("close", () => {
      connectedClients.delete(ws);
      broadcastOnlineCount();
    });
    
    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === "chat") {
          // Broadcast chat message to all clients
          broadcastMessage(message);
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });
  });
  
  function broadcastOnlineCount() {
    const count = connectedClients.size;
    const message = JSON.stringify({ type: "online_count", count });
    
    connectedClients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }
  
  function broadcastMessage(message: any) {
    const data = JSON.stringify(message);
    
    connectedClients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  // API Routes
  
  // Get recent chat messages
  app.get("/api/chat/messages", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const messages = await storage.getChatMessages(limit);
      res.json(messages.reverse()); // Oldest first
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Post a new chat message
  app.post("/api/chat/messages", async (req, res) => {
    try {
      const validation = insertChatMessageSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: fromZodError(validation.error).message 
        });
      }
      
      const newMessage = await storage.createChatMessage(validation.data);
      
      // Broadcast to all connected WebSocket clients
      broadcastMessage({
        type: "chat",
        data: newMessage
      });
      
      res.status(201).json(newMessage);
    } catch (error) {
      console.error("Error creating chat message:", error);
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  // Get reaction counts
  app.get("/api/reactions/counts", async (req, res) => {
    try {
      const counts = await storage.getReactionCounts();
      res.json(counts);
    } catch (error) {
      console.error("Error fetching reaction counts:", error);
      res.status(500).json({ error: "Failed to fetch reaction counts" });
    }
  });

  // Get user's reaction
  app.get("/api/reactions/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const reaction = await storage.getUserReaction(walletAddress);
      res.json(reaction || null);
    } catch (error) {
      console.error("Error fetching user reaction:", error);
      res.status(500).json({ error: "Failed to fetch user reaction" });
    }
  });

  // Update user reaction (like/dislike)
  app.post("/api/reactions", async (req, res) => {
    try {
      const validation = insertUserReactionSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: fromZodError(validation.error).message 
        });
      }
      
      const reaction = await storage.upsertUserReaction(validation.data);
      const counts = await storage.getReactionCounts();
      
      // Broadcast updated counts to all clients
      broadcastMessage({
        type: "reaction_update",
        data: counts
      });
      
      res.status(200).json({ reaction, counts });
    } catch (error) {
      console.error("Error updating reaction:", error);
      res.status(500).json({ error: "Failed to update reaction" });
    }
  });

  // Create user activity log with automatic commission tracking
  app.post("/api/activity", async (req, res) => {
    try {
      const validation = insertUserActivitySchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: fromZodError(validation.error).message 
        });
      }
      
      const activity = await storage.createUserActivity(validation.data);
      
      // Calculate and apply commission based on activity type
      let commissionType: 'deposit' | 'reward' | 'swap' | null = null;
      if (activity.activityType === 'deposit') commissionType = 'deposit';
      else if (activity.activityType === 'reward_claim') commissionType = 'reward';
      else if (activity.activityType === 'swap') commissionType = 'swap';
      
      if (commissionType) {
        const rate = COMMISSION_RATES[commissionType];
        const originalAmount = new Decimal(activity.amount);
        const commissionAmount = originalAmount.times(rate).dividedBy(100);
        
        await storage.createCommission({
          walletAddress: activity.walletAddress,
          commissionType,
          commissionPercentage: rate.toString(),
          originalAmount: originalAmount.toString(),
          commissionAmount: commissionAmount.toString(),
          tokenSymbol: activity.tokenSymbol,
          poolId: activity.poolId
        });
      }
      
      res.status(201).json(activity);
    } catch (error) {
      console.error("Error creating activity:", error);
      res.status(500).json({ error: "Failed to create activity" });
    }
  });

  // Get user activities
  app.get("/api/activity/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const activities = await storage.getUserActivities(walletAddress, limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // Get user commissions
  app.get("/api/commissions/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const commissionsList = await storage.getUserCommissions(walletAddress, limit);
      res.json(commissionsList);
    } catch (error) {
      console.error("Error fetching commissions:", error);
      res.status(500).json({ error: "Failed to fetch commissions" });
    }
  });

  // Get total commissions by type (admin endpoint)
  app.get("/api/commissions-summary", async (req, res) => {
    try {
      const summary = await storage.getTotalCommissionsByType();
      res.json(summary);
    } catch (error) {
      console.error("Error fetching commission summary:", error);
      res.status(500).json({ error: "Failed to fetch commission summary" });
    }
  });

  // Mock endpoint for pool data (will be replaced with Web3 integration)
  app.get("/api/pools/:poolId", async (req, res) => {
    try {
      const { poolId } = req.params;
      
      // This is mock data - in production, this would fetch from blockchain
      const mockPoolData = {
        id: poolId,
        tvl: "$2.4M",
        volume24h: "$180K",
        apy: "12.5%",
        currentPrice: 2.45,
        price: "2.45 USDC"
      };
      
      res.json(mockPoolData);
    } catch (error) {
      console.error("Error fetching pool data:", error);
      res.status(500).json({ error: "Failed to fetch pool data" });
    }
  });

  // Get user's open positions
  app.get("/api/positions/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const positions = await storage.getUserOpenPositions(walletAddress);
      res.json(positions);
    } catch (error) {
      console.error("Error fetching positions:", error);
      res.status(500).json({ error: "Failed to fetch positions" });
    }
  });

  // Create a new open position
  app.post("/api/positions", async (req, res) => {
    try {
      const validation = insertOpenPositionSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: fromZodError(validation.error).message 
        });
      }
      
      const position = await storage.createOpenPosition(validation.data);
      res.status(201).json(position);
    } catch (error) {
      console.error("Error creating position:", error);
      res.status(500).json({ error: "Failed to create position" });
    }
  });

  // Update open position
  app.patch("/api/positions/:positionId", async (req, res) => {
    try {
      const { positionId } = req.params;
      const updates = req.body;
      
      const position = await storage.updateOpenPosition(positionId, updates);
      res.json(position);
    } catch (error) {
      console.error("Error updating position:", error);
      res.status(500).json({ error: "Failed to update position" });
    }
  });

  // Close/delete a position
  app.delete("/api/positions/:positionId", async (req, res) => {
    try {
      const { positionId } = req.params;
      await storage.closeOpenPosition(positionId);
      res.status(204).send();
    } catch (error) {
      console.error("Error closing position:", error);
      res.status(500).json({ error: "Failed to close position" });
    }
  });

  return httpServer;
}
