import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

// Save generated notes
export const saveNotes = mutation({
  args: {
    title: v.string(),
    subject: v.string(),
    content: v.string(),
    noteStyle: v.string(),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const noteId = await ctx.db.insert("generatedNotes", {
      userId,
      ...args,
    });

    // Record as a study session
    await ctx.db.insert("studySessions", {
      userId,
      type: "note-generation",
      subject: args.subject,
      duration: 5, // Assume 5 minutes for note generation
      metadata: {
        topic: args.title,
      },
    });

    return noteId;
  },
});

// Get user's notes
export const getUserNotes = query({
  args: { 
    subject: v.optional(v.string()),
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    if (args.subject) {
      return await ctx.db
        .query("generatedNotes")
        .withIndex("by_user_and_subject", (q) => q.eq("userId", userId).eq("subject", args.subject!))
        .order("desc")
        .take(args.limit || 10);
    } else {
      return await ctx.db
        .query("generatedNotes")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .order("desc")
        .take(args.limit || 10);
    }
  },
});

// Delete notes
export const deleteNotes = mutation({
  args: { noteId: v.id("generatedNotes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const note = await ctx.db.get(args.noteId);
    if (!note || note.userId !== userId) {
      throw new Error("Note not found or unauthorized");
    }

    await ctx.db.delete(args.noteId);
  },
});
