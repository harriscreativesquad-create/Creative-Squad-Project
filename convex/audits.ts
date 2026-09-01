import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import type { MutationCtx } from "./_generated/server";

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

export const saveAudit = mutation({
  args: {
    businessName: v.string(),
    websiteUrl: v.string(),
    category: v.string(),
    city: v.string(),
    overallScore: v.number(),
    websiteSummary: v.optional(v.string()),
    categoryScores: v.object({
      websiteSeo: v.number(),
      localSeo: v.number(),
      content: v.number(),
      reviews: v.number(),
      googleBusinessProfile: v.number(),
    }),
    recommendations: v.array(
      v.object({
        title: v.string(),
        explanation: v.string(),
        impact: v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
        category: v.string(),
        priority: v.number(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    return await ctx.db.insert("audits", {
      userId: user._id,
      businessName: args.businessName,
      websiteUrl: args.websiteUrl,
      category: args.category,
      city: args.city,
      overallScore: args.overallScore,
      websiteSummary: args.websiteSummary,
      categoryScores: args.categoryScores,
      recommendations: args.recommendations,
    });
  },
});

export const getMyAudits = query({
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
      .query("audits")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(20);
  },
});

export const getAuditById = query({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const audit = await ctx.db.get("audits", args.auditId);
    if (!audit) return null;
    // Verify ownership
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();
    if (!user || audit.userId !== user._id) return null;
    return audit;
  },
});
