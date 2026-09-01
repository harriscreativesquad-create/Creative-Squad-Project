import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import type { MutationCtx, QueryCtx } from "./_generated/server";

async function requireUserQuery(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  return ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
    .unique();
}

async function requireUserMutation(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });
  const user = await ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
    .unique();
  if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });
  return user;
}

export const getMyReviews = query({
  args: {
    ratingFilter: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireUserQuery(ctx);
    if (!user) return [];
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
    if (args.ratingFilter !== undefined) {
      return reviews.filter((r) => r.rating === args.ratingFilter);
    }
    return reviews;
  },
});

export const addReview = mutation({
  args: {
    reviewerName: v.string(),
    rating: v.number(),
    text: v.string(),
    source: v.string(),
    reviewDate: v.string(),
    businessId: v.optional(v.id("businesses")),
  },
  handler: async (ctx, args) => {
    const user = await requireUserMutation(ctx);
    // Simple sentiment detection based on rating
    const sentiment =
      args.rating >= 4 ? "positive" : args.rating === 3 ? "neutral" : "negative";
    return ctx.db.insert("reviews", {
      userId: user._id,
      businessId: args.businessId,
      reviewerName: args.reviewerName,
      rating: args.rating,
      text: args.text,
      source: args.source,
      reviewDate: args.reviewDate,
      sentiment,
    });
  },
});

export const deleteReview = mutation({
  args: { id: v.id("reviews") },
  handler: async (ctx, args) => {
    const user = await requireUserMutation(ctx);
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    const doc = await ctx.db.get(args.id);
    if (!doc || doc.userId !== user._id)
      throw new ConvexError({ message: "Not found", code: "NOT_FOUND" });
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    await ctx.db.delete(args.id);
  },
});

export const saveReply = mutation({
  args: {
    id: v.id("reviews"),
    reply: v.string(),
    isAi: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await requireUserMutation(ctx);
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    const doc = await ctx.db.get(args.id);
    if (!doc || doc.userId !== user._id)
      throw new ConvexError({ message: "Not found", code: "NOT_FOUND" });
    if (args.isAi) {
      // eslint-disable-next-line @convex-dev/explicit-table-ids
      await ctx.db.patch(args.id, { aiReply: args.reply, editedReply: undefined });
    } else {
      // eslint-disable-next-line @convex-dev/explicit-table-ids
      await ctx.db.patch(args.id, { editedReply: args.reply });
    }
  },
});
