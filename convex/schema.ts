import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  folders: defineTable({
    name: v.string(),
    parentId: v.optional(v.id("folders")),
    category: v.union(v.literal("personal"), v.literal("business")),
    createdAt: v.number(),
  })
    .index("by_category", ["category"])
    .index("by_parent", ["parentId"]),

  notes: defineTable({
    title: v.string(),
    content: v.string(),
    folderId: v.optional(v.id("folders")),
    category: v.union(v.literal("personal"), v.literal("business")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_category", ["category"])
    .index("by_folder", ["folderId"]),
});
