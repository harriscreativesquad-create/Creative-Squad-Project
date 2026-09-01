import { useState } from "react";
import { useAction, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { toast } from "sonner";
import { cn } from "@/lib/utils.ts";
import { useEntitlements } from "@/hooks/use-entitlements.ts";
import { ConvexError } from "convex/values";
import type { Doc } from "@/convex/_generated/dataModel.d.ts";
import {
  Zap,
  Globe,
  MapPin,
  Building2,
  TrendingUp,
  Star,
  Search,
  FileText,
  CheckCircle,
  AlertTriangle,
  Info,
  ArrowRight,
  RefreshCw,
  Clock,
  ChevronDown,
  ChevronUp,
  Loader2,
  BarChart3,
  Lightbulb,
} from "lucide-react";

type AuditResult = {
  overallScore: number;
  websiteSummary?: string;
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
};

const CATEGORIES = [
  "Restaurant & Food",
  "Retail & Shopping",
  "Health & Medical",
  "Beauty & Wellness",
  "Home Services",
  "Auto Services",
  "Professional Services",
  "Education & Tutoring",
  "Fitness & Sports",
  "Entertainment",
  "Real Estate",
  "Financial Services",
  "Legal Services",
  "Pet Services",
  "Other",
];

const CATEGORY_META: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  websiteSeo: { icon: Globe, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950" },
  localSeo: { icon: MapPin, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950" },
  content: { icon: FileText, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950" },
  reviews: { icon: Star, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950" },
  googleBusinessProfile: { icon: Search, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950" },
};

const CATEGORY_LABELS: Record<string, string> = {
  websiteSeo: "Website SEO",
  localSeo: "Local SEO",
  content: "Content",
  reviews: "Reviews",
  googleBusinessProfile: "Google Business",
};

const IMPACT_CONFIG = {
  high: { label: "High Impact", color: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300", icon: AlertTriangle },
  medium: { label: "Medium Impact", color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300", icon: Info },
  low: { label: "Low Impact", color: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300", icon: CheckCircle },
};

function scoreColor(score: number) {
  if (score >= 75) return "text-green-600 dark:text-green-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

function scoreBarColor(score: number) {
  if (score >= 75) return "bg-green-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-red-500";
}

function scoreLabel(score: number) {
  if (score >= 80) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 45) return "Fair";
  if (score >= 25) return "Poor";
  return "Critical";
}

function CircleScore({ score, size = 120 }: { score: number; size?: number }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (score / 100) * circumference;

  const strokeColor =
    score >= 75 ? "#22c55e" : score >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        className="text-muted/30"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={strokeColor}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: circumference - dash }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
      />
    </svg>
  );
}

function AuditForm({
  onSubmit,
  isLoading,
  defaultValues,
}: {
  onSubmit: (v: { businessName: string; websiteUrl: string; category: string; city: string }) => void;
  isLoading: boolean;
  defaultValues?: { businessName?: string; websiteUrl?: string; category?: string; city?: string };
}) {
  const [businessName, setBusinessName] = useState(defaultValues?.businessName ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(defaultValues?.websiteUrl ?? "");
  const [category, setCategory] = useState(defaultValues?.category ?? "");
  const [city, setCity] = useState(defaultValues?.city ?? "");

  const canSubmit = businessName.trim() && websiteUrl.trim() && category && city.trim() && !isLoading;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-8"
    >
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
          <Zap className="w-7 h-7 text-primary" />
        </div>
        <h1 className="text-2xl font-bold font-serif">Business SEO Audit</h1>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          Enter your business details and we'll analyze your website to generate a personalized Local SEO score with actionable recommendations.
        </p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="businessName">Business Name *</Label>
            <Input
              id="businessName"
              placeholder="e.g. Chen's Bakery"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              placeholder="e.g. Austin"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="websiteUrl">Website URL *</Label>
          <Input
            id="websiteUrl"
            placeholder="https://yourbusiness.com"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            type="url"
          />
        </div>

        <div className="space-y-2">
          <Label>Business Category *</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "text-left px-3 py-2 rounded-lg border text-xs transition-all cursor-pointer",
                  category === cat
                    ? "border-primary bg-primary/10 text-primary font-medium"
                    : "border-border hover:border-primary/40 hover:bg-muted",
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <Button
          className="w-full gap-2"
          size="lg"
          disabled={!canSubmit}
          onClick={() => onSubmit({ businessName, websiteUrl, category, city })}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing your business...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Run SEO Audit
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}

function LoadingState() {
  const steps = [
    "Fetching your website...",
    "Analyzing SEO signals...",
    "Evaluating local presence...",
    "Checking content quality...",
    "Generating recommendations...",
  ];
  const [stepIdx, setStepIdx] = useState(0);

  // Cycle through steps visually
  useState(() => {
    const interval = setInterval(() => {
      setStepIdx((i) => Math.min(i + 1, steps.length - 1));
    }, 2500);
    return () => clearInterval(interval);
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-md mx-auto text-center space-y-8 py-12"
    >
      <div className="relative w-24 h-24 mx-auto">
        <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <Zap className="w-8 h-8 text-primary" />
        </div>
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold font-serif">Analyzing Your Business</h2>
        <AnimatePresence mode="wait">
          <motion.p
            key={stepIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="text-muted-foreground text-sm"
          >
            {steps[stepIdx]}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="flex justify-center gap-1.5">
        {steps.map((_, i) => (
          <div
            key={i}
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-500",
              i <= stepIdx ? "bg-primary" : "bg-muted",
            )}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">This usually takes 10–20 seconds</p>
    </motion.div>
  );
}

function RecommendationCard({ rec, index }: { rec: AuditResult["recommendations"][0]; index: number }) {
  const [expanded, setExpanded] = useState(index < 3);
  const impact = IMPACT_CONFIG[rec.impact];
  const ImpactIcon = impact.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left cursor-pointer hover:bg-muted/30 transition-colors"
      >
        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold flex-shrink-0">
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{rec.title}</p>
          <p className="text-xs text-muted-foreground">{rec.category}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={cn("flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full", impact.color)}>
            <ImpactIcon className="w-3 h-3" />
            {impact.label}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0 border-t border-border">
              <p className="text-sm text-muted-foreground leading-relaxed mt-3">{rec.explanation}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function AuditResults({
  result,
  businessName,
  websiteUrl,
  city,
  onRerun,
}: {
  result: AuditResult;
  businessName: string;
  websiteUrl: string;
  city: string;
  onRerun: () => void;
}) {
  const [filterImpact, setFilterImpact] = useState<"all" | "high" | "medium" | "low">("all");

  const filteredRecs = result.recommendations.filter(
    (r) => filterImpact === "all" || r.impact === filterImpact,
  );

  const highCount = result.recommendations.filter((r) => r.impact === "high").length;
  const medCount = result.recommendations.filter((r) => r.impact === "medium").length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-4xl"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold font-serif">SEO Audit Results</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {businessName} · {city} · {websiteUrl}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onRerun} className="gap-2 self-start">
          <RefreshCw className="w-4 h-4" />
          Run New Audit
        </Button>
      </div>

      {/* Overall score + category scores */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Big score card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center justify-center gap-3 md:row-span-1"
        >
          <div className="relative">
            <CircleScore score={result.overallScore} size={140} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={cn("text-4xl font-bold font-serif", scoreColor(result.overallScore))}>
                {result.overallScore}
              </span>
              <span className="text-xs text-muted-foreground">/100</span>
            </div>
          </div>
          <div className="text-center">
            <p className={cn("text-lg font-bold", scoreColor(result.overallScore))}>
              {scoreLabel(result.overallScore)}
            </p>
            <p className="text-xs text-muted-foreground">Overall Local SEO Score</p>
          </div>
          <div className="flex gap-3 pt-1 text-center text-xs text-muted-foreground">
            <div>
              <p className="font-bold text-red-600 dark:text-red-400">{highCount}</p>
              <p>High priority</p>
            </div>
            <div className="w-px bg-border" />
            <div>
              <p className="font-bold text-amber-600 dark:text-amber-400">{medCount}</p>
              <p>Medium priority</p>
            </div>
          </div>
        </motion.div>

        {/* Category scores */}
        <div className="md:col-span-2 bg-card border border-border rounded-2xl p-5 space-y-4">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Category Breakdown</h2>
          {Object.entries(result.categoryScores).map(([key, score], i) => {
            const meta = CATEGORY_META[key];
            const Icon = meta?.icon ?? BarChart3;
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.07 }}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className={cn("w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0", meta?.bg)}>
                      <Icon className={cn("w-3.5 h-3.5", meta?.color)} />
                    </div>
                    <span className="font-medium">{CATEGORY_LABELS[key]}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("font-bold", scoreColor(score))}>{score}</span>
                    <span className="text-muted-foreground text-xs">{scoreLabel(score)}</span>
                  </div>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className={cn("h-full rounded-full", scoreBarColor(score))}
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 0.8, delay: 0.3 + i * 0.07, ease: "easeOut" }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Website summary */}
      {result.websiteSummary && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-primary/5 border border-primary/20 rounded-xl px-5 py-4 flex gap-3"
        >
          <Lightbulb className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-primary mb-0.5">What we found</p>
            <p className="text-sm text-foreground/80">{result.websiteSummary}</p>
          </div>
        </motion.div>
      )}

      {/* Recommendations */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-lg font-serif">Prioritized Recommendations</h2>
            <p className="text-sm text-muted-foreground">
              {result.recommendations.length} actions to improve your local ranking
            </p>
          </div>
          {/* Filter */}
          <div className="flex gap-1.5 bg-muted p-1 rounded-lg flex-wrap">
            {(["all", "high", "medium", "low"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilterImpact(f)}
                className={cn(
                  "px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer capitalize",
                  filterImpact === f
                    ? "bg-background shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f === "all" ? "All" : `${f} impact`}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <AnimatePresence mode="wait">
            {filteredRecs.map((rec, i) => (
              <RecommendationCard key={rec.title} rec={rec} index={i} />
            ))}
          </AnimatePresence>
          {filteredRecs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No {filterImpact}-impact recommendations found.
            </div>
          )}
        </div>
      </div>

      {/* CTA to upgrade */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-sidebar text-sidebar-foreground rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold">Track your progress over time</p>
            <p className="text-sm text-sidebar-foreground/60">
              Run audits regularly and watch your score climb with Pro.
            </p>
          </div>
        </div>
        <Button size="sm" className="flex-shrink-0" onClick={onRerun}>
          Run Another Audit <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </motion.div>
    </motion.div>
  );
}

export default function AuditPage() {
  const businesses = useQuery(api.businesses.getMyBusinesses);
  const runAudit = useAction(api.auditAction.runAudit);
  const navigate = useNavigate();
  const entitlements = useEntitlements();

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const [lastForm, setLastForm] = useState<{
    businessName: string;
    websiteUrl: string;
    category: string;
    city: string;
  } | null>(null);

  // Pre-fill from onboarded business
  const business = businesses?.[0];
  const defaults = business
    ? {
        businessName: business.name,
        websiteUrl: business.website ?? "",
        category: business.category,
        city: business.city,
      }
    : undefined;

  // Show upgrade wall if free tier exhausted and no unlimited_audits entitlement
  const isBlocked =
    !entitlements.isLoading &&
    !entitlements.unlimitedAudits &&
    entitlements.auditCount >= 1;

  const handleSubmit = async (values: {
    businessName: string;
    websiteUrl: string;
    category: string;
    city: string;
  }) => {
    setIsLoading(true);
    setResult(null);
    setLimitReached(false);
    setLastForm(values);
    try {
      const auditResult = await runAudit(values);
      setResult(auditResult as AuditResult);
      entitlements.refresh();
    } catch (err) {
      if (err instanceof ConvexError && (err.data as { code?: string })?.code === "FORBIDDEN") {
        setLimitReached(true);
      } else {
        toast.error("Audit failed. Please check the URL and try again.");
      }
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRerun = () => {
    setResult(null);
    setLimitReached(false);
  };

  // Upgrade wall
  if (isBlocked || limitReached) {
    return (
      <div className="p-4 md:p-6 flex items-center justify-center min-h-[70vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center space-y-5"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <Zap className="w-8 h-8 text-primary" />
          </div>
          <div className="space-y-2">
            <Badge className="bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-0">
              Free plan limit reached
            </Badge>
            <h2 className="text-xl font-bold font-serif">You've used your free audit</h2>
            <p className="text-sm text-muted-foreground">
              The free plan includes <strong>1 SEO audit</strong>. Upgrade to Growth for unlimited audits, AI content generation, and more.
            </p>
          </div>
          <div className="bg-muted rounded-xl p-4 text-left space-y-2">
            {[
              "Unlimited SEO audits",
              "AI content generation",
              "GBP posts & review responses",
              "Landing page & FAQ ideas",
            ].map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{f}</span>
              </div>
            ))}
          </div>
          <Button className="w-full gap-2" onClick={() => navigate("/dashboard/settings")}>
            Upgrade to Growth — $59/mo <ArrowRight className="w-4 h-4" />
          </Button>
          <p className="text-xs text-muted-foreground">Cancel anytime. Billed monthly via Stripe.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      {/* Usage badge for free users */}
      {!entitlements.isLoading && !entitlements.unlimitedAudits && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex items-center gap-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-2.5"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
          <p className="text-sm text-amber-800 dark:text-amber-300">
            <strong>Free plan:</strong> {entitlements.auditCount}/1 audit used.{" "}
            <button
              onClick={() => navigate("/dashboard/settings")}
              className="underline cursor-pointer font-medium"
            >
              Upgrade to Growth
            </button>{" "}
            for unlimited audits.
          </p>
        </motion.div>
      )}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <LoadingState />
          </motion.div>
        ) : result && lastForm ? (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AuditResults
              result={result}
              businessName={lastForm.businessName}
              websiteUrl={lastForm.websiteUrl}
              city={lastForm.city}
              onRerun={handleRerun}
            />
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AuditForm onSubmit={handleSubmit} isLoading={isLoading} defaultValues={defaults} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
