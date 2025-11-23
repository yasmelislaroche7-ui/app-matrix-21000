import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, numeric, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Trading Pairs - Predefined by the system
export const TRADING_PAIRS = ["USDC/ETH", "USDC/WBTC", "USDC/WETH", "USDC/WLD", "USDC/SUSHI"];

// User Profiles - Basic user info
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull().unique(),
  worldId: varchar("world_id", { length: 255 }),
  isVerified: boolean("is_verified").notNull().default(false),
  verificationTx: varchar("verification_tx", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Investment Pool - Shared capital for all users
export const investmentPool = pgTable("investment_pool", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalCapital: numeric("total_capital", { precision: 20, scale: 8 }).notNull().default("0"),
  totalInvested: numeric("total_invested", { precision: 20, scale: 8 }).notNull().default("0"),
  totalGains: numeric("total_gains", { precision: 20, scale: 8 }).notNull().default("0"),
  ownerFees: numeric("owner_fees", { precision: 20, scale: 8 }).notNull().default("0"),
  commissionFees: numeric("commission_fees", { precision: 20, scale: 8 }).notNull().default("0"),
  userRewards: numeric("user_rewards", { precision: 20, scale: 8 }).notNull().default("0"),
  currentValue: numeric("current_value", { precision: 20, scale: 8 }).notNull().default("0"),
  reserveBalance: numeric("reserve_balance", { precision: 20, scale: 8 }).notNull().default("0"),
  maxDrawdown: numeric("max_drawdown", { precision: 5, scale: 2 }).notNull().default("5"),
  stopLossTriggered: boolean("stop_loss_triggered").notNull().default(false),
  recoveryMode: boolean("recovery_mode").notNull().default(false),
  targetApy: numeric("target_apy", { precision: 10, scale: 2 }).notNull().default("1000"),
  tradingPair: varchar("trading_pair", { length: 50 }).notNull().default("USDC/ETH"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User Pool Shares - Track each user's share
export const userPoolShares = pgTable("user_pool_shares", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  depositAmount: numeric("deposit_amount", { precision: 20, scale: 8 }).notNull().default("0"),
  sharePercentage: numeric("share_percentage", { precision: 10, scale: 6 }).notNull().default("0"),
  claimedRewards: numeric("claimed_rewards", { precision: 20, scale: 8 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User Transactions - Deposits, Withdrawals, Rewards
export const userTransactions = pgTable("user_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'deposit', 'withdraw', 'reward_claim'
  amount: numeric("amount", { precision: 20, scale: 8 }).notNull(),
  commission: numeric("commission", { precision: 20, scale: 8 }).notNull().default("0"),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // 'pending', 'completed', 'failed'
  txHash: varchar("tx_hash", { length: 100 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Trading Orders
export const tradingOrders = pgTable("trading_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  poolId: varchar("pool_id").notNull(),
  orderId: varchar("order_id").notNull(),
  orderType: varchar("order_type", { length: 20 }).notNull(),
  tokenIn: varchar("token_in", { length: 50 }).notNull(),
  tokenOut: varchar("token_out", { length: 50 }).notNull(),
  amountIn: numeric("amount_in", { precision: 20, scale: 8 }).notNull(),
  amountOut: numeric("amount_out", { precision: 20, scale: 8 }),
  executionPrice: numeric("execution_price", { precision: 20, scale: 8 }),
  status: varchar("status", { length: 20 }).notNull(),
  profitLoss: numeric("profit_loss", { precision: 20, scale: 8 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  executedAt: timestamp("executed_at"),
});

// Trading Positions
export const tradingPositions = pgTable("trading_positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  poolId: varchar("pool_id").notNull(),
  entryOrderId: varchar("entry_order_id").notNull(),
  entryPrice: numeric("entry_price", { precision: 20, scale: 8 }).notNull(),
  entryAmount: numeric("entry_amount", { precision: 20, scale: 8 }).notNull(),
  currentPrice: numeric("current_price", { precision: 20, scale: 8 }),
  currentValue: numeric("current_value", { precision: 20, scale: 8 }),
  unrealizedPnl: numeric("unrealized_pnl", { precision: 20, scale: 8 }),
  unrealizedPnlPercentage: numeric("unrealized_pnl_percentage", { precision: 10, scale: 2 }),
  status: varchar("status", { length: 20 }).notNull().default("open"),
  closingOrderId: varchar("closing_order_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  closedAt: timestamp("closed_at"),
});

// Insert schemas
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true, createdAt: true, updatedAt: true });
export const insertInvestmentPoolSchema = createInsertSchema(investmentPool).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserPoolShareSchema = createInsertSchema(userPoolShares).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserTransactionSchema = createInsertSchema(userTransactions).omit({ id: true, createdAt: true, completedAt: true });
export const insertTradingOrderSchema = createInsertSchema(tradingOrders).omit({ id: true, createdAt: true, executedAt: true });
export const insertTradingPositionSchema = createInsertSchema(tradingPositions).omit({ id: true, createdAt: true, closedAt: true });

// Types
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type InvestmentPool = typeof investmentPool.$inferSelect;
export type InsertInvestmentPool = z.infer<typeof insertInvestmentPoolSchema>;
export type UserPoolShare = typeof userPoolShares.$inferSelect;
export type InsertUserPoolShare = z.infer<typeof insertUserPoolShareSchema>;
export type UserTransaction = typeof userTransactions.$inferSelect;
export type InsertUserTransaction = z.infer<typeof insertUserTransactionSchema>;
export type TradingOrder = typeof tradingOrders.$inferSelect;
export type InsertTradingOrder = z.infer<typeof insertTradingOrderSchema>;
export type TradingPosition = typeof tradingPositions.$inferSelect;
export type InsertTradingPosition = z.infer<typeof insertTradingPositionSchema>;
