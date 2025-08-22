import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

// Check and award achievements
export const checkAchievements = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) return;

    const existingAchievements = await ctx.db
      .query("achievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const earnedIds = new Set(existingAchievements.map(a => a.achievementId));
    const newAchievements = [];

    // Study Streak Master - 7 days in a row
    if (profile.studyStreak >= 7 && !earnedIds.has("streak_master")) {
      newAchievements.push({
        achievementId: "streak_master",
        title: "Study Streak Master",
        description: "7 days in a row",
        icon: "🔥",
      });
    }

    // Math Wizard - 90%+ average in Math
    const mathResults = await ctx.db
      .query("testResults")
      .withIndex("by_user_and_subject", (q) => q.eq("userId", userId).eq("subject", "Mathematics"))
      .collect();

    if (mathResults.length > 0) {
      const avgMathScore = mathResults.reduce((sum, r) => sum + r.score, 0) / mathResults.length;
      if (avgMathScore >= 90 && !earnedIds.has("math_wizard")) {
        newAchievements.push({
          achievementId: "math_wizard",
          title: "Math Wizard",
          description: "90%+ average in Math",
          icon: "🧙‍♂️",
        });
      }
    }

    // Knowledge Seeker - Study 5 different subjects
    const subjects = await ctx.db
      .query("studySessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const uniqueSubjects = new Set(subjects.map(s => s.subject));
    if (uniqueSubjects.size >= 5 && !earnedIds.has("knowledge_seeker")) {
      newAchievements.push({
        achievementId: "knowledge_seeker",
        title: "Knowledge Seeker",
        description: "Study 5 different subjects",
        icon: "🎓",
      });
    }

    // Speed Demon - Complete 10 timed challenges
    const challenges = await ctx.db
      .query("challengeResults")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (challenges.length >= 10 && !earnedIds.has("speed_demon")) {
      newAchievements.push({
        achievementId: "speed_demon",
        title: "Speed Demon",
        description: "Complete 10 timed challenges",
        icon: "⚡",
      });
    }

    // Perfect Score - Get 100% on any test
    const perfectScores = await ctx.db
      .query("testResults")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("score"), 100))
      .collect();

    if (perfectScores.length > 0 && !earnedIds.has("perfect_score")) {
      newAchievements.push({
        achievementId: "perfect_score",
        title: "Perfect Score",
        description: "Get 100% on any test",
        icon: "💯",
      });
    }

    // Save new achievements
    for (const achievement of newAchievements) {
      await ctx.db.insert("achievements", {
        userId,
        ...achievement,
        earnedAt: Date.now(),
      });
    }

    return newAchievements;
  },
});

// Get user achievements
export const getUserAchievements = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("achievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});
