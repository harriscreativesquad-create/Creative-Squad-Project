import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { toast } from "sonner";
import { cn } from "@/lib/utils.ts";
import type { Doc } from "@/convex/_generated/dataModel.d.ts";
import {
  Star,
  Plus,
  Trash2,
  Sparkles,
  Copy,
  Check,
  Edit3,
  Loader2,
  MessageCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  Filter,
  X,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty.tsx";
import PlanGate from "./_components/plan-gate.tsx";

type Review = Doc<"reviews">;

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            "w-3.5 h-3.5",
            n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30",
          )}
        />
      ))}
    </div>
  );
}

function SentimentBadge({ sentiment }: { sentiment?: string }) {
  if (!sentiment) return null;
  const config = {
    positive: { label: "Positive", className: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" },
    neutral: { label: "Neutral", className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400" },
    negative: { label: "Negative", className: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
  }[sentiment as "positive" | "neutral" | "negative"] ?? { label: sentiment, className: "" };
  return (
    <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full", config.className)}>
      {config.label}
    </span>
  );
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success("Copied!");
        setTimeout(() => setCopied(false), 2000);
      }}
      className="p-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer"
      title="Copy"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
    </button>
  );
}

function ReviewCard({
  review,
  businessName,
  businessCategory,
  onDelete,
}: {
  review: Review;
  businessName: string;
  businessCategory: string;
  onDelete: () => void;
}) {
  const generateReply = useAction(api.aiActions.generateReviewReply);
  const saveReply = useMutation(api.reviews.saveReply);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [generatingReply, setGeneratingReply] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const displayReply = review.editedReply ?? review.aiReply;

  useEffect(() => {
    if (editing && textareaRef.current) textareaRef.current.focus();
  }, [editing]);

  const handleGenerateReply = async () => {
    setGeneratingReply(true);
    try {
      const { reply } = await generateReply({
        reviewerName: review.reviewerName,
        rating: review.rating,
        reviewText: review.text,
        businessName,
        businessCategory,
      });
      await saveReply({ id: review._id, reply, isAi: true });
      setDraft(reply);
      toast.success("AI reply generated");
    } catch {
      toast.error("Failed to generate reply. Please try again.");
    } finally {
      setGeneratingReply(false);
    }
  };

  const handleSaveEdit = async () => {
    await saveReply({ id: review._id, reply: draft });
    setEditing(false);
    toast.success("Reply saved");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      <div className="p-4 space-y-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm">{review.reviewerName}</span>
              <Badge variant="outline" className="text-[10px] py-0 h-4">
                {review.source}
              </Badge>
              <SentimentBadge sentiment={review.sentiment} />
            </div>
            <div className="flex items-center gap-2">
              <StarRating rating={review.rating} />
              <span className="text-xs text-muted-foreground">
                {new Date(review.reviewDate).toLocaleDateString()}
              </span>
            </div>
          </div>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-md hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer text-muted-foreground flex-shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Review text */}
        <p className="text-sm text-foreground/80 leading-relaxed">{review.text}</p>

        {/* Reply section */}
        <div className="pt-2 border-t border-border space-y-2">
          {displayReply ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span className="text-xs font-medium text-primary">Your Reply</span>
                {review.editedReply && (
                  <Badge variant="secondary" className="text-[10px] py-0 h-4">
                    Edited
                  </Badge>
                )}
                <div className="ml-auto flex items-center gap-0.5">
                  <CopyBtn text={displayReply} />
                  <button
                    onClick={() => {
                      setDraft(displayReply);
                      setEditing(true);
                    }}
                    className="p-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </div>
              </div>
              {editing ? (
                <div className="space-y-2">
                  <Textarea
                    ref={textareaRef}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="text-sm min-h-[80px] resize-none"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-foreground/70 bg-muted/50 rounded-lg p-3 leading-relaxed">
                  {displayReply}
                </p>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={handleGenerateReply}
                disabled={generatingReply}
                className="gap-1.5 text-xs h-7"
              >
                {generatingReply ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                Regenerate
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={handleGenerateReply}
              disabled={generatingReply}
              className="gap-1.5 w-full"
            >
              {generatingReply ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating reply...</>
              ) : (
                <><Sparkles className="w-3.5 h-3.5" /> Generate AI Reply</>
              )}
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function AddReviewDialog({
  open,
  onClose,
  businessId,
}: {
  open: boolean;
  onClose: () => void;
  businessId?: Doc<"businesses">["_id"];
}) {
  const addReview = useMutation(api.reviews.addReview);
  const [form, setForm] = useState({
    reviewerName: "",
    rating: "5",
    text: "",
    source: "manual",
    reviewDate: new Date().toISOString().split("T")[0],
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.reviewerName.trim() || !form.text.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSaving(true);
    try {
      await addReview({
        reviewerName: form.reviewerName,
        rating: parseInt(form.rating),
        text: form.text,
        source: form.source,
        reviewDate: new Date(form.reviewDate).toISOString(),
        businessId,
      });
      toast.success("Review added");
      onClose();
      setForm({ reviewerName: "", rating: "5", text: "", source: "manual", reviewDate: new Date().toISOString().split("T")[0] });
    } catch {
      toast.error("Failed to add review");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Review</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Reviewer Name *</label>
            <Input
              placeholder="John Smith"
              value={form.reviewerName}
              onChange={(e) => setForm({ ...form, reviewerName: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Rating *</label>
              <Select value={form.rating} onValueChange={(v) => setForm({ ...form, rating: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <SelectItem key={n} value={String(n)}>{"⭐".repeat(n)} ({n})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Source</label>
              <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="google">Google</SelectItem>
                  <SelectItem value="yelp">Yelp</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="tripadvisor">TripAdvisor</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Date</label>
            <Input
              type="date"
              value={form.reviewDate}
              onChange={(e) => setForm({ ...form, reviewDate: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Review Text *</label>
            <Textarea
              placeholder="Great service and friendly staff..."
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              className="min-h-[100px]"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={saving} className="flex-1">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
              Add Review
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ReviewsInner() {
  const businesses = useQuery(api.businesses.getMyBusinesses);
  const business = businesses?.[0];
  const [ratingFilter, setRatingFilter] = useState<number | undefined>(undefined);
  const reviews = useQuery(api.reviews.getMyReviews, { ratingFilter });
  const deleteReview = useMutation(api.reviews.deleteReview);
  const [showAdd, setShowAdd] = useState(false);

  const positive = reviews?.filter((r) => r.sentiment === "positive").length ?? 0;
  const neutral = reviews?.filter((r) => r.sentiment === "neutral").length ?? 0;
  const negative = reviews?.filter((r) => r.sentiment === "negative").length ?? 0;
  const avgRating =
    reviews && reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold font-serif">Review Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track, analyze, and respond to customer reviews
          </p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2 flex-shrink-0">
          <Plus className="w-4 h-4" />
          Add Review
        </Button>
      </div>

      {/* Notice about live review pulling */}
      <div className="bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm text-muted-foreground">
        <strong className="text-foreground">Live review sync:</strong> Automatic Google/Yelp review import requires Google Business Profile API integration. Add reviews manually or connect your GBP in settings.
      </div>

      {/* Stats */}
      {reviews && reviews.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Reviews", value: reviews.length, icon: Star, color: "text-amber-500" },
            { label: "Avg Rating", value: avgRating ?? "—", icon: TrendingUp, color: "text-green-500" },
            { label: "Positive", value: positive, icon: TrendingUp, color: "text-green-600" },
            { label: "Negative", value: negative, icon: TrendingDown, color: "text-red-500" },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <s.icon className={cn("w-4 h-4", s.color)} />
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </div>
              <p className="text-xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Sentiment breakdown */}
      {reviews && reviews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-muted-foreground self-center">Sentiment:</span>
          <span className="flex items-center gap-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
            <TrendingUp className="w-3 h-3" /> {positive} positive
          </span>
          <span className="flex items-center gap-1 text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 px-2 py-1 rounded-full">
            <Minus className="w-3 h-3" /> {neutral} neutral
          </span>
          <span className="flex items-center gap-1 text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-1 rounded-full">
            <TrendingDown className="w-3 h-3" /> {negative} negative
          </span>
        </div>
      )}

      {/* Filter bar */}
      {reviews && reviews.length > 0 && (
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <span className="text-sm text-muted-foreground">Filter:</span>
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setRatingFilter(undefined)}
              className={cn(
                "text-xs px-3 py-1 rounded-full border transition-colors cursor-pointer",
                ratingFilter === undefined
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border hover:bg-muted",
              )}
            >
              All
            </button>
            {[5, 4, 3, 2, 1].map((r) => (
              <button
                key={r}
                onClick={() => setRatingFilter(ratingFilter === r ? undefined : r)}
                className={cn(
                  "text-xs px-3 py-1 rounded-full border transition-colors cursor-pointer",
                  ratingFilter === r
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border hover:bg-muted",
                )}
              >
                {r}★
              </button>
            ))}
            {ratingFilter !== undefined && (
              <button
                onClick={() => setRatingFilter(undefined)}
                className="text-xs px-2 py-1 rounded-full border border-border hover:bg-muted flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* Review list */}
      {reviews === undefined ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      ) : reviews.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><Star /></EmptyMedia>
            <EmptyTitle>No reviews yet</EmptyTitle>
            <EmptyDescription>
              {ratingFilter !== undefined
                ? `No ${ratingFilter}-star reviews found. Try a different filter.`
                : "Add your first review to start tracking and generating AI replies."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" onClick={() => setShowAdd(true)}>
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Add First Review
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard
              key={review._id}
              review={review}
              businessName={business?.name ?? "your business"}
              businessCategory={business?.category ?? "business"}
              onDelete={async () => {
                await deleteReview({ id: review._id });
                toast.success("Review deleted");
              }}
            />
          ))}
        </div>
      )}

      <AddReviewDialog
        open={showAdd}
        onClose={() => setShowAdd(false)}
        businessId={business?._id}
      />
    </div>
  );
}

export default function ReviewsPage() {
  return (
    <PlanGate feature="ai_content" featureName="Review Management">
      <AuthLoading>
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      </AuthLoading>
      <Authenticated>
        <ReviewsInner />
      </Authenticated>
      <Unauthenticated>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-muted-foreground">Please sign in to manage reviews.</p>
          <SignInButton />
        </div>
      </Unauthenticated>
    </PlanGate>
  );
}
