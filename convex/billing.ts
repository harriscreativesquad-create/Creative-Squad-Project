"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { Hercules } from "@usehercules/sdk";

const hercules = new Hercules({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  apiKey: (globalThis as any).process?.env?.HERCULES_API_KEY ?? "",
  apiVersion: "2025-12-09",
});

// Product/variant IDs created via hercules_run_script
const PLANS = {
  growth: { productId: "prod_growth", variantId: "var_growth_monthly" },
  agency: { productId: "prod_agency", variantId: "var_agency_monthly" },
} as const;

const FEATURES = {
  unlimitedAudits: "feat_unlimited_audits",
  aiContent: "feat_ai_content",
  multipleBusinesses: "feat_multiple_businesses",
} as const;

/** Start checkout session for a paid plan. Returns the hosted checkout URL. */
export const createCheckoutSession = action({
  args: {
    plan: v.union(v.literal("growth"), v.literal("agency")),
    successUrl: v.string(),
    cancelUrl: v.string(),
  },
  handler: async (ctx, args): Promise<{ url: string }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });

    let customerId = user.customerId;
    if (!customerId) {
      const customer = await hercules.commerce.customers.create({
        name: user.name,
        email: user.email,
      });
      customerId = customer.id;
      await ctx.runMutation(internal.users.setCustomerId, {
        userId: user._id,
        customerId,
      });
    }

    const { variantId } = PLANS[args.plan];
    const session = await hercules.commerce.checkout({
      customer_id: customerId,
      line_items: [{ variant_id: variantId, quantity: 1 }],
      success_url: args.successUrl,
      cancel_url: args.cancelUrl,
    });

    if (!session.url) {
      // Update action: subscription already changed (upgrade/downgrade)
      return { url: args.successUrl };
    }
    return { url: session.url };
  },
});

/** Open billing portal for managing subscription, invoices, payment methods. */
export const getBillingPortalUrl = action({
  args: { returnUrl: v.string() },
  handler: async (ctx, args): Promise<{ url: string }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ message: "Not authenticated", code: "UNAUTHENTICATED" });

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) throw new ConvexError({ message: "User not found", code: "NOT_FOUND" });

    let customerId = user.customerId;
    if (!customerId) {
      const customer = await hercules.commerce.customers.create({
        name: user.name,
        email: user.email,
      });
      customerId = customer.id;
      await ctx.runMutation(internal.users.setCustomerId, {
        userId: user._id,
        customerId,
      });
    }

    const portal = await hercules.commerce.customers.billingPortal(customerId, {
      return_url: args.returnUrl,
    });
    return { url: portal.url };
  },
});

/** Check whether the current user has access to a specific feature. */
export const checkFeatureAccess = action({
  args: {
    feature: v.union(
      v.literal("unlimited_audits"),
      v.literal("ai_content"),
      v.literal("multiple_businesses"),
    ),
  },
  handler: async (ctx, args): Promise<{ hasAccess: boolean; customerId: string | null }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { hasAccess: false, customerId: null };

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) return { hasAccess: false, customerId: null };
    if (!user.customerId) return { hasAccess: false, customerId: null };

    const featureId = FEATURES[
      args.feature === "unlimited_audits"
        ? "unlimitedAudits"
        : args.feature === "ai_content"
          ? "aiContent"
          : "multipleBusinesses"
    ];

    const result = await hercules.commerce.check({
      customer_id: user.customerId,
      resource_id: featureId,
    });

    return { hasAccess: result.has_access, customerId: user.customerId };
  },
});

/** Get full entitlement summary for the current user. */
export const getEntitlements = action({
  args: {},
  handler: async (ctx): Promise<{
    customerId: string | null;
    unlimitedAudits: boolean;
    aiContent: boolean;
    multipleBusinesses: boolean;
    auditCount: number;
  }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { customerId: null, unlimitedAudits: false, aiContent: false, multipleBusinesses: false, auditCount: 0 };

    const user = await ctx.runQuery(internal.users.getUserByToken, {
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!user) {
      return { customerId: null, unlimitedAudits: false, aiContent: false, multipleBusinesses: false, auditCount: 0 };
    }

    // Manual plan override: admin-assigned plan field takes precedence
    const manualPlan = user.plan;
    if (manualPlan === "agency") {
      return { customerId: user.customerId ?? null, unlimitedAudits: true, aiContent: true, multipleBusinesses: true, auditCount: user.auditCount ?? 0 };
    }
    if (manualPlan === "growth" || manualPlan === "pro") {
      return { customerId: user.customerId ?? null, unlimitedAudits: true, aiContent: true, multipleBusinesses: false, auditCount: user.auditCount ?? 0 };
    }

    // No customerId — free tier
    if (!user.customerId) {
      return { customerId: null, unlimitedAudits: false, aiContent: false, multipleBusinesses: false, auditCount: user.auditCount ?? 0 };
    }

    // Live Commerce entitlement check
    const [auditsResult, aiResult, multiResult] = await Promise.all([
      hercules.commerce.check({ customer_id: user.customerId, resource_id: FEATURES.unlimitedAudits }),
      hercules.commerce.check({ customer_id: user.customerId, resource_id: FEATURES.aiContent }),
      hercules.commerce.check({ customer_id: user.customerId, resource_id: FEATURES.multipleBusinesses }),
    ]);

    return {
      customerId: user.customerId,
      unlimitedAudits: auditsResult.has_access,
      aiContent: aiResult.has_access,
      multipleBusinesses: multiResult.has_access,
      auditCount: user.auditCount ?? 0,
    };
  },
});
