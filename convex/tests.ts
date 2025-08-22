import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

// Save test result
export const saveTestResult = mutation({
  args: {
    subject: v.string(),
    difficulty: v.string(),
    totalQuestions: v.number(),
    correctAnswers: v.number(),
    timeSpent: v.number(),
    score: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    await ctx.db.insert("testResults", {
      userId,
      ...args,
    });

    // Also record as a study session
    await ctx.db.insert("studySessions", {
      userId,
      type: "practice-test",
      subject: args.subject,
      duration: Math.round(args.timeSpent / 60), // convert to minutes
      score: args.score,
      metadata: {
        questionsAnswered: args.totalQuestions,
        correctAnswers: args.correctAnswers,
        difficulty: args.difficulty,
      },
    });
  },
});

// Get test results by subject
export const getTestResultsBySubject = query({
  args: { subject: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    if (args.subject) {
      return await ctx.db
        .query("testResults")
        .withIndex("by_user_and_subject", (q) => q.eq("userId", userId).eq("subject", args.subject!))
        .order("desc")
        .take(10);
    } else {
      return await ctx.db
        .query("testResults")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .order("desc")
        .take(10);
    }
  },
});

// Get best scores by subject
export const getBestScores = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return {};

    const allResults = await ctx.db
      .query("testResults")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const bestScores: Record<string, number> = {};
    allResults.forEach(result => {
      if (!bestScores[result.subject] || result.score > bestScores[result.subject]) {
        bestScores[result.subject] = result.score;
      }
    });

    return bestScores;
  },
});
