import {
  type TradingBot,
  type InsertTradingBot,
  type TradingOrder,
  type InsertTradingOrder,
  type AiMarketAnalysis,
  type InsertAiMarketAnalysis,
  type TradingPosition,
  type InsertTradingPosition,
  type PortfolioHistory,
  type InsertPortfolioHistory,
  tradingBots,
  tradingOrders,
  aiMarketAnalysis,
  tradingPositions,
  portfolioHistory
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Trading Bot operations
  createTradingBot(bot: InsertTradingBot): Promise<TradingBot>;
  getUserBots(walletAddress: string): Promise<TradingBot[]>;
  getBotById(botId: string): Promise<TradingBot | undefined>;
  updateBotStatus(botId: string, status: string): Promise<TradingBot>;
  updateBotBalance(botId: string, balance: string, profitLoss: string): Promise<void>;

  // Trading Order operations
  createTradingOrder(order: InsertTradingOrder): Promise<TradingOrder>;
  getBotOrders(botId: string, limit?: number): Promise<TradingOrder[]>;
  updateOrderStatus(orderId: string, status: string, amountOut?: string, executionPrice?: string): Promise<TradingOrder>;

  // AI Analysis operations
  createAiAnalysis(analysis: InsertAiMarketAnalysis): Promise<AiMarketAnalysis>;
  getLatestAnalysis(botId: string): Promise<AiMarketAnalysis | undefined>;
  getBotAnalysisHistory(botId: string, limit?: number): Promise<AiMarketAnalysis[]>;

  // Trading Position operations
  createPosition(position: InsertTradingPosition): Promise<TradingPosition>;
  getBotOpenPositions(botId: string): Promise<TradingPosition[]>;
  closePosition(positionId: string, closingOrderId: string, pnl: string, pnlPercentage: string): Promise<void>;

  // Portfolio History operations
  recordPortfolioSnapshot(history: InsertPortfolioHistory): Promise<PortfolioHistory>;
  getBotPortfolioHistory(botId: string, limit?: number): Promise<PortfolioHistory[]>;
}

export class DbStorage implements IStorage {
  async createTradingBot(bot: InsertTradingBot): Promise<TradingBot> {
    const result = await db.insert(tradingBots).values(bot).returning();
    return result[0];
  }

  async getUserBots(walletAddress: string): Promise<TradingBot[]> {
    return await db
      .select()
      .from(tradingBots)
      .where(eq(tradingBots.walletAddress, walletAddress))
      .orderBy(desc(tradingBots.createdAt));
  }

  async getBotById(botId: string): Promise<TradingBot | undefined> {
    const result = await db
      .select()
      .from(tradingBots)
      .where(eq(tradingBots.id, botId));
    return result[0];
  }

  async updateBotStatus(botId: string, status: string): Promise<TradingBot> {
    const result = await db
      .update(tradingBots)
      .set({ status, updatedAt: new Date() })
      .where(eq(tradingBots.id, botId))
      .returning();
    return result[0];
  }

  async updateBotBalance(botId: string, balance: string, profitLoss: string): Promise<void> {
    await db
      .update(tradingBots)
      .set({
        currentBalance: balance,
        profitLoss: profitLoss,
        profitLossPercentage: profitLoss, // Will be calculated properly on frontend
        updatedAt: new Date()
      })
      .where(eq(tradingBots.id, botId));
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

  async updateOrderStatus(
    orderId: string,
    status: string,
    amountOut?: string,
    executionPrice?: string
  ): Promise<TradingOrder> {
    const updates: any = {
      status,
      executedAt: new Date()
    };
    if (amountOut) updates.amountOut = amountOut;
    if (executionPrice) updates.executionPrice = executionPrice;

    const result = await db
      .update(tradingOrders)
      .set(updates)
      .where(eq(tradingOrders.id, orderId))
      .returning();
    return result[0];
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
