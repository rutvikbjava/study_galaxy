import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

// Record a study session
export const recordSession = mutation({
  args: {
    type: v.union(v.literal("ai-tutor"), v.literal("practice-test"), v.literal("timed-challenge"), v.literal("note-generation")),
    subject: v.string(),
    duration: v.number(),
    score: v.optional(v.number()),
    metadata: v.object({
      questionsAnswered: v.optional(v.number()),
      correctAnswers: v.optional(v.number()),
      difficulty: v.optional(v.string()),
      topic: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Record the session
    await ctx.db.insert("studySessions", {
      userId,
      ...args,
    });

    // Update user profile stats
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (profile) {
      const newTotalSessions = profile.totalSessions + 1;
      const newTotalHours = profile.totalStudyHours + (args.duration / 60);
      
      // Calculate new average score if score is provided
      let newAverageScore = profile.averageScore;
      if (args.score !== undefined) {
        const sessionsWithScores = await ctx.db
          .query("studySessions")
          .withIndex("by_user", (q) => q.eq("userId", userId))
          .filter((q) => q.neq(q.field("score"), undefined))
          .collect();
        
        const totalScore = sessionsWithScores.reduce((sum, session) => sum + (session.score || 0), 0) + args.score;
        newAverageScore = Math.round(totalScore / (sessionsWithScores.length + 1));
      }

      await ctx.db.patch(profile._id, {
        totalSessions: newTotalSessions,
        totalStudyHours: newTotalHours,
        averageScore: newAverageScore,
      });
    }
  },
});

// Get recent study sessions
export const getRecentSessions = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("studySessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(args.limit || 10);
  },
});

// Get sessions by type
export const getSessionsByType = query({
  args: { 
    type: v.union(v.literal("ai-tutor"), v.literal("practice-test"), v.literal("timed-challenge"), v.literal("note-generation")),
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("studySessions")
      .withIndex("by_user_and_type", (q) => q.eq("userId", userId).eq("type", args.type))
      .order("desc")
      .take(args.limit || 10);
  },
});
