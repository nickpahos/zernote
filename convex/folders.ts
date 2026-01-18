import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: { category: v.union(v.literal("personal"), v.literal("business")) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("folders")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .collect();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    category: v.union(v.literal("personal"), v.literal("business")),
    parentId: v.optional(v.id("folders")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("folders", {
      name: args.name,
      category: args.category,
      parentId: args.parentId,
      createdAt: Date.now(),
    });
  },
});

export const rename = mutation({
  args: {
    id: v.id("folders"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { name: args.name });
  },
});

export const remove = mutation({
  args: { id: v.id("folders") },
  handler: async (ctx, args) => {
    // Delete all notes in this folder
    const notes = await ctx.db
      .query("notes")
      .withIndex("by_folder", (q) => q.eq("folderId", args.id))
      .collect();
    for (const note of notes) {
      await ctx.db.delete(note._id);
    }

    // Delete all subfolders recursively
    const subfolders = await ctx.db
      .query("folders")
      .withIndex("by_parent", (q) => q.eq("parentId", args.id))
      .collect();
    for (const subfolder of subfolders) {
      await ctx.db.delete(subfolder._id);
    }

    await ctx.db.delete(args.id);
  },
});
