import { mutation, query, action } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

// Save tutor conversation
export const saveConversation = mutation({
  args: {
    subject: v.string(),
    messages: v.array(v.object({
      type: v.union(v.literal("user"), v.literal("ai")),
      content: v.string(),
      timestamp: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if conversation exists for this subject
    const existingConversation = await ctx.db
      .query("tutorConversations")
      .withIndex("by_user_and_subject", (q) => q.eq("userId", userId).eq("subject", args.subject))
      .unique();

    if (existingConversation) {
      await ctx.db.patch(existingConversation._id, {
        messages: args.messages,
      });
    } else {
      await ctx.db.insert("tutorConversations", {
        userId,
        ...args,
      });
    }

    // Record as study session (estimate 1 minute per message exchange)
    const messageExchanges = Math.ceil(args.messages.length / 2);
    await ctx.db.insert("studySessions", {
      userId,
      type: "ai-tutor",
      subject: args.subject,
      duration: messageExchanges,
      metadata: {
        topic: args.subject,
      },
    });
  },
});

// Get conversation history
export const getConversation = query({
  args: { subject: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("tutorConversations")
      .withIndex("by_user_and_subject", (q) => q.eq("userId", userId).eq("subject", args.subject))
      .unique();
  },
});

// AI-powered response generation
export const generateResponse = action({
  args: {
    question: v.string(),
    subject: v.string(),
    conversationHistory: v.array(v.object({
      type: v.union(v.literal("user"), v.literal("ai")),
      content: v.string(),
      timestamp: v.string(),
    })),
  },
  handler: async (ctx, args) => {
    // Use the Python AI API
    const response = await fetch('http://localhost:5000/api/ai-tutor', {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question: args.question,
        subject: args.subject,
        session_id: `tutor_session_${args.subject.toLowerCase().replace(/\s+/g, '_')}`
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.response;
  },
});
