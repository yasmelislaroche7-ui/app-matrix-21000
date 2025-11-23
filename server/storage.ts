import {
  type UserProfile,
  type InsertUserProfile,
  type InvestmentPool,
  type InsertInvestmentPool,
  type UserPoolShare,
  type InsertUserPoolShare,
  type UserTransaction,
  type InsertUserTransaction,
  type TradingOrder,
  type InsertTradingOrder,
  type TradingPosition,
  type InsertTradingPosition,
  userProfiles,
  investmentPool,
  userPoolShares,
  userTransactions,
  tradingOrders,
  tradingPositions
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { Decimal } from "decimal.js";

export interface IStorage {
  // User profile operations
  getOrCreateUserProfile(walletAddress: string): Promise<UserProfile>;
  getUserProfile(walletAddress: string): Promise<UserProfile | undefined>;
  updateUserProfile(walletAddress: string, updates: Partial<UserProfile>): Promise<void>;
  
  // Pool operations
  getOrCreatePool(): Promise<InvestmentPool>;
  updatePool(updates: Partial<InvestmentPool>): Promise<void>;
  
  // User share operations
  getUserShare(walletAddress: string): Promise<UserPoolShare | undefined>;
  getOrCreateUserShare(walletAddress: string): Promise<UserPoolShare>;
  updateUserShare(walletAddress: string, depositAmount: string, sharePercentage: string): Promise<void>;
  getAllUserShares(): Promise<UserPoolShare[]>;
  
  // Transaction operations
  createTransaction(transaction: InsertUserTransaction): Promise<UserTransaction>;
  getUserTransactions(walletAddress: string, limit?: number): Promise<UserTransaction[]>;
  completeTransaction(transactionId: string, txHash?: string): Promise<void>;
  
  // Trading operations
  createTradingOrder(order: InsertTradingOrder): Promise<TradingOrder>;
  getPoolOrders(poolId: string, limit?: number): Promise<TradingOrder[]>;
  
  // Position operations
  createPosition(position: InsertTradingPosition): Promise<TradingPosition>;
  getPoolOpenPositions(poolId: string): Promise<TradingPosition[]>;
  closePosition(positionId: string, closingOrderId: string): Promise<void>;
}

export class DbStorage implements IStorage {
  async getOrCreateUserProfile(walletAddress: string): Promise<UserProfile> {
    const existing = await this.getUserProfile(walletAddress);
    
    if (existing) {
      return existing;
    }
    
    const newProfile = await db.insert(userProfiles).values({
      walletAddress,
      isVerified: false
    }).returning();
    
    return newProfile[0];
  }

  async getUserProfile(walletAddress: string): Promise<UserProfile | undefined> {
    const result = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.walletAddress, walletAddress));
    return result[0];
  }

  async updateUserProfile(walletAddress: string, updates: Partial<UserProfile>): Promise<void> {
    await db
      .update(userProfiles)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(userProfiles.walletAddress, walletAddress));
  }

  async getOrCreatePool(): Promise<InvestmentPool> {
    const existing = await db.select().from(investmentPool).limit(1);
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    const newPool = await db.insert(investmentPool).values({
      totalCapital: "0",
      totalInvested: "0",
      totalGains: "0",
      ownerFees: "0",
      commissionFees: "0",
      userRewards: "0",
      currentValue: "0"
    }).returning();
    
    return newPool[0];
  }

  async updatePool(updates: Partial<InvestmentPool>): Promise<void> {
    const pools = await db.select().from(investmentPool).limit(1);
    if (pools.length === 0) return;
    
    await db
      .update(investmentPool)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(investmentPool.id, pools[0].id));
  }

  async getUserShare(walletAddress: string): Promise<UserPoolShare | undefined> {
    const result = await db
      .select()
      .from(userPoolShares)
      .where(eq(userPoolShares.walletAddress, walletAddress));
    return result[0];
  }

  async getOrCreateUserShare(walletAddress: string): Promise<UserPoolShare> {
    const existing = await this.getUserShare(walletAddress);
    
    if (existing) {
      return existing;
    }
    
    const newShare = await db.insert(userPoolShares).values({
      walletAddress,
      depositAmount: "0",
      sharePercentage: "0"
    }).returning();
    
    return newShare[0];
  }

  async updateUserShare(walletAddress: string, depositAmount: string, sharePercentage: string): Promise<void> {
    const existing = await this.getUserShare(walletAddress);
    
    if (existing) {
      await db
        .update(userPoolShares)
        .set({
          depositAmount,
          sharePercentage,
          updatedAt: new Date()
        })
        .where(eq(userPoolShares.walletAddress, walletAddress));
    } else {
      await db.insert(userPoolShares).values({
        walletAddress,
        depositAmount,
        sharePercentage
      });
    }
  }

  async getAllUserShares(): Promise<UserPoolShare[]> {
    return await db
      .select()
      .from(userPoolShares)
      .orderBy(desc(userPoolShares.depositAmount));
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

  async getPoolOrders(poolId: string, limit: number = 50): Promise<TradingOrder[]> {
    return await db
      .select()
      .from(tradingOrders)
      .where(eq(tradingOrders.poolId, poolId))
      .orderBy(desc(tradingOrders.createdAt))
      .limit(limit);
  }

  async createPosition(position: InsertTradingPosition): Promise<TradingPosition> {
    const result = await db.insert(tradingPositions).values(position).returning();
    return result[0];
  }

  async getPoolOpenPositions(poolId: string): Promise<TradingPosition[]> {
    return await db
      .select()
      .from(tradingPositions)
      .where(eq(tradingPositions.poolId, poolId));
  }

  async closePosition(positionId: string, closingOrderId: string): Promise<void> {
    await db
      .update(tradingPositions)
      .set({
        status: "closed",
        closingOrderId,
        closedAt: new Date()
      })
      .where(eq(tradingPositions.id, positionId));
  }
}

export const storage = new DbStorage();
