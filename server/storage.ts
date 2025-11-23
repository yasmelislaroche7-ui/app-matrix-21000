import {
  type TradingBot,
  type InsertTradingBot,
  type UserTransaction,
  type InsertUserTransaction,
  type TradingOrder,
  type InsertTradingOrder,
  type AiMarketAnalysis,
  type InsertAiMarketAnalysis,
  type TradingPosition,
  type InsertTradingPosition,
  type PortfolioHistory,
  type InsertPortfolioHistory,
  tradingBots,
  userTransactions,
  tradingOrders,
  aiMarketAnalysis,
  tradingPositions,
  portfolioHistory
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Bot operations
  getOrCreateBot(walletAddress: string): Promise<TradingBot>;
  getBotById(botId: string): Promise<TradingBot | undefined>;
  updateBotBalance(botId: string, balance: string, depositedAmount: string, profitLoss: string): Promise<void>;
  updateBotRewards(botId: string, rewards: string): Promise<void>;
  
  // Transaction operations
  createTransaction(transaction: InsertUserTransaction): Promise<UserTransaction>;
  getUserTransactions(walletAddress: string, limit?: number): Promise<UserTransaction[]>;
  getBotTransactions(botId: string, limit?: number): Promise<UserTransaction[]>;
  completeTransaction(transactionId: string, txHash?: string): Promise<void>;
  
  // Trading operations
  createTradingOrder(order: InsertTradingOrder): Promise<TradingOrder>;
  getBotOrders(botId: string, limit?: number): Promise<TradingOrder[]>;
  
  // Analysis operations
  createAiAnalysis(analysis: InsertAiMarketAnalysis): Promise<AiMarketAnalysis>;
  getLatestAnalysis(botId: string): Promise<AiMarketAnalysis | undefined>;
  getBotAnalysisHistory(botId: string, limit?: number): Promise<AiMarketAnalysis[]>;
  
  // Position operations
  createPosition(position: InsertTradingPosition): Promise<TradingPosition>;
  getBotOpenPositions(botId: string): Promise<TradingPosition[]>;
  closePosition(positionId: string, closingOrderId: string, pnl: string, pnlPercentage: string): Promise<void>;
  
  // Portfolio operations
  recordPortfolioSnapshot(history: InsertPortfolioHistory): Promise<PortfolioHistory>;
  getBotPortfolioHistory(botId: string, limit?: number): Promise<PortfolioHistory[]>;
}

export class DbStorage implements IStorage {
  async getOrCreateBot(walletAddress: string): Promise<TradingBot> {
    const existing = await db
      .select()
      .from(tradingBots)
      .where(eq(tradingBots.walletAddress, walletAddress));
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    const newBot = await db.insert(tradingBots).values({
      walletAddress,
      status: "active",
      depositedAmount: "0",
      currentBalance: "0",
      totalRewards: "0"
    }).returning();
    
    return newBot[0];
  }

  async getBotById(botId: string): Promise<TradingBot | undefined> {
    const result = await db
      .select()
      .from(tradingBots)
      .where(eq(tradingBots.id, botId));
    return result[0];
  }

  async updateBotBalance(botId: string, balance: string, depositedAmount: string, profitLoss: string): Promise<void> {
    await db
      .update(tradingBots)
      .set({
        currentBalance: balance,
        depositedAmount: depositedAmount,
        profitLoss: profitLoss,
        updatedAt: new Date()
      })
      .where(eq(tradingBots.id, botId));
  }

  async updateBotRewards(botId: string, rewards: string): Promise<void> {
    await db
      .update(tradingBots)
      .set({
        totalRewards: rewards,
        updatedAt: new Date()
      })
      .where(eq(tradingBots.id, botId));
  }

  async createTransaction(transaction: InsertUserTransaction): Promise<UserTransaction> {
    const result = await db.insert(userTransactions).values(transaction).returning();
    return result[0];
  }

  async getUserTransactions(walletAddress: string, limit: number = 50): Promise<UserTransaction[]> {
    return await db
      .select()
      .from(userTransactions)
      .where(eq(userTransactions.walletAddress, walletAddress))
      .orderBy(desc(userTransactions.createdAt))
      .limit(limit);
  }

  async getBotTransactions(botId: string, limit: number = 50): Promise<UserTransaction[]> {
    return await db
      .select()
      .from(userTransactions)
      .where(eq(userTransactions.botId, botId))
      .orderBy(desc(userTransactions.createdAt))
      .limit(limit);
  }

  async completeTransaction(transactionId: string, txHash?: string): Promise<void> {
    await db
      .update(userTransactions)
      .set({
        status: "completed",
        txHash: txHash,
        completedAt: new Date()
      })
      .where(eq(userTransactions.id, transactionId));
  }

  async createTradingOrder(order: InsertTradingOrder): Promise<TradingOrder> {
    const result = await db.insert(tradingOrders).values(order).returning();
    return result[0];
  }

  async getBotOrders(botId: string, limit: number = 50): Promise<TradingOrder[]> {
    return await db
      .select()
      .from(tradingOrders)
      .where(eq(tradingOrders.botId, botId))
      .orderBy(desc(tradingOrders.createdAt))
      .limit(limit);
  }

  async createAiAnalysis(analysis: InsertAiMarketAnalysis): Promise<AiMarketAnalysis> {
    const result = await db.insert(aiMarketAnalysis).values(analysis).returning();
    return result[0];
  }

  async getLatestAnalysis(botId: string): Promise<AiMarketAnalysis | undefined> {
    const result = await db
      .select()
      .from(aiMarketAnalysis)
      .where(eq(aiMarketAnalysis.botId, botId))
      .orderBy(desc(aiMarketAnalysis.createdAt))
      .limit(1);
    return result[0];
  }

  async getBotAnalysisHistory(botId: string, limit: number = 20): Promise<AiMarketAnalysis[]> {
    return await db
      .select()
      .from(aiMarketAnalysis)
      .where(eq(aiMarketAnalysis.botId, botId))
      .orderBy(desc(aiMarketAnalysis.createdAt))
      .limit(limit);
  }

  async createPosition(position: InsertTradingPosition): Promise<TradingPosition> {
    const result = await db.insert(tradingPositions).values(position).returning();
    return result[0];
  }

  async getBotOpenPositions(botId: string): Promise<TradingPosition[]> {
    return await db
      .select()
      .from(tradingPositions)
      .where(and(eq(tradingPositions.botId, botId), eq(tradingPositions.status, "open")))
      .orderBy(desc(tradingPositions.createdAt));
  }

  async closePosition(
    positionId: string,
    closingOrderId: string,
    pnl: string,
    pnlPercentage: string
  ): Promise<void> {
    await db
      .update(tradingPositions)
      .set({
        status: "closed",
        closingOrderId,
        unrealizedPnl: pnl,
        unrealizedPnlPercentage: pnlPercentage,
        closedAt: new Date()
      })
      .where(eq(tradingPositions.id, positionId));
  }

  async recordPortfolioSnapshot(history: InsertPortfolioHistory): Promise<PortfolioHistory> {
    const result = await db.insert(portfolioHistory).values(history).returning();
    return result[0];
  }

  async getBotPortfolioHistory(botId: string, limit: number = 100): Promise<PortfolioHistory[]> {
    return await db
      .select()
      .from(portfolioHistory)
      .where(eq(portfolioHistory.botId, botId))
      .orderBy(desc(portfolioHistory.createdAt))
      .limit(limit);
  }
}

export const storage = new DbStorage();
