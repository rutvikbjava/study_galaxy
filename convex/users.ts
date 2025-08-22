import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

// Get or create user profile
export const getOrCreateProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    let profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      // Create default profile
      const profileId = await ctx.db.insert("userProfiles", {
        userId,
        studyStreak: 0,
        totalStudyHours: 0,
        totalSessions: 0,
        averageScore: 0,
        preferences: {
          favoriteSubjects: [],
          studyGoals: {
            dailyHours: 2,
            weeklyTests: 3,
          },
        },
      });
      profile = await ctx.db.get(profileId);
    }

    return profile;
  },
});

// Update user profile
export const updateProfile = mutation({
  args: {
    studyStreak: v.optional(v.number()),
    totalStudyHours: v.optional(v.number()),
    totalSessions: v.optional(v.number()),
    averageScore: v.optional(v.number()),
    preferences: v.optional(v.object({
      favoriteSubjects: v.array(v.string()),
      studyGoals: v.object({
        dailyHours: v.number(),
        weeklyTests: v.number(),
      }),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new Error("Profile not found");

    await ctx.db.patch(profile._id, args);
  },
});

// Get user statistics
export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const recentSessions = await ctx.db
      .query("studySessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(10);

    const testResults = await ctx.db
      .query("testResults")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(5);

    const challengeResults = await ctx.db
      .query("challengeResults")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(5);

    return {
      profile,
      recentSessions,
      testResults,
      challengeResults,
    };
  },
});
