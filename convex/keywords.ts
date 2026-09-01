import { mutation, query, internalQuery } from "./_generated/server";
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

export const getMyKeywords = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUserQuery(ctx);
    if (!user) return [];
    return ctx.db
      .query("keywords")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
  },
});

/** Internal: fetch a user's tracked keywords by token identifier (used by node actions). */
export const getUserKeywords = internalQuery({
  args: { tokenIdentifier: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", args.tokenIdentifier))
      .unique();
    if (!user) return [];
    return ctx.db
      .query("keywords")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
  },
});

export const addKeyword = mutation({
  args: {
    keyword: v.string(),
    location: v.string(),
    businessId: v.optional(v.id("businesses")),
  },
  handler: async (ctx, args) => {
    const user = await requireUserMutation(ctx);
    // Check for duplicate — filter is fine on small, user-scoped sets
    const existing = await ctx.db
      .query("keywords")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      // eslint-disable-next-line @convex-dev/no-filter-in-query
      .filter((q) => q.eq(q.field("keyword"), args.keyword))
      .first();
    if (existing) throw new ConvexError({ message: "Keyword already tracked", code: "CONFLICT" });
    return ctx.db.insert("keywords", {
      userId: user._id,
      businessId: args.businessId,
      keyword: args.keyword,
      location: args.location,
      currentPosition: null,
      previousPosition: null,
      lastChecked: new Date().toISOString(),
    });
  },
});

export const updateKeywordPosition = mutation({
  args: {
    id: v.id("keywords"),
    currentPosition: v.union(v.number(), v.null()),
  },
  handler: async (ctx, args) => {
    const user = await requireUserMutation(ctx);
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    const doc = await ctx.db.get(args.id);
    if (!doc || doc.userId !== user._id)
      throw new ConvexError({ message: "Not found", code: "NOT_FOUND" });
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    await ctx.db.patch(args.id, {
      previousPosition: doc.currentPosition,
      currentPosition: args.currentPosition,
      lastChecked: new Date().toISOString(),
    });
  },
});

export const deleteKeyword = mutation({
  args: { id: v.id("keywords") },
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
