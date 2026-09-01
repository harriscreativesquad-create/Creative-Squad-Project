import { useState } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { toast } from "sonner";
import { cn } from "@/lib/utils.ts";
import type { Doc } from "@/convex/_generated/dataModel.d.ts";
import {
  BarChart3,
  Plus,
  Trash2,
  Globe,
  Loader2,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  AlertCircle,
  Zap,
  Shield,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty.tsx";
import PlanGate from "./_components/plan-gate.tsx";

type CompetitorAnalysis = Doc<"competitorAnalyses">;

type AnalysisData = {
  competitorName?: string;
  overallScore?: number | null;
  fetchStatus?: "ok" | "unavailable";
  categories?: {
    websiteSeo?: { score: number | null; notes: string };
    localSeo?: { score: number | null; notes: string };
    content?: { score: number | null; notes: string };
    performance?: { score: number | null; notes: string };
    technicalSeo?: { score: number | null; notes: string };
  };
  strengths?: string[];
  weaknesses?: string[];
  opportunities?: string[];
  signals?: {
    title?: string;
    metaDescription?: string;
    hasLocalSchema?: boolean | null;
    hasMobileFriendly?: boolean | null;
    hasSSL?: boolean;
    localKeywordsFound?: string[];
  };
};

function ScoreBar({ score, label }: { score: number | null | undefined; label: string }) {
  const pct = score ?? 0;
  const color =
    pct >= 70 ? "bg-green-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">
          {score !== null && score !== undefined ? `${score}/100` : "N/A"}
        </span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function SignalBadge({ value, label }: { value: boolean | null | undefined; label: string }) {
  if (value === null || value === undefined) {
    return (
      <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
        <AlertCircle className="w-3 h-3" /> {label}: Unknown
      </span>
    );
  }
  return (
    <span
      className={cn(
        "flex items-center gap-1 text-xs px-2 py-0.5 rounded-full",
        value
          ? "text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30"
          : "text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/30",
      )}
    >
      {value ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
      {label}
    </span>
  );
}

function CompetitorCard({
  analysis,
  myScore,
  onDelete,
  onReanalyze,
  myBusinessName,
  myCategory,
  myCity,
}: {
  analysis: CompetitorAnalysis;
  myScore?: number;
  onDelete: () => void;
  onReanalyze: () => void;
  myBusinessName: string;
  myCategory: string;
  myCity: string;
}) {
  const [expanded, setExpanded] = useState(false);
  let data: AnalysisData = {};
  try {
    data = JSON.parse(analysis.analysisData) as AnalysisData;
  } catch {
    // ignore parse error
  }

  const score = data.overallScore;
  const vsMe = myScore !== undefined && score !== null && score !== undefined ? score - myScore : null;
  const scoreColor =
    score !== null && score !== undefined
      ? score >= 70
        ? "text-green-600 dark:text-green-400"
        : score >= 50
          ? "text-amber-600 dark:text-amber-400"
          : "text-red-600 dark:text-red-400"
      : "text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
          <Globe className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-sm">{analysis.competitorName ?? analysis.competitorUrl}</p>
            {data.fetchStatus === "unavailable" && (
              <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-300">
                Limited data
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">{analysis.competitorUrl}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Analyzed {new Date(analysis.analyzedAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span className={cn("text-2xl font-bold", scoreColor)}>
            {score !== null && score !== undefined ? score : "—"}
          </span>
          {vsMe !== null && (
            <span className={cn("text-xs font-medium", vsMe > 0 ? "text-red-500" : "text-green-500")}>
              {vsMe > 0 ? `+${vsMe} ahead` : `${Math.abs(vsMe)} behind`} you
            </span>
          )}
        </div>
      </div>

      {/* Score bars */}
      {data.categories && (
        <div className="px-4 pb-3 space-y-2">
          <ScoreBar score={data.categories.websiteSeo?.score} label="Website SEO" />
          <ScoreBar score={data.categories.localSeo?.score} label="Local SEO" />
          <ScoreBar score={data.categories.content?.score} label="Content" />
          <ScoreBar score={data.categories.technicalSeo?.score} label="Technical" />
        </div>
      )}

      {/* Expand toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-2.5 border-t border-border flex items-center justify-between text-xs text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer"
      >
        {expanded ? "Hide details" : "Show full analysis"}
        {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
              {/* Signals */}
              {data.signals && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Technical Signals</p>
                  <div className="flex flex-wrap gap-1.5">
                    <SignalBadge value={data.signals.hasSSL} label="SSL" />
                    <SignalBadge value={data.signals.hasMobileFriendly} label="Mobile-friendly" />
                    <SignalBadge value={data.signals.hasLocalSchema} label="Local Schema" />
                  </div>
                  {data.signals.title && data.signals.title !== "Unavailable" && (
                    <p className="text-xs text-muted-foreground">
                      <strong>Title:</strong> {data.signals.title}
                    </p>
                  )}
                  {data.signals.localKeywordsFound && data.signals.localKeywordsFound.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {data.signals.localKeywordsFound.map((kw) => (
                        <Badge key={kw} variant="secondary" className="text-[10px]">{kw}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Strengths */}
              {data.strengths && data.strengths.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                    <Shield className="w-3 h-3 text-amber-500" /> Their Strengths
                  </p>
                  <ul className="space-y-1">
                    {data.strengths.map((s, i) => (
                      <li key={i} className="text-xs text-foreground/80 flex items-start gap-1.5">
                        <span className="text-amber-500 mt-0.5">•</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Weaknesses */}
              {data.weaknesses && data.weaknesses.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 text-red-500" /> Their Weaknesses
                  </p>
                  <ul className="space-y-1">
                    {data.weaknesses.map((s, i) => (
                      <li key={i} className="text-xs text-foreground/80 flex items-start gap-1.5">
                        <span className="text-red-500 mt-0.5">•</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Opportunities */}
              {data.opportunities && data.opportunities.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-primary" /> How to Outrank Them
                  </p>
                  <ul className="space-y-1">
                    {data.opportunities.map((s, i) => (
                      <li key={i} className="text-xs text-foreground/80 flex items-start gap-1.5">
                        <Zap className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" /> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Category notes */}
              {data.categories && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Category Notes</p>
                  {Object.entries(data.categories).map(([key, cat]) => (
                    cat?.notes ? (
                      <div key={key} className="text-xs">
                        <span className="font-medium capitalize">{key.replace(/([A-Z])/g, " $1").trim()}: </span>
                        <span className="text-muted-foreground">{cat.notes}</span>
                      </div>
                    ) : null
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="px-4 pb-4 flex gap-2">
        <Button size="sm" variant="ghost" onClick={onReanalyze} className="gap-1.5 text-xs">
          <RefreshCw className="w-3 h-3" /> Re-analyze
        </Button>
        <Button size="sm" variant="ghost" onClick={onDelete} className="gap-1.5 text-xs text-destructive hover:text-destructive">
          <Trash2 className="w-3 h-3" /> Remove
        </Button>
      </div>
    </motion.div>
  );
}

function CompetitorsInner() {
  const businesses = useQuery(api.businesses.getMyBusinesses);
  const audits = useQuery(api.audits.getMyAudits);
  const business = businesses?.[0];
  const latestAudit = audits?.[0];
  const analyses = useQuery(api.competitors.getMyCompetitorAnalyses);
  const deleteAnalysis = useMutation(api.competitors.deleteCompetitorAnalysis);
  const analyzeCompetitor = useAction(api.aiActions.analyzeCompetitor);

  const [url, setUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingUrl, setAnalyzingUrl] = useState<string | null>(null);

  const handleAnalyze = async (competitorUrl?: string) => {
    const targetUrl = (competitorUrl ?? url).trim();
    if (!targetUrl) {
      toast.error("Please enter a competitor URL");
      return;
    }
    if (!business) {
      toast.error("Complete your business profile first");
      return;
    }
    setAnalyzing(true);
    setAnalyzingUrl(targetUrl);
    try {
      const { competitorName } = await analyzeCompetitor({
        competitorUrl: targetUrl,
        myBusinessName: business.name,
        myCategory: business.category,
        myCity: business.city,
      });
      setUrl("");
      toast.success(`Analysis complete for ${competitorName}`);
    } catch {
      toast.error("Analysis failed. Check the URL and try again.");
    } finally {
      setAnalyzing(false);
      setAnalyzingUrl(null);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-serif">Competitor Analysis</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Analyze competitor websites and find opportunities to outrank them
        </p>
      </div>

      {/* Notice */}
      <div className="bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm text-muted-foreground">
        <strong className="text-foreground">What's analyzed:</strong> Website HTML, on-page SEO signals, meta tags, schema markup, SSL, and local keyword usage. Traffic, backlinks, and rankings are <strong>not shown</strong> as they require paid third-party APIs.
      </div>

      {/* Add competitor */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <p className="font-semibold text-sm">Analyze a competitor</p>
        <div className="flex gap-2">
          <Input
            placeholder="https://competitor.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            className="flex-1"
          />
          <Button
            onClick={() => handleAnalyze()}
            disabled={analyzing || !url.trim() || !business}
            className="gap-2 flex-shrink-0"
          >
            {analyzing ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</>
            ) : (
              <><Plus className="w-4 h-4" /> Analyze</>
            )}
          </Button>
        </div>
        {!business && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            Complete your business profile in onboarding to enable analysis.
          </p>
        )}
        {analyzing && analyzingUrl && (
          <p className="text-xs text-muted-foreground animate-pulse">
            Fetching {analyzingUrl} and running SEO analysis... this may take 15-30 seconds.
          </p>
        )}
      </div>

      {/* Your score context */}
      {latestAudit && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 flex items-center gap-3">
          <BarChart3 className="w-4 h-4 text-primary flex-shrink-0" />
          <p className="text-sm">
            Your SEO score: <span className="font-bold text-primary">{latestAudit.overallScore}/100</span>
            {" "} — Competitor scores above this mean they rank higher.
          </p>
        </div>
      )}

      {/* Analyses list */}
      {analyses === undefined ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      ) : analyses.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><BarChart3 /></EmptyMedia>
            <EmptyTitle>No competitors analyzed yet</EmptyTitle>
            <EmptyDescription>
              Enter a competitor URL above to get a full SEO comparison.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="space-y-4">
          {analyses.map((a) => (
            <CompetitorCard
              key={a._id}
              analysis={a}
              myScore={latestAudit?.overallScore}
              onDelete={async () => {
                await deleteAnalysis({ id: a._id });
                toast.success("Competitor removed");
              }}
              onReanalyze={() => handleAnalyze(a.competitorUrl)}
              myBusinessName={business?.name ?? ""}
              myCategory={business?.category ?? ""}
              myCity={business?.city ?? ""}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CompetitorsPage() {
  return (
    <PlanGate feature="ai_content" featureName="Competitor Analysis">
      <AuthLoading>
        <div className="p-6 space-y-4">
          {[1, 2].map((i) => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      </AuthLoading>
      <Authenticated>
        <CompetitorsInner />
      </Authenticated>
      <Unauthenticated>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-muted-foreground">Please sign in to use competitor analysis.</p>
          <SignInButton />
        </div>
      </Unauthenticated>
    </PlanGate>
  );
}
