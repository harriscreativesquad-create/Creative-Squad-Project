import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    // legacy plan field — entitlements are now checked live via Hercules Commerce
    plan: v.optional(v.string()),
    onboardingCompleted: v.optional(v.boolean()),
    // Hercules Commerce customer ID
    customerId: v.optional(v.string()),
    // count of audits run (for free tier enforcement)
    auditCount: v.optional(v.number()),
    // User's own OpenAI API key (overrides Hercules AI Gateway)
    openaiApiKey: v.optional(v.string()),
    // Google Search Console OAuth tokens
    gscAccessToken: v.optional(v.string()),
    gscRefreshToken: v.optional(v.string()),
    gscTokenExpiry: v.optional(v.number()), // unix ms
    gscPropertyUrl: v.optional(v.string()), // selected GSC property
  }).index("by_token", ["tokenIdentifier"]),

  businesses: defineTable({
    userId: v.id("users"),
    name: v.string(),
    category: v.string(),
    city: v.string(),
    state: v.string(),
    country: v.optional(v.string()),
    website: v.optional(v.string()),
    phone: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  generatedContent: defineTable({
    userId: v.id("users"),
    contentType: v.union(
      v.literal("gbp_post"),
      v.literal("review_response"),
      v.literal("landing_page_idea"),
      v.literal("faq"),
      v.literal("social_media"),
      v.literal("blog_idea"),
      v.literal("seo_title"),
      v.literal("meta_description"),
      v.literal("content_brief"),
    ),
    title: v.string(),
    content: v.string(),
    businessName: v.string(),
    // Allow user edits to persist
    editedContent: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_type", ["userId", "contentType"]),

  reviews: defineTable({
    userId: v.id("users"),
    businessId: v.optional(v.id("businesses")),
    reviewerName: v.string(),
    rating: v.number(), // 1-5
    text: v.string(),
    source: v.string(), // "manual", "google", etc.
    reviewDate: v.string(), // ISO 8601
    sentiment: v.optional(v.union(v.literal("positive"), v.literal("neutral"), v.literal("negative"))),
    aiReply: v.optional(v.string()),
    editedReply: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_rating", ["userId", "rating"]),

  keywords: defineTable({
    userId: v.id("users"),
    businessId: v.optional(v.id("businesses")),
    keyword: v.string(),
    location: v.string(),
    // Position tracking — null means no real data available
    currentPosition: v.optional(v.union(v.number(), v.null())),
    previousPosition: v.optional(v.union(v.number(), v.null())),
    lastChecked: v.optional(v.string()), // ISO 8601
    notes: v.optional(v.string()),
    // GSC metrics (populated when GSC is connected)
    gscClicks: v.optional(v.number()),
    gscImpressions: v.optional(v.number()),
    gscCtr: v.optional(v.number()), // 0-1
    gscPosition: v.optional(v.number()), // average position
    gscLastSynced: v.optional(v.string()), // ISO 8601
  })
    .index("by_user", ["userId"]),

  competitorAnalyses: defineTable({
    userId: v.id("users"),
    competitorUrl: v.string(),
    competitorName: v.optional(v.string()),
    analysisData: v.string(), // JSON string — full analysis results
    analyzedAt: v.string(), // ISO 8601
  })
    .index("by_user", ["userId"]),

  audits: defineTable({
    userId: v.id("users"),
    businessName: v.string(),
    websiteUrl: v.string(),
    category: v.string(),
    city: v.string(),
    overallScore: v.number(),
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
    websiteSummary: v.optional(v.string()),
  }).index("by_user", ["userId"]),
});
