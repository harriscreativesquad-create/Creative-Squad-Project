import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel.d.ts";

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

export const getMyCompetitorAnalyses = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUserQuery(ctx);
    if (!user) return [];
    return ctx.db
      .query("competitorAnalyses")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
  },
});

export const saveCompetitorAnalysis = mutation({
  args: {
    competitorUrl: v.string(),
    competitorName: v.optional(v.string()),
    analysisData: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUserMutation(ctx);
    // Upsert: replace existing analysis for same URL
    const existing = await ctx.db
      .query("competitorAnalyses")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      // eslint-disable-next-line @convex-dev/no-filter-in-query
      .filter((q) => q.eq(q.field("competitorUrl"), args.competitorUrl))
      .first();
    if (existing) {
      // eslint-disable-next-line @convex-dev/explicit-table-ids
      await ctx.db.patch(existing._id, {
        competitorName: args.competitorName,
        analysisData: args.analysisData,
        analyzedAt: new Date().toISOString(),
      });
      return existing._id;
    }
    return ctx.db.insert("competitorAnalyses", {
      userId: user._id,
      competitorUrl: args.competitorUrl,
      competitorName: args.competitorName,
      analysisData: args.analysisData,
      analyzedAt: new Date().toISOString(),
    });
  },
});

export const deleteCompetitorAnalysis = mutation({
  args: { id: v.id("competitorAnalyses") },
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

// Internal mutation called from the Node.js action (aiActions.ts)
export const saveCompetitorAnalysisInternal = internalMutation({
  args: {
    userId: v.id("users"),
    competitorUrl: v.string(),
    competitorName: v.optional(v.string()),
    analysisData: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("competitorAnalyses")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      // eslint-disable-next-line @convex-dev/no-filter-in-query
      .filter((q) => q.eq(q.field("competitorUrl"), args.competitorUrl))
      .first();
    if (existing) {
      // eslint-disable-next-line @convex-dev/explicit-table-ids
      await ctx.db.patch(existing._id, {
        competitorName: args.competitorName,
        analysisData: args.analysisData,
        analyzedAt: new Date().toISOString(),
      });
      return existing._id as Id<"competitorAnalyses">;
    }
    return ctx.db.insert("competitorAnalyses", {
      userId: args.userId,
      competitorUrl: args.competitorUrl,
      competitorName: args.competitorName,
      analysisData: args.analysisData,
      analyzedAt: new Date().toISOString(),
    });
  },
});
