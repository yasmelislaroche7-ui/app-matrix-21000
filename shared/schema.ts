import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Chat messages for community hub
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }),
  username: text("username").notNull(),
  message: text("message"),
  isCreator: boolean("is_creator").notNull().default(false),
  isPoll: boolean("is_poll").notNull().default(false),
  pollId: varchar("poll_id"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Polls for community voting
export const polls = pgTable("polls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  optionA: text("option_a").notNull(),
  optionB: text("option_b").notNull(),
  creatorAddress: varchar("creator_address", { length: 42 }).notNull(),
  creatorUsername: text("creator_username").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Poll votes
export const pollVotes = pgTable("poll_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pollId: varchar("poll_id").notNull(),
  voterAddress: varchar("voter_address", { length: 42 }).notNull(),
  vote: varchar("vote", { length: 1 }).notNull(), // 'A' or 'B'
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// User reactions for community features
export const userReactions = pgTable("user_reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull().unique(),
  reactionType: varchar("reaction_type", { length: 10 }).notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// User activity tracking
export const userActivity = pgTable("user_activity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  activityType: varchar("activity_type", { length: 20 }).notNull(),
  poolId: text("pool_id").notNull(),
  amount: text("amount").notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Commission tracking - 1% deposits, 2% rewards, 1% swaps
export const commissions = pgTable("commissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  commissionType: varchar("commission_type", { length: 20 }).notNull(), // 'deposit', 'reward', 'swap'
  commissionPercentage: numeric("commission_percentage", { precision: 5, scale: 2 }).notNull(),
  originalAmount: numeric("original_amount", { precision: 20, scale: 8 }).notNull(),
  commissionAmount: numeric("commission_amount", { precision: 20, scale: 8 }).notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  poolId: text("pool_id"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Open positions for liquidity provision
export const openPositions = pgTable("open_positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  poolId: text("pool_id").notNull(),
  pair: text("pair").notNull(),
  token0Symbol: text("token0_symbol").notNull(),
  token1Symbol: text("token1_symbol").notNull(),
  minPrice: numeric("min_price", { precision: 20, scale: 8 }).notNull(),
  maxPrice: numeric("max_price", { precision: 20, scale: 8 }).notNull(),
  currentPrice: numeric("current_price", { precision: 20, scale: 8 }).notNull(),
  amount0: numeric("amount0", { precision: 20, scale: 8 }).notNull(),
  amount1: numeric("amount1", { precision: 20, scale: 8 }).notNull(),
  totalValue: numeric("total_value", { precision: 20, scale: 8 }).notNull(),
  inRange: boolean("in_range").notNull().default(true),
  feeTier: numeric("fee_tier", { precision: 5, scale: 2 }).notNull(),
  feesAccumulated: numeric("fees_accumulated", { precision: 20, scale: 8 }).notNull().default('0'),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Emergency refunds - for returning user funds during pause/attack
export const emergencyRefunds = pgTable("emergency_refunds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  positionId: varchar("position_id"),
  refundType: varchar("refund_type", { length: 20 }).notNull(), // 'position', 'pending_rewards'
  amount0: numeric("amount0", { precision: 20, scale: 8 }).notNull().default('0'),
  amount1: numeric("amount1", { precision: 20, scale: 8 }).notNull().default('0'),
  pendingRewards: numeric("pending_rewards", { precision: 20, scale: 8 }).notNull().default('0'),
  status: varchar("status", { length: 20 }).notNull().default('pending'), // 'pending', 'completed', 'failed'
  transactionHash: varchar("transaction_hash"),
  triggeredByOwner: varchar("triggered_by_owner", { length: 42 }).notNull(),
  emergencyReason: text("emergency_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Transaction Records - complete audit trail for deposits, withdrawals, and reward claims
export const transactionRecords = pgTable("transaction_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull(),
  positionId: varchar("position_id").notNull(),
  transactionType: varchar("transaction_type", { length: 20 }).notNull(), // 'deposit', 'withdraw', 'claim_reward'
  poolId: text("pool_id").notNull(),
  pair: text("pair").notNull(),
  // Deposit details
  depositAmount0: numeric("deposit_amount0", { precision: 20, scale: 8 }).default('0'),
  depositAmount1: numeric("deposit_amount1", { precision: 20, scale: 8 }).default('0'),
  depositCommission0: numeric("deposit_commission0", { precision: 20, scale: 8 }).default('0'),
  depositCommission1: numeric("deposit_commission1", { precision: 20, scale: 8 }).default('0'),
  // Withdrawal details
  withdrawPercentage: numeric("withdraw_percentage", { precision: 5, scale: 2 }).default('0'),
  withdrawAmount0: numeric("withdraw_amount0", { precision: 20, scale: 8 }).default('0'),
  withdrawAmount1: numeric("withdraw_amount1", { precision: 20, scale: 8 }).default('0'),
  // Reward claim details
  claimedFeesAmount: numeric("claimed_fees_amount", { precision: 20, scale: 8 }).default('0'),
  claimedFeesCommission: numeric("claimed_fees_commission", { precision: 20, scale: 8 }).default('0'),
  claimedFeesNet: numeric("claimed_fees_net", { precision: 20, scale: 8 }).default('0'),
  // Transaction metadata
  status: varchar("status", { length: 20 }).notNull().default('confirmed'), // 'pending', 'confirmed', 'failed'
  transactionHash: varchar("transaction_hash"),
  blockNumber: integer("block_number"),
  gasUsed: numeric("gas_used", { precision: 20, scale: 8 }),
  gasCost: numeric("gas_cost", { precision: 20, scale: 8 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  confirmedAt: timestamp("confirmed_at"),
});

// Trading bots configuration with AI automation
export const tradingBots = pgTable("trading_bots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botName: text("bot_name").notNull(),
  botType: varchar("bot_type", { length: 50 }).notNull(), // 'liquidity_pool_v3'
  poolId: text("pool_id").notNull(),
  pair: text("pair").notNull(),
  isActive: boolean("is_active").notNull().default(false),
  aiStrategy: text("ai_strategy").notNull(), // AI strategy description/config
  strategyDescription: text("strategy_description"),
  profitLoss: numeric("profit_loss", { precision: 20, scale: 8 }).notNull().default('0'),
  totalTrades: integer("total_trades").notNull().default(0),
  winRate: numeric("win_rate", { precision: 5, scale: 2 }).notNull().default('0'),
  apy: numeric("apy", { precision: 8, scale: 2 }).notNull().default('0'),
  allocatedAmount: numeric("allocated_amount", { precision: 20, scale: 8 }).notNull(),
  currentValue: numeric("current_value", { precision: 20, scale: 8 }).notNull(),
  minPrice: numeric("min_price", { precision: 20, scale: 8 }).notNull(),
  maxPrice: numeric("max_price", { precision: 20, scale: 8 }).notNull(),
  rebalanceFrequency: varchar("rebalance_frequency", { length: 20 }).default('hourly'), // hourly, daily, weekly
  aiRecommendation: text("ai_recommendation"),
  lastExecuted: timestamp("last_executed"),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User subscriptions for premium features
export const userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: varchar("wallet_address", { length: 42 }).notNull().unique(),
  subscriptionType: varchar("subscription_type", { length: 20 }).notNull().default('free'), // 'free', 'premium'
  botUpgrades: text("bot_upgrades").array().default(sql`ARRAY[]::text[]`), // Array of bot IDs with upgrades: ['1:volatile', '2:aggressive']
  totalWldPaid: numeric("total_wld_paid", { precision: 20, scale: 8 }).notNull().default('0'),
  isPermanent: boolean("is_permanent").notNull().default(false), // True if paid 1 WLD permanently
  transactionHash: varchar("transaction_hash"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Insert schemas
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
});

export const insertPollSchema = createInsertSchema(polls).omit({
  id: true,
  timestamp: true,
});

export const insertPollVoteSchema = createInsertSchema(pollVotes).omit({
  id: true,
  timestamp: true,
});

export const insertUserReactionSchema = createInsertSchema(userReactions).omit({
  id: true,
  timestamp: true,
});

export const insertUserActivitySchema = createInsertSchema(userActivity).omit({
  id: true,
  timestamp: true,
});

export const insertCommissionSchema = createInsertSchema(commissions).omit({
  id: true,
  timestamp: true,
});

export const insertOpenPositionSchema = createInsertSchema(openPositions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmergencyRefundSchema = createInsertSchema(emergencyRefunds).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertTransactionRecordSchema = createInsertSchema(transactionRecords).omit({
  id: true,
  createdAt: true,
  confirmedAt: true,
});

export const insertTradingBotSchema = createInsertSchema(tradingBots).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export type InsertPoll = z.infer<typeof insertPollSchema>;
export type Poll = typeof polls.$inferSelect;

export type InsertPollVote = z.infer<typeof insertPollVoteSchema>;
export type PollVote = typeof pollVotes.$inferSelect;

export type InsertUserReaction = z.infer<typeof insertUserReactionSchema>;
export type UserReaction = typeof userReactions.$inferSelect;

export type InsertUserActivity = z.infer<typeof insertUserActivitySchema>;
export type UserActivity = typeof userActivity.$inferSelect;

export type InsertCommission = z.infer<typeof insertCommissionSchema>;
export type Commission = typeof commissions.$inferSelect;

export type InsertOpenPosition = z.infer<typeof insertOpenPositionSchema>;
export type OpenPosition = typeof openPositions.$inferSelect;

export type InsertEmergencyRefund = z.infer<typeof insertEmergencyRefundSchema>;
export type EmergencyRefund = typeof emergencyRefunds.$inferSelect;

export type InsertTransactionRecord = z.infer<typeof insertTransactionRecordSchema>;
export type TransactionRecord = typeof transactionRecords.$inferSelect;

export type InsertTradingBot = z.infer<typeof insertTradingBotSchema>;
export type TradingBot = typeof tradingBots.$inferSelect;

export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;
export type UserSubscription = typeof userSubscriptions.$inferSelect;
