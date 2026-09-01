"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: "https://ai-gateway.hercules.app/v1",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  apiKey: (globalThis as any).process?.env?.HERCULES_API_KEY ?? "",
});

/** Generate an AI reply suggestion for a review */
export const generateReviewReply = action({
  args: {
    reviewerName: v.string(),
    rating: v.number(),
    reviewText: v.string(),
    businessName: v.string(),
    businessCategory: v.string(),
  },
  handler: async (ctx, args): Promise<{ reply: string }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });

    const sentimentDesc =
      args.rating >= 4 ? "positive" : args.rating === 3 ? "neutral" : "negative";

    const prompt = `You are a professional reputation manager for "${args.businessName}", a ${args.businessCategory} business.

A customer named ${args.reviewerName} left a ${args.rating}-star (${sentimentDesc}) review:
"${args.reviewText}"

Write a professional, empathetic reply (60-90 words) that:
- Thanks the customer by name
- Addresses their specific feedback
- For negative reviews: apologizes sincerely and offers to resolve
- For positive reviews: reinforces what they loved
- Ends with an invitation to return or contact

Reply with ONLY the response text, no additional commentary.`;

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
    });

    const reply = completion.choices[0]?.message?.content?.trim() ?? "";
    if (!reply) throw new ConvexError({ message: "AI returned empty reply", code: "BAD_REQUEST" });

    return { reply };
  },
});

/** Analyze a competitor website using the same SEO extraction logic */
export const analyzeCompetitor = action({
  args: {
    competitorUrl: v.string(),
    myBusinessName: v.string(),
    myCategory: v.string(),
    myCity: v.string(),
  },
  handler: async (ctx, args): Promise<{ competitorName: string; analysisData: string }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });

    // Normalize URL
    let url = args.competitorUrl.trim();
    if (!url.startsWith("http")) url = "https://" + url;

    // Fetch competitor website
    let html = "";
    let fetchError = "";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "en-US,en;q=0.9",
        },
        redirect: "follow",
      });
      clearTimeout(timer);
      if (res.ok) {
        const full = await res.text();
        html = full.slice(0, 50000);
      } else {
        fetchError = `HTTP ${res.status}`;
      }
    } catch (e) {
      clearTimeout(timer);
      fetchError = e instanceof Error ? e.message : "Fetch failed";
      // Try http fallback
      if (url.startsWith("https://")) {
        try {
          const httpUrl = url.replace("https://", "http://");
          const res2 = await fetch(httpUrl, {
            headers: {
              "User-Agent":
                "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
            },
            redirect: "follow",
          });
          if (res2.ok) {
            html = (await res2.text()).slice(0, 50000);
            fetchError = "";
          }
        } catch {
          // keep original fetchError
        }
      }
    }

    const prompt = `You are an expert SEO analyst comparing a competitor website to a local business.

My business: "${args.myBusinessName}" — a ${args.myCategory} in ${args.myCity}
Competitor URL: ${url}
${fetchError ? `Note: Could not fully load the competitor website (${fetchError}). Analyze what you can from the URL and any available signals.` : `Competitor website HTML (truncated):\n${html.slice(0, 20000)}`}

Analyze the competitor and respond ONLY with valid JSON in this exact structure:
{
  "competitorName": "<detected business name or domain name>",
  "overallScore": <number 0-100>,
  "fetchStatus": "${fetchError ? "unavailable" : "ok"}",
  "categories": {
    "websiteSeo": { "score": <0-100>, "notes": "<key findings>" },
    "localSeo": { "score": <0-100>, "notes": "<key findings>" },
    "content": { "score": <0-100>, "notes": "<key findings>" },
    "performance": { "score": <0-100>, "notes": "<key findings>" },
    "technicalSeo": { "score": <0-100>, "notes": "<key findings>" }
  },
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>", "<weakness 3>"],
  "opportunities": ["<opportunity to outrank them 1>", "<opportunity 2>"],
  "signals": {
    "title": "<page title or Unavailable>",
    "metaDescription": "<meta description or Unavailable>",
    "hasLocalSchema": <true|false|null>,
    "hasMobileFriendly": <true|false|null>,
    "hasSSL": <true|false>,
    "localKeywordsFound": ["<keyword>", ...] or []
  }
}

Rules:
- Only score what you can actually verify from the HTML
- Use null for any field you cannot determine
- If website was unreachable, set all scores to null and explain in notes
- Never invent traffic, rankings, or backlink data`;

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      throw new ConvexError({ message: "Failed to parse AI response", code: "BAD_REQUEST" });
    }

    const competitorName =
      typeof parsed.competitorName === "string"
        ? parsed.competitorName
        : new URL(url).hostname.replace("www.", "");

    // Save to DB
    await ctx.runMutation(internal.competitors.saveCompetitorAnalysisInternal, {
      userId: user._id,
      competitorUrl: url,
      competitorName,
      analysisData: JSON.stringify(parsed),
    });

    return { competitorName, analysisData: JSON.stringify(parsed) };
  },
});
