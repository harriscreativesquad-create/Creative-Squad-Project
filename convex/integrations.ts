import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import type { MutationCtx, QueryCtx } from "./_generated/server";

async function requireUserQuery(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });
  const user = await ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
    .unique();
  if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });
  return user;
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

/** Get current integration status (OpenAI key connected, GSC connected) */
export const getIntegrationStatus = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUserQuery(ctx);
    return {
      hasOpenAiKey: Boolean(user.openaiApiKey),
      hasGscTokens: Boolean(user.gscRefreshToken),
      gscPropertyUrl: user.gscPropertyUrl ?? null,
    };
  },
});

/** Save (or clear) user's own OpenAI API key. Stored in DB — key is only visible to the user's own backend calls. */
export const saveOpenAiKey = mutation({
  args: { apiKey: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUserMutation(ctx);
    const trimmed = args.apiKey.trim();
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    await ctx.db.patch(user._id, {
      openaiApiKey: trimmed === "" ? undefined : trimmed,
    });
  },
});

/** Clear saved OpenAI key */
export const clearOpenAiKey = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireUserMutation(ctx);
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    await ctx.db.patch(user._id, { openaiApiKey: undefined });
  },
});

/** Set the selected GSC property URL */
export const setGscProperty = mutation({
  args: { propertyUrl: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUserMutation(ctx);
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    await ctx.db.patch(user._id, { gscPropertyUrl: args.propertyUrl });
  },
});

/** Disconnect GSC — clear all tokens and property */
export const disconnectGsc = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireUserMutation(ctx);
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    await ctx.db.patch(user._id, {
      gscAccessToken: undefined,
      gscRefreshToken: undefined,
      gscTokenExpiry: undefined,
      gscPropertyUrl: undefined,
    });
  },
});

/** Internal: save GSC OAuth tokens after callback */
export const saveGscTokens = internalMutation({
  args: {
    userId: v.id("users"),
    accessToken: v.string(),
    refreshToken: v.string(),
    expiryMs: v.number(),
  },
  handler: async (ctx, args) => {
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    await ctx.db.patch(args.userId, {
      gscAccessToken: args.accessToken,
      gscRefreshToken: args.refreshToken,
      gscTokenExpiry: args.expiryMs,
    });
  },
});

/** Internal: update keyword with fresh GSC metrics */
export const updateKeywordGscData = internalMutation({
  args: {
    keywordId: v.id("keywords"),
    gscClicks: v.number(),
    gscImpressions: v.number(),
    gscCtr: v.number(),
    gscPosition: v.number(),
  },
  handler: async (ctx, args) => {
    // eslint-disable-next-line @convex-dev/explicit-table-ids
    await ctx.db.patch(args.keywordId, {
      gscClicks: args.gscClicks,
      gscImpressions: args.gscImpressions,
      gscCtr: args.gscCtr,
      gscPosition: args.gscPosition,
      currentPosition: Math.round(args.gscPosition),
      gscLastSynced: new Date().toISOString(),
    });
  },
});
