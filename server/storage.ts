import { 
  type ChatMessage, 
  type InsertChatMessage,
  type UserReaction,
  type InsertUserReaction,
  type UserActivity,
  type InsertUserActivity,
  chatMessages,
  userReactions,
  userActivity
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
}

export const storage = new DbStorage();
