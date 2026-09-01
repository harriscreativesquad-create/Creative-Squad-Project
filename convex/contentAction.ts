"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import OpenAI from "openai";
import { Hercules } from "@usehercules/sdk";

const openai = new OpenAI({
  baseURL: "https://ai-gateway.hercules.app/v1",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  apiKey: (globalThis as any).process?.env?.HERCULES_API_KEY ?? "",
});

const hercules = new Hercules({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  apiKey: (globalThis as any).process?.env?.HERCULES_API_KEY ?? "",
  apiVersion: "2025-12-09",
});

type ExtendedContentType =
  | "gbp_post"
  | "review_response"
  | "landing_page_idea"
  | "faq"
  | "social_media"
  | "blog_idea"
  | "seo_title"
  | "meta_description"
  | "content_brief";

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

type GeneratedItem = {
  title: string;
  content: string;
};

type BusinessContext = {
  name: string;
  category: string;
  city: string;
  website?: string;
  auditSummary?: string;
  topRecommendations?: string[];
};

const CONTENT_PROMPTS: Record<ExtendedContentType, (ctx: BusinessContext) => string> = {
  gbp_post: (b) => `You are a local SEO expert writing Google Business Profile posts for "${b.name}", a ${b.category} business in ${b.city}${b.website ? ` (${b.website})` : ""}.
${b.auditSummary ? `\nBusiness context: ${b.auditSummary}` : ""}

Generate 4 engaging Google Business Profile posts. Each should be 100-150 words, include a clear call-to-action, use local keywords naturally, and be formatted for Google's post system (no hashtags, conversational but professional).

Respond ONLY with valid JSON:
{
  "items": [
    { "title": "<short post title>", "content": "<full post text with CTA>" },
    ...4 items total
  ]
}`,

  review_response: (b) => `You are a reputation management specialist writing review response templates for "${b.name}", a ${b.category} in ${b.city}.

Generate 4 review response templates covering different scenarios:
1. Responding to a 5-star glowing review
2. Responding to a 4-star review with minor feedback
3. Responding to a 3-star neutral review
4. Responding professionally to a 1-star negative review

Each response should be 50-80 words, personalized, thank the reviewer, address their feedback, and encourage repeat business.

Respond ONLY with valid JSON:
{
  "items": [
    { "title": "<scenario e.g. 5-Star Review Response>", "content": "<response template>" },
    ...4 items total
  ]
}`,

  landing_page_idea: (b) => `You are a local SEO strategist creating landing page concepts for "${b.name}", a ${b.category} in ${b.city}${b.website ? ` (website: ${b.website})` : ""}.
${b.topRecommendations?.length ? `\nKey SEO gaps to address: ${b.topRecommendations.slice(0, 3).join("; ")}` : ""}

Generate 4 local landing page ideas that would rank well in ${b.city} for ${b.category} searches. For each include a suggested URL slug, target keyword, hero headline, and 3 key sections to include.

Respond ONLY with valid JSON:
{
  "items": [
    {
      "title": "<page title / target keyword>",
      "content": "<URL slug suggestion>\\n\\nHeadline: <hero headline>\\n\\nKey sections:\\n• <section 1>\\n• <section 2>\\n• <section 3>\\n\\nWhy this page: <1-2 sentence rationale>"
    },
    ...4 items total
  ]
}`,

  faq: (b) => `You are a content strategist writing FAQ content for "${b.name}", a ${b.category} business in ${b.city}${b.website ? ` (${b.website})` : ""}.
${b.auditSummary ? `\nContext: ${b.auditSummary}` : ""}

Generate 6 FAQs that local customers commonly ask about ${b.category} businesses in ${b.city}. Write answers that are helpful, 60-100 words each, naturally include local keywords, and position "${b.name}" as the expert answer.

Respond ONLY with valid JSON:
{
  "items": [
    { "title": "<question>", "content": "<answer — 60-100 words, helpful and keyword-rich>" },
    ...6 items total
  ]
}`,

  social_media: (b) => `You are a social media manager creating local business content for "${b.name}", a ${b.category} in ${b.city}.
${b.auditSummary ? `\nContext: ${b.auditSummary}` : ""}

Generate 5 social media post ideas across different formats:
1. Educational tip post (Instagram/Facebook)
2. Behind-the-scenes post
3. Customer spotlight/testimonial prompt
4. Local community engagement post
5. Promotional offer post

Each should be 80-120 words, include relevant hashtags (5-8), and feel authentic to a local business owner's voice.

Respond ONLY with valid JSON:
{
  "items": [
    { "title": "<post format/type>", "content": "<full post with hashtags>" },
    ...5 items total
  ]
}`,

  blog_idea: (b) => `You are an SEO content strategist for "${b.name}", a ${b.category} in ${b.city}.
${b.topRecommendations?.length ? `\nSEO priorities: ${b.topRecommendations.join("; ")}` : ""}

Generate 5 SEO blog/article ideas that would rank well for local ${b.category} searches. Each should target a specific keyword, answer real customer questions, and bring local organic traffic.

Respond ONLY with valid JSON:
{
  "items": [
    {
      "title": "<article title / target keyword>",
      "content": "Target keyword: <keyword>\\n\\nAngle: <unique angle>\\n\\nOutline:\\n• <section 1>\\n• <section 2>\\n• <section 3>\\n\\nWhy it ranks: <1 sentence rationale>"
    },
    ...5 items total
  ]
}`,

  seo_title: (b) => `You are an SEO copywriter for "${b.name}", a ${b.category} in ${b.city}.

Generate 6 optimized page title tags for key pages of the business website. Titles should be 50-60 characters, include the city + category keywords, and have a strong click-through hook.

Respond ONLY with valid JSON:
{
  "items": [
    { "title": "<page name e.g. Homepage>", "content": "<full title tag — max 60 chars>" },
    ...6 items total
  ]
}`,

  meta_description: (b) => `You are an SEO copywriter for "${b.name}", a ${b.category} in ${b.city}${b.website ? ` (${b.website})` : ""}.

Generate 5 meta description templates for key website pages. Each should be 140-160 characters, include a local keyword, a unique value proposition, and a CTA.

Respond ONLY with valid JSON:
{
  "items": [
    { "title": "<page name>", "content": "<meta description — 140-160 chars with local keyword and CTA>" },
    ...5 items total
  ]
}`,

  content_brief: (b) => `You are a content strategist creating SEO content briefs for "${b.name}", a ${b.category} in ${b.city}.
${b.auditSummary ? `\nAudit context: ${b.auditSummary}` : ""}
${b.topRecommendations?.length ? `\nKey SEO gaps: ${b.topRecommendations.join("; ")}` : ""}

Generate 3 detailed content briefs for high-priority local SEO pages. Each brief should include target keyword, search intent, word count, H1-H3 structure, internal link suggestions, and schema type.

Respond ONLY with valid JSON:
{
  "items": [
    {
      "title": "<primary keyword / page topic>",
      "content": "Target keyword: <keyword>\\nSearch intent: <informational|transactional|navigational>\\nWord count: <N> words\\nSchema: <LocalBusiness|Service|FAQ|Article>\\n\\nH1: <heading>\\nH2s:\\n• <section>\\n• <section>\\n• <section>\\n\\nInternal links: <suggested pages>\\nCTA: <call to action>"
    },
    ...3 items total
  ]
}`,
};

export const generateContentForType = action({
  args: {
    contentType: CONTENT_TYPE_VALIDATOR,
    businessName: v.string(),
    category: v.string(),
    city: v.string(),
    website: v.optional(v.string()),
    auditSummary: v.optional(v.string()),
    topRecommendations: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args): Promise<GeneratedItem[]> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    // Get user id via internal query
    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });

    // Enforce AI content entitlement — requires Growth or Agency plan
    // Manual plan override takes precedence
    const manualPlan = user.plan;
    const hasManualPaidPlan = manualPlan === "agency" || manualPlan === "growth" || manualPlan === "pro";
    if (!hasManualPaidPlan) {
      if (user.customerId) {
        const entitlement = await hercules.commerce.check({
          customer_id: user.customerId,
          resource_id: "feat_ai_content",
        });
        if (!entitlement.has_access) {
          throw new ConvexError({ message: "AI Content requires a Growth or Agency plan.", code: "FORBIDDEN" });
        }
      } else {
        throw new ConvexError({ message: "AI Content requires a Growth or Agency plan.", code: "FORBIDDEN" });
      }
    }

    const bCtx: BusinessContext = {
      name: args.businessName,
      category: args.category,
      city: args.city,
      website: args.website,
      auditSummary: args.auditSummary,
      topRecommendations: args.topRecommendations,
    };

    const prompt = CONTENT_PROMPTS[args.contentType](bCtx);

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      // temperature: omitted — gpt-5-mini only supports default (1)
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let parsed: { items: GeneratedItem[] };
    try {
      parsed = JSON.parse(raw) as { items: GeneratedItem[] };
    } catch {
      throw new ConvexError({ message: "Failed to parse AI response", code: "BAD_REQUEST" });
    }

    const items = (parsed.items ?? []).map((item) => ({
      title: item.title ?? "Generated Content",
      content: item.content ?? "",
    }));

    // Persist via internal mutation in non-node file
    await ctx.runMutation(internal.generatedContent.upsertGeneratedContent, {
      userId: user._id,
      contentType: args.contentType,
      businessName: args.businessName,
      items,
    });

    return items;
  },
});
