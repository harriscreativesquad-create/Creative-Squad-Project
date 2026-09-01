"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { api, internal } from "./_generated/api";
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

async function fetchWebsiteContent(url: string): Promise<{ text: string; seoSignals: string }> {
  // Normalize URL — ensure it has a scheme
  let normalized = url.trim();
  if (!normalized.startsWith("http://") && !normalized.startsWith("https://")) {
    normalized = `https://${normalized}`;
  }

  // Try https first, fall back to http if it fails
  const urlsToTry = [normalized];
  if (normalized.startsWith("https://")) {
    urlsToTry.push(normalized.replace("https://", "http://"));
  }

  // Browser-like headers that most servers will accept
  const headers = {
    "User-Agent":
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
    "Accept-Encoding": "identity",
    "Cache-Control": "no-cache",
  };

  let html = "";
  for (const tryUrl of urlsToTry) {
    try {
      const response = await fetch(tryUrl, {
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(12000),
      });
      if (response.ok || response.status === 200) {
        html = await response.text();
        break;
      }
    } catch {
      // Try next URL
    }
  }

  if (!html) {
    return { text: "", seoSignals: "" };
  }

  // Extract structured SEO signals instead of dumping all text
  const getTag = (pattern: RegExp) => (html.match(pattern)?.[1] ?? "").trim();
  const getAllTags = (pattern: RegExp) =>
    [...html.matchAll(pattern)].map((m) => m[1].trim()).filter(Boolean);

  const title = getTag(/<title[^>]*>([^<]{1,200})<\/title>/i);
  const metaDesc = getTag(/meta[^>]*name=["']description["'][^>]*content=["']([^"']{0,300})["']/i)
    || getTag(/meta[^>]*content=["']([^"']{0,300})["'][^>]*name=["']description["']/i);
  const metaKeywords = getTag(/meta[^>]*name=["']keywords["'][^>]*content=["']([^"']{0,200})["']/i);
  const canonical = getTag(/link[^>]*rel=["']canonical["'][^>]*href=["']([^"']{0,300})["']/i);
  const ogTitle = getTag(/meta[^>]*property=["']og:title["'][^>]*content=["']([^"']{0,200})["']/i);
  const ogDesc = getTag(/meta[^>]*property=["']og:description["'][^>]*content=["']([^"']{0,300})["']/i);
  const robotsMeta = getTag(/meta[^>]*name=["']robots["'][^>]*content=["']([^"']{0,100})["']/i);
  const viewport = html.toLowerCase().includes('name="viewport"') || html.toLowerCase().includes("name='viewport'");
  const hasSchema = html.includes("application/ld+json") || html.includes("schema.org");
  const hasGoogleAnalytics = html.includes("google-analytics.com") || html.includes("gtag(") || html.includes("GoogleAnalyticsObject");
  const hasGTM = html.includes("googletagmanager.com");
  const hasSSL = normalized.startsWith("https://");

  const h1s = getAllTags(/<h1[^>]*>([^<]{1,150})<\/h1>/gi).slice(0, 3);
  const h2s = getAllTags(/<h2[^>]*>([^<]{1,150})<\/h2>/gi).slice(0, 6);
  const h3s = getAllTags(/<h3[^>]*>([^<]{1,100})<\/h3>/gi).slice(0, 4);

  // Extract alt texts for image SEO
  const altTexts = getAllTags(/img[^>]*alt=["']([^"']{3,100})["']/gi).slice(0, 5);

  // Check for local signals (NAP, address, phone)
  const hasPhone = /\+?\d[\d\s\-().]{7,}\d/.test(html);
  const hasAddress = /\d+\s+\w+\s+(street|st|avenue|ave|road|rd|blvd|drive|dr|lane|ln|way|place|pl)/i.test(html);
  const hasMap = html.toLowerCase().includes("google.com/maps") || html.toLowerCase().includes("maps.googleapis");

  // Extract visible body text for content quality
  const bodyText = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<nav[\s\S]*?<\/nav>/gi, "")
    .replace(/<footer[\s\S]*?<\/footer>/gi, "")
    .replace(/<header[\s\S]*?<\/header>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 2000);

  const seoSignals = [
    `Page Title: ${title || "MISSING"}`,
    `Meta Description: ${metaDesc || "MISSING"}`,
    metaKeywords ? `Meta Keywords: ${metaKeywords}` : "Meta Keywords: not set",
    `Canonical URL: ${canonical || "not set"}`,
    ogTitle ? `OG Title: ${ogTitle}` : "",
    ogDesc ? `OG Description: ${ogDesc}` : "",
    robotsMeta ? `Robots Meta: ${robotsMeta}` : "",
    `Mobile Viewport Tag: ${viewport ? "YES" : "MISSING"}`,
    `HTTPS/SSL: ${hasSSL ? "YES" : "NO"}`,
    `Structured Data (Schema.org): ${hasSchema ? "YES" : "NO"}`,
    `Google Analytics: ${hasGoogleAnalytics ? "YES" : "NO"}`,
    `Google Tag Manager: ${hasGTM ? "YES" : "NO"}`,
    h1s.length ? `H1 Tags (${h1s.length}): ${h1s.join(" | ")}` : "H1 Tags: NONE FOUND",
    h2s.length ? `H2 Tags: ${h2s.join(" | ")}` : "H2 Tags: none",
    h3s.length ? `H3 Tags: ${h3s.join(" | ")}` : "",
    altTexts.length ? `Image Alt Texts: ${altTexts.join(", ")}` : "Image Alt Texts: none or missing",
    `Local Phone Number detected: ${hasPhone ? "YES" : "NO"}`,
    `Local Address detected: ${hasAddress ? "YES" : "NO"}`,
    `Google Maps embed: ${hasMap ? "YES" : "NO"}`,
  ]
    .filter(Boolean)
    .join("\n");

  return { text: bodyText, seoSignals };
}

type AuditResult = {
  overallScore: number;
  categoryScores: {
    websiteSeo: number;
    localSeo: number;
    content: number;
    reviews: number;
    googleBusinessProfile: number;
  };
  recommendations: Array<{
    title: string;
    explanation: string;
    impact: "high" | "medium" | "low";
    category: string;
    priority: number;
  }>;
  websiteSummary: string;
};

export const runAudit = action({
  args: {
    businessName: v.string(),
    websiteUrl: v.string(),
    category: v.string(),
    city: v.string(),
  },
  handler: async (ctx, args): Promise<AuditResult> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });

    // Enforce free-tier audit limit (1 audit). Paid users with customerId get unlimited.
    // Manual plan override takes precedence.
    const manualPlan = user.plan;
    const hasManualPaidPlan = manualPlan === "agency" || manualPlan === "growth" || manualPlan === "pro";

    if (!hasManualPaidPlan) {
      if (user.customerId) {
        const entitlement = await hercules.commerce.check({
          customer_id: user.customerId,
          resource_id: "feat_unlimited_audits",
        });
        if (!entitlement.has_access) {
          if ((user.auditCount ?? 0) >= 1) {
            throw new ConvexError({ message: "Free plan limit reached. Upgrade to Growth for unlimited audits.", code: "FORBIDDEN" });
          }
        }
      } else {
        // Never subscribed — enforce free limit
        if ((user.auditCount ?? 0) >= 1) {
          throw new ConvexError({ message: "Free plan limit reached. Upgrade to Growth for unlimited audits.", code: "FORBIDDEN" });
        }
      }
    }

    // Increment audit counter before running (counts even if AI fails)
    await ctx.runMutation(internal.users.incrementAuditCount, { userId: user._id });

    const { text: bodyText, seoSignals } = await fetchWebsiteContent(args.websiteUrl);
    const websiteFetched = seoSignals.length > 0;

    const prompt = `You are an expert local SEO consultant. Analyze the following business and generate a comprehensive Local SEO audit.

Business Details:
- Name: ${args.businessName}
- Category: ${args.category}
- City: ${args.city}
- Website URL: ${args.websiteUrl}
- Website successfully fetched: ${websiteFetched ? "YES" : "NO — could not access the website"}

${websiteFetched ? `EXTRACTED SEO SIGNALS FROM WEBSITE:
${seoSignals}

VISIBLE PAGE CONTENT EXCERPT:
${bodyText || "(no readable body text extracted)"}` : "NOTE: The website could not be fetched. Score conservatively and note the inaccessibility in your recommendations."}

Generate a detailed Local SEO audit. Be specific — use the actual SEO signals above (title tags, meta descriptions, H1s, schema, SSL, etc.) to justify each score. Do NOT give generic scores.

Score these 5 categories (0-100) based on the ACTUAL data above:
- websiteSeo: Based on title tag quality, meta description, H1/H2 usage, viewport tag, SSL, canonical, schema markup, analytics setup
- localSeo: Based on local keywords in title/headings, phone/address presence on page, Google Maps embed, local landing pages
- content: Based on H2/H3 heading structure, visible body content quality, relevance to ${args.category} and ${args.city}
- reviews: Assume 40-60 range unless you see review widgets or testimonials in the content
- googleBusinessProfile: Assume 30-50 range unless you see GBP-linked content

For recommendations, reference specific findings (e.g. "Your page title '${args.websiteUrl}' does not include your city name").

Respond with ONLY valid JSON matching this exact structure:
{
  "overallScore": <number 0-100>,
  "websiteSummary": "<2-3 sentence summary referencing SPECIFIC things found: title, meta, SSL, schema, local signals>",
  "categoryScores": {
    "websiteSeo": <number>,
    "localSeo": <number>,
    "content": <number>,
    "reviews": <number>,
    "googleBusinessProfile": <number>
  },
  "recommendations": [
    {
      "title": "<short specific action title>",
      "explanation": "<2-3 sentences referencing actual findings and exactly how to fix it for ${args.businessName} in ${args.city}>",
      "impact": "<high|medium|low>",
      "category": "<Website SEO|Local SEO|Content|Reviews|Google Business Profile>",
      "priority": <1-10, 1=highest>
    }
  ]
}`;

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      // temperature: omitted — gpt-5-mini only supports default (1)
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";

    let parsed: AuditResult;
    try {
      parsed = JSON.parse(raw) as AuditResult;
    } catch {
      throw new ConvexError({ message: "Failed to parse AI response", code: "BAD_REQUEST" });
    }

    // Clamp all scores to 0-100
    const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
    const result: AuditResult = {
      overallScore: clamp(parsed.overallScore ?? 50),
      websiteSummary: parsed.websiteSummary ?? "",
      categoryScores: {
        websiteSeo: clamp(parsed.categoryScores?.websiteSeo ?? 50),
        localSeo: clamp(parsed.categoryScores?.localSeo ?? 50),
        content: clamp(parsed.categoryScores?.content ?? 50),
        reviews: clamp(parsed.categoryScores?.reviews ?? 50),
        googleBusinessProfile: clamp(parsed.categoryScores?.googleBusinessProfile ?? 50),
      },
      recommendations: (parsed.recommendations ?? [])
        .slice(0, 10)
        .map((r, i) => ({
          title: r.title ?? "Recommendation",
          explanation: r.explanation ?? "",
          impact: (["high", "medium", "low"].includes(r.impact) ? r.impact : "medium") as "high" | "medium" | "low",
          category: r.category ?? "Local SEO",
          priority: r.priority ?? i + 1,
        }))
        .sort((a, b) => a.priority - b.priority),
    };

    // Save to DB
    await ctx.runMutation(api.audits.saveAudit, {
      businessName: args.businessName,
      websiteUrl: args.websiteUrl,
      category: args.category,
      city: args.city,
      ...result,
    });

    return result;
  },
});
