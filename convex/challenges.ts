import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

// Save challenge result
export const saveChallengeResult = mutation({
  args: {
    mode: v.string(),
    score: v.number(),
    accuracy: v.number(),
    bestStreak: v.number(),
    questionsPerMinute: v.number(),
    timeLimit: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    await ctx.db.insert("challengeResults", {
      userId,
      ...args,
    });

    // Also record as a study session
    await ctx.db.insert("studySessions", {
      userId,
      type: "timed-challenge",
      subject: "Mixed",
      duration: Math.round(args.timeLimit / 60), // convert to minutes
      score: args.accuracy,
      metadata: {
        questionsAnswered: Math.round(args.questionsPerMinute * (args.timeLimit / 60)),
        correctAnswers: Math.round((args.questionsPerMinute * (args.timeLimit / 60)) * (args.accuracy / 100)),
        difficulty: args.mode,
      },
    });
  },
});

// Get best scores by mode
export const getBestScoresByMode = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return {};

    const allResults = await ctx.db
      .query("challengeResults")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const bestScores: Record<string, number> = {};
    allResults.forEach(result => {
      if (!bestScores[result.mode] || result.score > bestScores[result.mode]) {
        bestScores[result.mode] = result.score;
      }
    });

    return bestScores;
  },
});

// Get challenge statistics
export const getChallengeStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const results = await ctx.db
      .query("challengeResults")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (results.length === 0) {
      return {
        gamesPlayed: 0,
        averageScore: 0,
        bestStreak: 0,
        averageAccuracy: 0,
      };
    }

    const totalScore = results.reduce((sum, r) => sum + r.score, 0);
    const totalAccuracy = results.reduce((sum, r) => sum + r.accuracy, 0);
    const bestStreak = Math.max(...results.map(r => r.bestStreak));

    return {
      gamesPlayed: results.length,
      averageScore: Math.round(totalScore / results.length * 10) / 10,
      bestStreak,
      averageAccuracy: Math.round(totalAccuracy / results.length),
    };
  },
});
