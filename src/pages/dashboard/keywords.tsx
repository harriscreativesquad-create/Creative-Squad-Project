import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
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
  Search,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPin,
  Loader2,
  Info,
} from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty.tsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.tsx";

type Keyword = Doc<"keywords">;

function PositionChange({ current, previous }: { current?: number | null; previous?: number | null }) {
  if (current === null || current === undefined) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  if (previous === null || previous === undefined) {
    return <span className="text-xs font-bold text-foreground">#{current}</span>;
  }
  const diff = previous - current; // positive = improved (lower number = better rank)
  if (diff > 0) {
    return (
      <span className="flex items-center gap-1 text-xs font-bold text-green-600 dark:text-green-400">
        #{current} <TrendingUp className="w-3 h-3" /> +{diff}
      </span>
    );
  }
  if (diff < 0) {
    return (
      <span className="flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400">
        #{current} <TrendingDown className="w-3 h-3" /> {diff}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs font-bold text-foreground">
      #{current} <Minus className="w-3 h-3 text-muted-foreground" />
    </span>
  );
}

function KeywordRow({
  kw,
  onDelete,
}: {
  kw: Keyword;
  onDelete: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl p-3 flex items-center gap-3"
    >
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{kw.keyword}</p>
        <div className="flex items-center gap-1 mt-0.5">
          <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0" />
          <span className="text-xs text-muted-foreground truncate">{kw.location}</span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
        <PositionChange current={kw.currentPosition} previous={kw.previousPosition} />
        {kw.lastChecked && (
          <span className="text-[10px] text-muted-foreground">
            {new Date(kw.lastChecked).toLocaleDateString()}
          </span>
        )}
      </div>
      <button
        onClick={onDelete}
        className="p-1.5 rounded-md hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer text-muted-foreground flex-shrink-0"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

function AddKeywordDialog({
  open,
  onClose,
  defaultLocation,
  businessId,
}: {
  open: boolean;
  onClose: () => void;
  defaultLocation: string;
  businessId?: Doc<"businesses">["_id"];
}) {
  const addKeyword = useMutation(api.keywords.addKeyword);
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState(defaultLocation);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) {
      toast.error("Please enter a keyword");
      return;
    }
    setSaving(true);
    try {
      await addKeyword({ keyword: keyword.trim(), location: location.trim() || defaultLocation, businessId });
      toast.success("Keyword added");
      setKeyword("");
      onClose();
    } catch (err) {
      if (err instanceof Error && err.message.includes("already tracked")) {
        toast.error("This keyword is already being tracked");
      } else {
        toast.error("Failed to add keyword");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Track New Keyword</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Keyword *</label>
            <Input
              placeholder="e.g. plumber near me"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Target Location</label>
            <Input
              placeholder="e.g. New York, NY"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div className="flex gap-2 pt-1">
            <Button type="submit" disabled={saving} className="flex-1">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
              Add Keyword
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function KeywordsInner() {
  const businesses = useQuery(api.businesses.getMyBusinesses);
  const business = businesses?.[0];
  const keywords = useQuery(api.keywords.getMyKeywords);
  const deleteKeyword = useMutation(api.keywords.deleteKeyword);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = keywords?.filter((k) =>
    k.keyword.toLowerCase().includes(search.toLowerCase()),
  ) ?? [];

  const improved = keywords?.filter(
    (k) =>
      k.currentPosition !== null &&
      k.currentPosition !== undefined &&
      k.previousPosition !== null &&
      k.previousPosition !== undefined &&
      k.previousPosition > k.currentPosition,
  ).length ?? 0;

  const dropped = keywords?.filter(
    (k) =>
      k.currentPosition !== null &&
      k.currentPosition !== undefined &&
      k.previousPosition !== null &&
      k.previousPosition !== undefined &&
      k.previousPosition < k.currentPosition,
  ).length ?? 0;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold font-serif">Keyword Tracking</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track keywords you want to rank for in local search
          </p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2 flex-shrink-0">
          <Plus className="w-4 h-4" />
          Add Keyword
        </Button>
      </div>

      {/* Data availability notice */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-3">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
              Automatic rank tracking not yet connected
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Live keyword ranking data requires Google Search Console API or a rank-tracking service. Add keywords to track and update positions manually, or connect GSC in settings for automatic data.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      {keywords && keywords.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card border border-border rounded-xl p-3">
            <p className="text-xs text-muted-foreground mb-1">Total Keywords</p>
            <p className="text-xl font-bold">{keywords.length}</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-3">
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-green-500" /> Improved
            </p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">{improved}</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-3">
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <TrendingDown className="w-3 h-3 text-red-500" /> Dropped
            </p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">{dropped}</p>
          </div>
        </div>
      )}

      {/* Search filter */}
      {keywords && keywords.length > 2 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      )}

      {/* Legend */}
      {keywords && keywords.length > 0 && (
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3 text-green-500" /> Rank improved</span>
          <span className="flex items-center gap-1"><TrendingDown className="w-3 h-3 text-red-500" /> Rank dropped</span>
          <span className="flex items-center gap-1"><Minus className="w-3 h-3" /> No change</span>
          <span>— = No data yet</span>
        </div>
      )}

      {/* Keyword list */}
      {keywords === undefined ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : keywords.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><Search /></EmptyMedia>
            <EmptyTitle>No keywords tracked yet</EmptyTitle>
            <EmptyDescription>
              Add keywords you want your business to rank for in local search.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" onClick={() => setShowAdd(true)}>
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Add First Keyword
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <AnimatePresence>
          <div className="space-y-2">
            {filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No keywords match your search.
              </p>
            ) : (
              filtered.map((kw) => (
                <KeywordRow
                  key={kw._id}
                  kw={kw}
                  onDelete={async () => {
                    await deleteKeyword({ id: kw._id });
                    toast.success("Keyword removed");
                  }}
                />
              ))
            )}
          </div>
        </AnimatePresence>
      )}

      {/* How to update positions */}
      {keywords && keywords.length > 0 && (
        <div className="bg-muted/50 rounded-xl p-4 space-y-2">
          <p className="text-sm font-medium">How to track rankings</p>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Search your keyword on Google (in an incognito window for unbiased results)</li>
            <li>Note which position your business appears at</li>
            <li>Connect Google Search Console for automatic impression data</li>
          </ol>
        </div>
      )}

      <AddKeywordDialog
        open={showAdd}
        onClose={() => setShowAdd(false)}
        defaultLocation={business ? `${business.city}, ${business.state}` : ""}
        businessId={business?._id}
      />
    </div>
  );
}

export default function KeywordsPage() {
  return (
    <>
      <AuthLoading>
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      </AuthLoading>
      <Authenticated>
        <KeywordsInner />
      </Authenticated>
      <Unauthenticated>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-muted-foreground">Please sign in to track keywords.</p>
          <SignInButton />
        </div>
      </Unauthenticated>
    </>
  );
}
