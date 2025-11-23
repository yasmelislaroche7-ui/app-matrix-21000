import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Trading Pairs - Predefined by the system
export const TRADING_PAIRS = ["USDC/ETH", "USDC/WBTC", "USDC/WETH", "USDC/WLD", "USDC/SUSHI"];

// Trading Bots - Simplified, no configuration needed
export const tradingBots = pgTable("trading_bots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("active"), // 'active', 'paused'
  depositedAmount: numeric("deposited_amount", { precision: 20, scale: 8 }).notNull().default("0"),
  currentBalance: numeric("current_balance", { precision: 20, scale: 8 }).notNull().default("0"),
  totalRewards: numeric("total_rewards", { precision: 20, scale: 8 }).notNull().default("0"),
  profitLoss: numeric("profit_loss", { precision: 20, scale: 8 }).default("0"),
  profitLossPercentage: numeric("profit_loss_percentage", { precision: 10, scale: 2 }).default("0"),
  totalTrades: integer("total_trades").default(0),
  winRate: numeric("win_rate", { precision: 5, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User Transactions - Deposits, Withdrawals, Rewards
export const userTransactions = pgTable("user_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'deposit', 'withdraw', 'reward_claim'
  amount: numeric("amount", { precision: 20, scale: 8 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // 'pending', 'completed', 'failed'
  txHash: varchar("tx_hash", { length: 100 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Trading Orders
export const tradingOrders = pgTable("trading_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
  orderId: varchar("order_id").notNull(),
  orderType: varchar("order_type", { length: 20 }).notNull(),
  tokenIn: varchar("token_in", { length: 50 }).notNull(),
  tokenOut: varchar("token_out", { length: 50 }).notNull(),
  amountIn: numeric("amount_in", { precision: 20, scale: 8 }).notNull(),
  amountOut: numeric("amount_out", { precision: 20, scale: 8 }),
  executionPrice: numeric("execution_price", { precision: 20, scale: 8 }),
  status: varchar("status", { length: 20 }).notNull(),
  aiSignalStrength: numeric("ai_signal_strength", { precision: 5, scale: 2 }),
  profitLoss: numeric("profit_loss", { precision: 20, scale: 8 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  executedAt: timestamp("executed_at"),
});

// AI Market Analysis
export const aiMarketAnalysis = pgTable("ai_market_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
  tradingPair: varchar("trading_pair", { length: 50 }).notNull(),
  marketTrend: varchar("market_trend", { length: 20 }).notNull(),
  sentimentScore: numeric("sentiment_score", { precision: 5, scale: 2 }).notNull(),
  momentum: numeric("momentum", { precision: 10, scale: 2 }).notNull(),
  volatility: numeric("volatility", { precision: 10, scale: 2 }).notNull(),
  supportLevel: numeric("support_level", { precision: 20, scale: 8 }),
  resistanceLevel: numeric("resistance_level", { precision: 20, scale: 8 }),
  recommendation: varchar("recommendation", { length: 20 }).notNull(),
  confidence: numeric("confidence", { precision: 5, scale: 2 }).notNull(),
  analysis: text("analysis"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Trading Positions
export const tradingPositions = pgTable("trading_positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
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

// Portfolio History
export const portfolioHistory = pgTable("portfolio_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
  totalValue: numeric("total_value", { precision: 20, scale: 8 }).notNull(),
  usedCapital: numeric("used_capital", { precision: 20, scale: 8 }).notNull(),
  availableCapital: numeric("available_capital", { precision: 20, scale: 8 }).notNull(),
  totalTrades: integer("total_trades").default(0),
  winRate: numeric("win_rate", { precision: 5, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertTradingBotSchema = createInsertSchema(tradingBots).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserTransactionSchema = createInsertSchema(userTransactions).omit({ id: true, createdAt: true, completedAt: true });
export const insertTradingOrderSchema = createInsertSchema(tradingOrders).omit({ id: true, createdAt: true, executedAt: true });
export const insertAiMarketAnalysisSchema = createInsertSchema(aiMarketAnalysis).omit({ id: true, createdAt: true });
export const insertTradingPositionSchema = createInsertSchema(tradingPositions).omit({ id: true, createdAt: true, closedAt: true });
export const insertPortfolioHistorySchema = createInsertSchema(portfolioHistory).omit({ id: true, createdAt: true });

// Types
export type TradingBot = typeof tradingBots.$inferSelect;
export type InsertTradingBot = z.infer<typeof insertTradingBotSchema>;
export type UserTransaction = typeof userTransactions.$inferSelect;
export type InsertUserTransaction = z.infer<typeof insertUserTransactionSchema>;
export type TradingOrder = typeof tradingOrders.$inferSelect;
export type InsertTradingOrder = z.infer<typeof insertTradingOrderSchema>;
export type AiMarketAnalysis = typeof aiMarketAnalysis.$inferSelect;
export type InsertAiMarketAnalysis = z.infer<typeof insertAiMarketAnalysisSchema>;
export type TradingPosition = typeof tradingPositions.$inferSelect;
export type InsertTradingPosition = z.infer<typeof insertTradingPositionSchema>;
export type PortfolioHistory = typeof portfolioHistory.$inferSelect;
export type InsertPortfolioHistory = z.infer<typeof insertPortfolioHistorySchema>;
