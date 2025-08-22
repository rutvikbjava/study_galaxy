import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // User profiles with study preferences
  userProfiles: defineTable({
    userId: v.id("users"),
    studyStreak: v.number(),
    totalStudyHours: v.number(),
    totalSessions: v.number(),
    averageScore: v.number(),
    preferences: v.object({
      favoriteSubjects: v.array(v.string()),
      studyGoals: v.object({
        dailyHours: v.number(),
        weeklyTests: v.number(),
      }),
    }),
  }).index("by_user", ["userId"]),

  // Study sessions tracking
  studySessions: defineTable({
    userId: v.id("users"),
    type: v.union(v.literal("ai-tutor"), v.literal("practice-test"), v.literal("timed-challenge"), v.literal("note-generation")),
    subject: v.string(),
    duration: v.number(), // in minutes
    score: v.optional(v.number()), // for tests/challenges
    metadata: v.object({
      questionsAnswered: v.optional(v.number()),
      correctAnswers: v.optional(v.number()),
      difficulty: v.optional(v.string()),
      topic: v.optional(v.string()),
    }),
  }).index("by_user", ["userId"])
    .index("by_user_and_type", ["userId", "type"])
    .index("by_user_and_subject", ["userId", "subject"]),

  // Practice test results
  testResults: defineTable({
    userId: v.id("users"),
    subject: v.string(),
    difficulty: v.string(),
    totalQuestions: v.number(),
    correctAnswers: v.number(),
    timeSpent: v.number(), // in seconds
    score: v.number(), // percentage
  }).index("by_user", ["userId"])
    .index("by_user_and_subject", ["userId", "subject"]),

  // Timed challenge results
  challengeResults: defineTable({
    userId: v.id("users"),
    mode: v.string(), // lightning, sprint, marathon, blitz
    score: v.number(),
    accuracy: v.number(),
    bestStreak: v.number(),
    questionsPerMinute: v.number(),
    timeLimit: v.number(),
  }).index("by_user", ["userId"])
    .index("by_user_and_mode", ["userId", "mode"]),

  // Generated notes storage
  generatedNotes: defineTable({
    userId: v.id("users"),
    title: v.string(),
    subject: v.string(),
    content: v.string(),
    noteStyle: v.string(),
    tags: v.array(v.string()),
  }).index("by_user", ["userId"])
    .index("by_user_and_subject", ["userId", "subject"]),

  // AI tutor conversations
  tutorConversations: defineTable({
    userId: v.id("users"),
    subject: v.string(),
    messages: v.array(v.object({
      type: v.union(v.literal("user"), v.literal("ai")),
      content: v.string(),
      timestamp: v.string(),
    })),
  }).index("by_user", ["userId"])
    .index("by_user_and_subject", ["userId", "subject"]),

  // User achievements
  achievements: defineTable({
    userId: v.id("users"),
    achievementId: v.string(),
    title: v.string(),
    description: v.string(),
    icon: v.string(),
    earnedAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_user_and_achievement", ["userId", "achievementId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
