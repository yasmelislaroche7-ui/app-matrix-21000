import { 
  type ChatMessage, 
  type InsertChatMessage,
  type UserReaction,
  type InsertUserReaction,
  type UserActivity,
  type InsertUserActivity,
  type Commission,
  type InsertCommission,
  type OpenPosition,
  type InsertOpenPosition,
  type EmergencyRefund,
  type InsertEmergencyRefund,
  type TransactionRecord,
  type InsertTransactionRecord,
  type TradingBot,
  type InsertTradingBot,
  chatMessages,
  userReactions,
  userActivity,
  commissions,
  openPositions,
  emergencyRefunds,
  transactionRecords,
  tradingBots
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Chat operations
  getChatMessages(limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Reaction operations
  getUserReaction(walletAddress: string): Promise<UserReaction | undefined>;
  upsertUserReaction(reaction: InsertUserReaction): Promise<UserReaction>;
  getReactionCounts(): Promise<{ likes: number; dislikes: number }>;
  
  // Activity operations
  createUserActivity(activity: InsertUserActivity): Promise<UserActivity>;
  getUserActivities(walletAddress: string, limit?: number): Promise<UserActivity[]>;
  
  // Commission operations
  createCommission(commission: InsertCommission): Promise<Commission>;
  getUserCommissions(walletAddress: string, limit?: number): Promise<Commission[]>;
  getTotalCommissionsByType(): Promise<{ deposits: string; rewards: string; swaps: string }>;
  
  // Open positions operations
  createOpenPosition(position: InsertOpenPosition): Promise<OpenPosition>;
  getUserOpenPositions(walletAddress: string): Promise<OpenPosition[]>;
  getAllOpenPositions(): Promise<OpenPosition[]>;
  getOpenPosition(positionId: string): Promise<OpenPosition | undefined>;
  updateOpenPosition(positionId: string, updates: Partial<InsertOpenPosition>): Promise<OpenPosition>;
  closeOpenPosition(positionId: string): Promise<void>;
  
  // Emergency refund operations
  createEmergencyRefund(refund: InsertEmergencyRefund): Promise<EmergencyRefund>;
  getPendingEmergencyRefunds(): Promise<EmergencyRefund[]>;
  updateEmergencyRefundStatus(refundId: string, status: string, transactionHash?: string): Promise<EmergencyRefund>;
  getUserEmergencyRefunds(walletAddress: string): Promise<EmergencyRefund[]>;
  
  // Transaction record operations (complete audit trail)
  createTransactionRecord(record: InsertTransactionRecord): Promise<TransactionRecord>;
  getUserTransactionHistory(walletAddress: string, limit?: number): Promise<TransactionRecord[]>;
  getPositionTransactionHistory(positionId: string, limit?: number): Promise<TransactionRecord[]>;
  updateTransactionRecordStatus(recordId: string, status: string, transactionHash?: string): Promise<TransactionRecord>;
  getAllTransactionRecords(limit?: number): Promise<TransactionRecord[]>;
  
  // Trading bots operations
  createTradingBot(bot: InsertTradingBot): Promise<TradingBot>;
  getAllTradingBots(): Promise<TradingBot[]>;
  getTradingBot(botId: string): Promise<TradingBot | undefined>;
  updateTradingBot(botId: string, updates: Partial<InsertTradingBot>): Promise<TradingBot>;
  deleteTradingBot(botId: string): Promise<void>;
  toggleTradingBot(botId: string, isActive: boolean): Promise<TradingBot>;
}

export class DbStorage implements IStorage {
  async getChatMessages(limit: number = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .orderBy(desc(chatMessages.timestamp))
      .limit(limit);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getUserReaction(walletAddress: string): Promise<UserReaction | undefined> {
    const [reaction] = await db
      .select()
      .from(userReactions)
      .where(eq(userReactions.walletAddress, walletAddress))
      .limit(1);
    return reaction;
  }

  async upsertUserReaction(reaction: InsertUserReaction): Promise<UserReaction> {
    const existing = await this.getUserReaction(reaction.walletAddress);
    
    if (existing) {
      const [updated] = await db
        .update(userReactions)
        .set({ reactionType: reaction.reactionType, timestamp: new Date() })
        .where(eq(userReactions.walletAddress, reaction.walletAddress))
        .returning();
      return updated;
    } else {
      const [newReaction] = await db
        .insert(userReactions)
        .values(reaction)
        .returning();
      return newReaction;
    }
  }

  async getReactionCounts(): Promise<{ likes: number; dislikes: number }> {
    const reactions = await db.select().from(userReactions);
    const likes = reactions.filter((r: UserReaction) => r.reactionType === 'like').length;
    const dislikes = reactions.filter((r: UserReaction) => r.reactionType === 'dislike').length;
    return { likes, dislikes };
  }

  async createUserActivity(activity: InsertUserActivity): Promise<UserActivity> {
    const [newActivity] = await db
      .insert(userActivity)
      .values(activity)
      .returning();
    return newActivity;
  }

  async getUserActivities(walletAddress: string, limit: number = 20): Promise<UserActivity[]> {
    return await db
      .select()
      .from(userActivity)
      .where(eq(userActivity.walletAddress, walletAddress))
      .orderBy(desc(userActivity.timestamp))
      .limit(limit);
  }

  async createCommission(commission: InsertCommission): Promise<Commission> {
    const [newCommission] = await db
      .insert(commissions)
      .values(commission)
      .returning();
    return newCommission;
  }

  async getUserCommissions(walletAddress: string, limit: number = 50): Promise<Commission[]> {
    return await db
      .select()
      .from(commissions)
      .where(eq(commissions.walletAddress, walletAddress))
      .orderBy(desc(commissions.timestamp))
      .limit(limit);
  }

  async getTotalCommissionsByType(): Promise<{ deposits: string; rewards: string; swaps: string }> {
    const allCommissions = await db.select().from(commissions);
    
    const deposits = allCommissions
      .filter((c: Commission) => c.commissionType === 'deposit')
      .reduce((sum: number, c: Commission) => sum + parseFloat(c.commissionAmount.toString()), 0);
    
    const rewards = allCommissions
      .filter((c: Commission) => c.commissionType === 'reward')
      .reduce((sum: number, c: Commission) => sum + parseFloat(c.commissionAmount.toString()), 0);
    
    const swaps = allCommissions
      .filter((c: Commission) => c.commissionType === 'swap')
      .reduce((sum: number, c: Commission) => sum + parseFloat(c.commissionAmount.toString()), 0);
    
    return {
      deposits: deposits.toFixed(8),
      rewards: rewards.toFixed(8),
      swaps: swaps.toFixed(8)
    };
  }

  async createOpenPosition(position: InsertOpenPosition): Promise<OpenPosition> {
    const [newPosition] = await db
      .insert(openPositions)
      .values(position)
      .returning();
    return newPosition;
  }

  async getUserOpenPositions(walletAddress: string): Promise<OpenPosition[]> {
    return await db
      .select()
      .from(openPositions)
      .where(eq(openPositions.walletAddress, walletAddress))
      .orderBy(desc(openPositions.createdAt));
  }

  async getAllOpenPositions(): Promise<OpenPosition[]> {
    return await db
      .select()
      .from(openPositions)
      .orderBy(desc(openPositions.createdAt));
  }

  async getOpenPosition(positionId: string): Promise<OpenPosition | undefined> {
    const [position] = await db
      .select()
      .from(openPositions)
      .where(eq(openPositions.id, positionId))
      .limit(1);
    return position;
  }

  async updateOpenPosition(positionId: string, updates: Partial<InsertOpenPosition>): Promise<OpenPosition> {
    const [updated] = await db
      .update(openPositions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(openPositions.id, positionId))
      .returning();
    return updated;
  }

  async closeOpenPosition(positionId: string): Promise<void> {
    await db
      .delete(openPositions)
      .where(eq(openPositions.id, positionId));
  }

  async createEmergencyRefund(refund: InsertEmergencyRefund): Promise<EmergencyRefund> {
    const [newRefund] = await db
      .insert(emergencyRefunds)
      .values(refund)
      .returning();
    return newRefund;
  }

  async getPendingEmergencyRefunds(): Promise<EmergencyRefund[]> {
    return await db
      .select()
      .from(emergencyRefunds)
      .where(eq(emergencyRefunds.status, 'pending'))
      .orderBy(desc(emergencyRefunds.createdAt));
  }

  async updateEmergencyRefundStatus(refundId: string, status: string, transactionHash?: string): Promise<EmergencyRefund> {
    const [updated] = await db
      .update(emergencyRefunds)
      .set({
        status,
        transactionHash,
        completedAt: status === 'completed' ? new Date() : undefined
      })
      .where(eq(emergencyRefunds.id, refundId))
      .returning();
    return updated;
  }

  async getUserEmergencyRefunds(walletAddress: string): Promise<EmergencyRefund[]> {
    return await db
      .select()
      .from(emergencyRefunds)
      .where(eq(emergencyRefunds.walletAddress, walletAddress))
      .orderBy(desc(emergencyRefunds.createdAt));
  }

  async createTransactionRecord(record: InsertTransactionRecord): Promise<TransactionRecord> {
    const [newRecord] = await db
      .insert(transactionRecords)
      .values(record)
      .returning();
    return newRecord;
  }

  async getUserTransactionHistory(walletAddress: string, limit: number = 100): Promise<TransactionRecord[]> {
    return await db
      .select()
      .from(transactionRecords)
      .where(eq(transactionRecords.walletAddress, walletAddress))
      .orderBy(desc(transactionRecords.createdAt))
      .limit(limit);
  }

  async getPositionTransactionHistory(positionId: string, limit: number = 50): Promise<TransactionRecord[]> {
    return await db
      .select()
      .from(transactionRecords)
      .where(eq(transactionRecords.positionId, positionId))
      .orderBy(desc(transactionRecords.createdAt))
      .limit(limit);
  }

  async updateTransactionRecordStatus(recordId: string, status: string, transactionHash?: string): Promise<TransactionRecord> {
    const [updated] = await db
      .update(transactionRecords)
      .set({
        status,
        transactionHash,
        confirmedAt: status === 'confirmed' ? new Date() : undefined
      })
      .where(eq(transactionRecords.id, recordId))
      .returning();
    return updated;
  }

  async getAllTransactionRecords(limit: number = 1000): Promise<TransactionRecord[]> {
    return await db
      .select()
      .from(transactionRecords)
      .orderBy(desc(transactionRecords.createdAt))
      .limit(limit);
  }

  async createTradingBot(bot: InsertTradingBot): Promise<TradingBot> {
    const [newBot] = await db
      .insert(tradingBots)
      .values(bot)
      .returning();
    return newBot;
  }

  async getAllTradingBots(): Promise<TradingBot[]> {
    return await db
      .select()
      .from(tradingBots)
      .orderBy(desc(tradingBots.createdAt));
  }

  async getTradingBot(botId: string): Promise<TradingBot | undefined> {
    const [bot] = await db
      .select()
      .from(tradingBots)
      .where(eq(tradingBots.id, botId))
      .limit(1);
    return bot;
  }

  async updateTradingBot(botId: string, updates: Partial<InsertTradingBot>): Promise<TradingBot> {
    const [updated] = await db
      .update(tradingBots)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tradingBots.id, botId))
      .returning();
    return updated;
  }

  async deleteTradingBot(botId: string): Promise<void> {
    await db
      .delete(tradingBots)
      .where(eq(tradingBots.id, botId));
  }

  async toggleTradingBot(botId: string, isActive: boolean): Promise<TradingBot> {
    const [updated] = await db
      .update(tradingBots)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(tradingBots.id, botId))
      .returning();
    return updated;
  }
}

export const storage = new DbStorage();
