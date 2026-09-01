import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import type { MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel.d.ts";

async function requireUser(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });
  const user = await ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
    .unique();
  if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });
  return user;
}

const CONTENT_TYPE_VALIDATOR = v.union(
  v.literal("gbp_post"),
  v.literal("review_response"),
  v.literal("landing_page_idea"),
  v.literal("faq"),
  v.literal("social_media"),
  v.literal("blog_idea"),
  v.literal("seo_title"),
  v.literal("meta_description"),
  v.literal("content_brief"),
);

export const getContentByType = query({
  args: {
    contentType: CONTENT_TYPE_VALIDATOR,
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();
    if (!user) return null;
    return await ctx.db
      .query("generatedContent")
      .withIndex("by_user_and_type", (q) =>
        q.eq("userId", user._id).eq("contentType", args.contentType),
      )
      .collect();
  },
});

export const getAllContentForUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();
    if (!user) return null;
    return await ctx.db
      .query("generatedContent")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
  },
});

export const updateEditedContent = mutation({
  args: {
    id: v.id("generatedContent"),
    editedContent: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const doc = await ctx.db.get("generatedContent", args.id);
    if (!doc || doc.userId !== user._id) {
      throw new ConvexError({ message: "Not found", code: "NOT_FOUND" });
    }
    await ctx.db.patch("generatedContent", args.id, { editedContent: args.editedContent });
  },
});

// Internal mutation called from the Node.js action
export const upsertGeneratedContent = internalMutation({
  args: {
    userId: v.id("users"),
    contentType: CONTENT_TYPE_VALIDATOR,
    businessName: v.string(),
    items: v.array(v.object({ title: v.string(), content: v.string() })),
  },
  handler: async (ctx: MutationCtx, args) => {
    // Delete existing items of this type for the user
    const existing = await ctx.db
      .query("generatedContent")
      .withIndex("by_user_and_type", (q) =>
        q.eq("userId", args.userId).eq("contentType", args.contentType),
      )
      .collect();
    for (const doc of existing) {
      await ctx.db.delete("generatedContent", doc._id);
    }
    // Insert new items
    const ids: Id<"generatedContent">[] = [];
    for (const item of args.items) {
      const id = await ctx.db.insert("generatedContent", {
        userId: args.userId,
        contentType: args.contentType,
        businessName: args.businessName,
        title: item.title,
        content: item.content,
      });
      ids.push(id);
    }
    return ids;
  },
});
