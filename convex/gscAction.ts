"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { internal } from "./_generated/api";

// Google OAuth endpoints
const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GSC_API_BASE = "https://www.googleapis.com/webmasters/v3";
const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

// These secrets must be set in Convex dashboard:
// GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GOOGLE_CLIENT_ID = (globalThis as any).process?.env?.GOOGLE_CLIENT_ID ?? "";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GOOGLE_CLIENT_SECRET = (globalThis as any).process?.env?.GOOGLE_CLIENT_SECRET ?? "";

function getRedirectUri(): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const convexSiteUrl = (globalThis as any).process?.env?.CONVEX_SITE_URL ?? "";
  return `${convexSiteUrl}/gsc-callback`;
}

/** Generate Google OAuth URL for GSC. Returns the URL to redirect the user to. */
export const getGscOAuthUrl = action({
  args: { state: v.string() },
  handler: async (ctx, args): Promise<{ url: string; hasCredentials: boolean }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
      return { url: "", hasCredentials: false };
    }

    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: getRedirectUri(),
      response_type: "code",
      scope: SCOPE,
      access_type: "offline",
      prompt: "consent",
      state: args.state,
    });

    return { url: `${GOOGLE_AUTH_URL}?${params.toString()}`, hasCredentials: true };
  },
});

/** Exchange OAuth code for tokens */
export const exchangeGscCode = action({
  args: { code: v.string() },
  handler: async (ctx, args): Promise<{ success: boolean }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });

    const res = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: args.code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: getRedirectUri(),
        grant_type: "authorization_code",
      }),
    });

    const data = await res.json() as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      error?: string;
    };

    if (!res.ok || !data.access_token) {
      throw new ConvexError({ message: data.error ?? "Token exchange failed", code: "EXTERNAL_SERVICE_ERROR" });
    }

    await ctx.runMutation(internal.integrations.saveGscTokens, {
      userId: user._id,
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? "",
      expiryMs: Date.now() + (data.expires_in ?? 3600) * 1000,
    });

    return { success: true };
  },
});

type TokenResult = { accessToken: string };

/** Refresh access token using stored refresh token */
async function refreshAccessToken(refreshToken: string): Promise<TokenResult> {
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json() as { access_token?: string; error?: string };
  if (!res.ok || !data.access_token) {
    throw new ConvexError({ message: "Failed to refresh Google token", code: "EXTERNAL_SERVICE_ERROR" });
  }
  return { accessToken: data.access_token };
}

type GscSite = { siteUrl: string; permissionLevel: string };

/** List all verified GSC properties for the connected account */
export const listGscProperties = action({
  args: {},
  handler: async (ctx, args): Promise<{ sites: GscSite[] }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });
    if (!user.gscRefreshToken) throw new ConvexError({ message: "GSC not connected", code: "BAD_REQUEST" });

    const { accessToken } = await refreshAccessToken(user.gscRefreshToken);

    const res = await fetch(`${GSC_API_BASE}/sites`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      throw new ConvexError({ message: "Failed to fetch GSC properties", code: "EXTERNAL_SERVICE_ERROR" });
    }

    const data = await res.json() as { siteEntry?: GscSite[] };
    return { sites: data.siteEntry ?? [] };
  },
});

type GscRow = { keys: string[]; clicks: number; impressions: number; ctr: number; position: number };

/** Sync GSC data for all tracked keywords */
export const syncGscKeywords = action({
  args: {},
  handler: async (ctx, args): Promise<{ synced: number; errors: string[] }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });
    if (!user.gscRefreshToken) throw new ConvexError({ message: "GSC not connected", code: "BAD_REQUEST" });
    if (!user.gscPropertyUrl) throw new ConvexError({ message: "No GSC property selected", code: "BAD_REQUEST" });

    const { accessToken } = await refreshAccessToken(user.gscRefreshToken);

    // Fetch tracked keywords
    const keywords = await ctx.runQuery(internal.keywords.getUserKeywords, {
      tokenIdentifier: identity.tokenIdentifier,
    });

    if (keywords.length === 0) return { synced: 0, errors: [] };

    // Query GSC for the last 28 days for all keywords at once
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 28);

    const body = {
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
      dimensions: ["query"],
      dimensionFilterGroups: [{
        filters: [{
          dimension: "query",
          operator: "includingRegex",
          expression: keywords.map((k) => k.keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"),
        }],
      }],
      rowLimit: 1000,
    };

    const encodedProperty = encodeURIComponent(user.gscPropertyUrl);
    const res = await fetch(
      `${GSC_API_BASE}/sites/${encodedProperty}/searchAnalytics/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const errors: string[] = [];

    if (!res.ok) {
      const errText = await res.text();
      throw new ConvexError({ message: `GSC API error: ${errText.slice(0, 200)}`, code: "EXTERNAL_SERVICE_ERROR" });
    }

    const data = await res.json() as { rows?: GscRow[] };
    const rows = data.rows ?? [];

    // Match rows back to keywords and update
    let synced = 0;
    for (const kw of keywords) {
      const row = rows.find((r) => r.keys[0]?.toLowerCase() === kw.keyword.toLowerCase());
      if (row) {
        try {
          await ctx.runMutation(internal.integrations.updateKeywordGscData, {
            keywordId: kw._id,
            gscClicks: row.clicks,
            gscImpressions: row.impressions,
            gscCtr: row.ctr,
            gscPosition: row.position,
          });
          synced++;
        } catch (e) {
          errors.push(`${kw.keyword}: ${e instanceof Error ? e.message : "update failed"}`);
        }
      }
      // Keywords with no GSC data simply keep their existing values
    }

    return { synced, errors };
  },
});
