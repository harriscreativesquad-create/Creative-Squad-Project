import { useState } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { toast } from "sonner";
import { cn } from "@/lib/utils.ts";
import { useEntitlements } from "@/hooks/use-entitlements.ts";
import {
  CheckCircle,
  XCircle,
  Zap,
  Building2,
  Briefcase,
  Crown,
  ArrowRight,
  Loader2,
  CreditCard,
  Shield,
  MapPin,
  Users,
  Globe,
  ExternalLink,
  Sparkles,
  BarChart3,
  Star,
} from "lucide-react";

type Plan = "free" | "growth" | "agency";

const PLANS: Array<{
  id: Plan;
  name: string;
  price: string;
  period: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  badge?: string;
  features: Array<{ label: string; included: boolean }>;
}> = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Try it out",
    icon: MapPin,
    color: "text-slate-500",
    bgColor: "bg-slate-100 dark:bg-slate-900",
    features: [
      { label: "1 SEO audit", included: true },
      { label: "1 business location", included: true },
      { label: "Basic recommendations", included: true },
      { label: "Unlimited audits", included: false },
      { label: "AI content generation", included: false },
      { label: "Review response templates", included: false },
      { label: "Multiple businesses", included: false },
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: "$59",
    period: "per month",
    description: "For growing businesses",
    icon: Zap,
    color: "text-primary",
    bgColor: "bg-primary/10",
    badge: "Most Popular",
    features: [
      { label: "Unlimited SEO audits", included: true },
      { label: "1 business location", included: true },
      { label: "Advanced recommendations", included: true },
      { label: "AI content generation", included: true },
      { label: "GBP posts & review responses", included: true },
      { label: "Landing page & FAQ ideas", included: true },
      { label: "Multiple businesses", included: false },
    ],
  },
  {
    id: "agency",
    name: "Agency",
    price: "$149",
    period: "per month",
    description: "For agencies & franchises",
    icon: Crown,
    color: "text-amber-500",
    bgColor: "bg-amber-50 dark:bg-amber-950",
    features: [
      { label: "Unlimited SEO audits", included: true },
      { label: "Multiple business locations", included: true },
      { label: "Advanced recommendations", included: true },
      { label: "AI content generation", included: true },
      { label: "GBP posts & review responses", included: true },
      { label: "Landing page & FAQ ideas", included: true },
      { label: "Priority support", included: true },
    ],
  },
];

const FEATURE_COMPARISON = [
  { feature: "SEO Audits", free: "1 total", growth: "Unlimited", agency: "Unlimited" },
  { feature: "Business locations", free: "1", growth: "1", agency: "Unlimited" },
  { feature: "AI content generation", free: "—", growth: "✓", agency: "✓" },
  { feature: "GBP Posts", free: "—", growth: "✓", agency: "✓" },
  { feature: "Review response templates", free: "—", growth: "✓", agency: "✓" },
  { feature: "Landing page ideas", free: "—", growth: "✓", agency: "✓" },
  { feature: "FAQ generation", free: "—", growth: "✓", agency: "✓" },
  { feature: "Social media content", free: "—", growth: "✓", agency: "✓" },
  { feature: "Multiple businesses", free: "—", growth: "—", agency: "✓" },
  { feature: "Support", free: "Email", growth: "Email", agency: "Priority" },
];

function resolveCurrentPlan(ents: ReturnType<typeof useEntitlements>): Plan {
  if (ents.multipleBusinesses) return "agency";
  if (ents.unlimitedAudits || ents.aiContent) return "growth";
  return "free";
}

function PlanCard({
  plan,
  currentPlan,
  onUpgrade,
  onManage,
  loadingPlan,
}: {
  plan: (typeof PLANS)[number];
  currentPlan: Plan;
  onUpgrade: (p: "growth" | "agency") => void;
  onManage: () => void;
  loadingPlan: Plan | null;
}) {
  const isCurrent = plan.id === currentPlan;
  const planRank: Record<Plan, number> = { free: 0, growth: 1, agency: 2 };
  const isDowngrade = planRank[plan.id] < planRank[currentPlan];
  const isUpgrade = planRank[plan.id] > planRank[currentPlan];
  const isLoading = loadingPlan === plan.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative rounded-2xl border p-6 flex flex-col gap-5 bg-card",
        isCurrent ? "border-primary shadow-md ring-2 ring-primary/20" : "border-border hover:shadow-sm",
      )}
    >
      {"badge" in plan && plan.badge && !isCurrent && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-primary text-primary-foreground px-3">{plan.badge}</Badge>
        </div>
      )}
      {isCurrent && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-foreground text-background px-3">Current Plan</Badge>
        </div>
      )}

      <div className="flex items-start justify-between">
        <div>
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", plan.bgColor)}>
            <plan.icon className={cn("w-5 h-5", plan.color)} />
          </div>
          <h3 className="text-lg font-bold font-serif">{plan.name}</h3>
          <p className="text-sm text-muted-foreground">{plan.description}</p>
        </div>
        <div className="text-right">
          <span className="text-3xl font-bold font-serif">{plan.price}</span>
          <p className="text-xs text-muted-foreground">/{plan.period}</p>
        </div>
      </div>

      <ul className="space-y-2.5 flex-1">
        {plan.features.map((f) => (
          <li key={f.label} className="flex items-center gap-2.5 text-sm">
            {f.included ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0 text-primary" />
            ) : (
              <XCircle className="w-4 h-4 flex-shrink-0 text-muted-foreground/30" />
            )}
            <span className={f.included ? "text-foreground" : "text-muted-foreground/50 line-through"}>
              {f.label}
            </span>
          </li>
        ))}
      </ul>

      {isCurrent ? (
        currentPlan !== "free" ? (
          <Button variant="secondary" className="w-full gap-2" onClick={onManage}>
            <CreditCard className="w-4 h-4" />
            Manage Subscription
          </Button>
        ) : (
          <Button variant="secondary" className="w-full" disabled>
            Current Plan
          </Button>
        )
      ) : plan.id === "free" ? (
        isDowngrade ? (
          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={onManage}
          >
            Cancel via Billing Portal
          </Button>
        ) : null
      ) : (
        <Button
          className="w-full gap-2"
          onClick={() => onUpgrade(plan.id as "growth" | "agency")}
          disabled={!!loadingPlan}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isUpgrade ? (
            <>
              Upgrade to {plan.name} <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <>Switch to {plan.name}</>
          )}
        </Button>
      )}
    </motion.div>
  );
}

export default function SettingsPage() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const businesses = useQuery(api.businesses.getMyBusinesses);
  const createCheckout = useAction(api.billing.createCheckoutSession);
  const getBillingPortal = useAction(api.billing.getBillingPortalUrl);
  const entitlements = useEntitlements();

  const [loadingPlan, setLoadingPlan] = useState<Plan | null>(null);
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [activeTab, setActiveTab] = useState<"billing" | "profile" | "business">("billing");

  const currentPlan = resolveCurrentPlan(entitlements);
  const business = businesses?.[0];

  const handleUpgrade = async (plan: "growth" | "agency") => {
    setLoadingPlan(plan);
    try {
      const result = await createCheckout({
        plan,
        successUrl: window.location.origin + "/dashboard/settings?upgraded=1",
        cancelUrl: window.location.href,
      });
      if (result.url) {
        window.open(result.url, "_blank");
      }
    } catch {
      toast.error("Failed to start checkout. Please try again.");
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleManageBilling = async () => {
    setLoadingPortal(true);
    try {
      const result = await getBillingPortal({ returnUrl: window.location.href });
      window.open(result.url, "_blank");
    } catch {
      toast.error("Could not open billing portal. Please try again.");
    } finally {
      setLoadingPortal(false);
    }
  };

  if (currentUser === undefined || entitlements.isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-40" />
        <div className="grid md:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-96" />)}
        </div>
      </div>
    );
  }

  const TABS = [
    { id: "billing" as const, label: "Billing & Plans", icon: CreditCard },
    { id: "profile" as const, label: "Profile", icon: Users },
    { id: "business" as const, label: "Business", icon: Building2 },
  ];

  const planMeta = PLANS.find((p) => p.id === currentPlan)!;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold font-serif">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account and subscription</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer",
              activeTab === tab.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ── Billing Tab ── */}
        {activeTab === "billing" && (
          <motion.div
            key="billing"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            {/* Current plan summary */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", planMeta.bgColor)}>
                  <planMeta.icon className={cn("w-6 h-6", planMeta.color)} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold">{planMeta.name} Plan</h3>
                    <Badge variant="secondary" className="text-primary bg-primary/10 text-[11px]">Active</Badge>
                    {currentPlan === "free" && (
                      <Badge variant="secondary" className="text-amber-600 bg-amber-50 dark:bg-amber-950 text-[11px] border-0">
                        {entitlements.auditCount}/1 audits used
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {currentPlan === "free"
                      ? "You have 1 free audit. Upgrade to Growth for unlimited audits and AI content."
                      : currentPlan === "growth"
                        ? "Unlimited audits + AI content generation · billed monthly"
                        : "All Growth features + multiple businesses · billed monthly"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {currentPlan !== "free" && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleManageBilling}
                    disabled={loadingPortal}
                    className="gap-2"
                  >
                    {loadingPortal ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
                    Manage Billing
                  </Button>
                )}
                {currentPlan === "free" && entitlements.auditCount >= 1 && (
                  <Badge className="bg-destructive/10 text-destructive border-0 gap-1">
                    Audit limit reached
                  </Badge>
                )}
              </div>
            </div>

            {/* Entitlements quick view */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { icon: BarChart3, label: "Unlimited Audits", active: entitlements.unlimitedAudits },
                { icon: Sparkles, label: "AI Content", active: entitlements.aiContent },
                { icon: Building2, label: "Multiple Businesses", active: entitlements.multipleBusinesses },
              ].map(({ icon: Icon, label, active }) => (
                <div
                  key={label}
                  className={cn(
                    "flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium",
                    active
                      ? "border-primary/30 bg-primary/5 text-primary"
                      : "border-border bg-card text-muted-foreground",
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                  {active ? (
                    <CheckCircle className="w-3.5 h-3.5 ml-auto flex-shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 ml-auto flex-shrink-0 opacity-40" />
                  )}
                </div>
              ))}
            </div>

            {/* Plan cards */}
            <div>
              <h2 className="text-lg font-semibold mb-4">Choose your plan</h2>
              <div className="grid md:grid-cols-3 gap-5">
                {PLANS.map((plan, i) => (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <PlanCard
                      plan={plan}
                      currentPlan={currentPlan}
                      onUpgrade={handleUpgrade}
                      onManage={handleManageBilling}
                      loadingPlan={loadingPlan}
                    />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Feature comparison */}
            <div>
              <h2 className="text-lg font-semibold mb-4">Full feature comparison</h2>
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-5 py-3 font-medium text-muted-foreground">Feature</th>
                      {PLANS.map((p) => (
                        <th key={p.id} className={cn("text-center px-4 py-3 font-medium", p.id === currentPlan && "text-primary")}>
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {FEATURE_COMPARISON.map((row, i) => (
                      <tr key={row.feature} className={cn("border-b border-border last:border-0", i % 2 !== 0 && "bg-muted/20")}>
                        <td className="px-5 py-3 text-muted-foreground">{row.feature}</td>
                        {(["free", "growth", "agency"] as const).map((p) => (
                          <td
                            key={p}
                            className={cn(
                              "text-center px-4 py-3",
                              p === currentPlan ? "text-primary font-medium" : "text-foreground",
                              row[p] === "—" && "text-muted-foreground/40",
                            )}
                          >
                            {row[p]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                Payments are processed securely via Stripe. Cancel anytime from the billing portal.
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Profile Tab ── */}
        {activeTab === "profile" && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-card border border-border rounded-2xl p-6 space-y-5"
          >
            <h2 className="font-semibold">Account Profile</h2>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold flex-shrink-0">
                {currentUser?.name?.charAt(0).toUpperCase() ?? "U"}
              </div>
              <div>
                <p className="font-medium">{currentUser?.name ?? "—"}</p>
                <p className="text-sm text-muted-foreground">{currentUser?.email ?? "—"}</p>
                <Badge variant="secondary" className="text-primary bg-primary/10 border-0 mt-1 text-[11px]">
                  {planMeta.name} Plan
                </Badge>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {[
                { label: "Full Name", value: currentUser?.name ?? "—" },
                { label: "Email Address", value: currentUser?.email ?? "—" },
                { label: "Current Plan", value: `${planMeta.name} · ${planMeta.price}/${planMeta.period}` },
                { label: "Member Since", value: currentUser?._creationTime ? new Date(currentUser._creationTime).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—" },
                { label: "Audits Run", value: String(entitlements.auditCount) },
              ].map((field) => (
                <div key={field.label} className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{field.label}</p>
                  <p className="text-sm font-medium">{field.value}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground pt-2 border-t border-border">
              Profile information is synced from Hercules Auth. To update your name or email, visit the auth portal.
            </p>
          </motion.div>
        )}

        {/* ── Business Tab ── */}
        {activeTab === "business" && (
          <motion.div
            key="business"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-card border border-border rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Business Profile</h2>
              {entitlements.multipleBusinesses && (
                <Badge className="bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border-0 gap-1.5 text-xs">
                  <Crown className="w-3 h-3" />
                  Agency — Multiple businesses
                </Badge>
              )}
            </div>
            {business ? (
              <div className="grid sm:grid-cols-2 gap-5">
                {[
                  { label: "Business Name", value: business.name, icon: Building2 },
                  { label: "Category", value: business.category, icon: Briefcase },
                  { label: "City", value: business.city, icon: MapPin },
                  { label: "State / Province", value: business.state, icon: Globe },
                  { label: "Country", value: business.country ?? "United States", icon: Globe },
                  { label: "Website", value: business.website ?? "Not set", icon: Globe },
                  { label: "Phone", value: business.phone ?? "Not set", icon: Star },
                ].map((field) => (
                  <div key={field.label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                      <field.icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{field.label}</p>
                      <p className="text-sm font-medium mt-0.5">{field.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No business profile found.</p>
            )}
            <p className="text-xs text-muted-foreground pt-2 border-t border-border">
              Business profile editing coming soon.
              {!entitlements.multipleBusinesses && " Upgrade to Agency to manage multiple business locations."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
