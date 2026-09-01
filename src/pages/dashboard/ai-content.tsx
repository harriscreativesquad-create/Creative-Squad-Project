import { useState, useRef, useEffect } from "react";
import { useAction, useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { toast } from "sonner";
import { cn } from "@/lib/utils.ts";
import PlanGate from "./_components/plan-gate.tsx";
import type { Doc } from "@/convex/_generated/dataModel.d.ts";
import {
  Building2,
  MapPin,
  Star,
  FileText,
  Zap,
  Share2,
  RefreshCw,
  Copy,
  Check,
  Edit3,
  Loader2,
  Sparkles,
  ChevronRight,
  BarChart3,
  AlertTriangle,
} from "lucide-react";

type ContentType =
  | "gbp_post"
  | "review_response"
  | "landing_page_idea"
  | "faq"
  | "social_media"
  | "blog_idea"
  | "seo_title"
  | "meta_description"
  | "content_brief";

type ContentItem = {
  _id: string;
  title: string;
  content: string;
  editedContent?: string;
};

const TABS: {
  id: ContentType;
  label: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  description: string;
  count: number;
}[] = [
  {
    id: "gbp_post",
    label: "GBP Posts",
    icon: Building2,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950",
    description: "Google Business Profile posts to keep your listing active and engaging",
    count: 4,
  },
  {
    id: "review_response",
    label: "Review Responses",
    icon: Star,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950",
    description: "Ready-to-use templates for responding to customer reviews",
    count: 4,
  },
  {
    id: "landing_page_idea",
    label: "Landing Pages",
    icon: FileText,
    color: "text-green-600 dark:text-green-400",
    bg: "bg-green-50 dark:bg-green-950",
    description: "Local landing page concepts to capture more search traffic",
    count: 4,
  },
  {
    id: "faq",
    label: "FAQs",
    icon: BarChart3,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-950",
    description: "Frequently asked questions to boost your SEO and answer customer queries",
    count: 6,
  },
  {
    id: "social_media",
    label: "Social Media",
    icon: Share2,
    color: "text-pink-600 dark:text-pink-400",
    bg: "bg-pink-50 dark:bg-pink-950",
    description: "Social media post ideas tailored to your local audience",
    count: 5,
  },
  {
    id: "blog_idea",
    label: "Blog Ideas",
    icon: FileText,
    color: "text-indigo-600 dark:text-indigo-400",
    bg: "bg-indigo-50 dark:bg-indigo-950",
    description: "SEO blog article ideas to drive local organic traffic",
    count: 5,
  },
  {
    id: "seo_title",
    label: "SEO Titles",
    icon: Zap,
    color: "text-cyan-600 dark:text-cyan-400",
    bg: "bg-cyan-50 dark:bg-cyan-950",
    description: "Optimized page title tags for key website pages",
    count: 6,
  },
  {
    id: "meta_description",
    label: "Meta Descriptions",
    icon: ChevronRight,
    color: "text-teal-600 dark:text-teal-400",
    bg: "bg-teal-50 dark:bg-teal-950",
    description: "Compelling meta descriptions to improve click-through rates",
    count: 5,
  },
  {
    id: "content_brief",
    label: "Content Briefs",
    icon: BarChart3,
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-50 dark:bg-orange-950",
    description: "Detailed content briefs for high-priority local SEO pages",
    count: 3,
  },
];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
      title="Copy"
    >
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.div key="check" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
            <Check className="w-4 h-4 text-green-500" />
          </motion.div>
        ) : (
          <motion.div key="copy" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
            <Copy className="w-4 h-4" />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}

function ContentCard({
  item,
  index,
  onSaveEdit,
}: {
  item: ContentItem;
  index: number;
  onSaveEdit: (id: string, text: string) => Promise<void>;
}) {
  const displayContent = item.editedContent ?? item.content;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(displayContent);
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [editing]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveEdit(item._id, draft);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(displayContent);
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="bg-card border border-border rounded-xl overflow-hidden group"
    >
      {/* Card header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center flex-shrink-0">
            {index + 1}
          </span>
          <p className="text-sm font-semibold truncate">{item.title}</p>
          {item.editedContent !== undefined && (
            <Badge variant="secondary" className="text-[10px] py-0 h-4 flex-shrink-0">
              Edited
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <CopyButton text={displayContent} />
          <button
            onClick={() => {
              setDraft(displayContent);
              setEditing(true);
            }}
            className="p-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
            title="Edit"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          {editing ? (
            <motion.div
              key="edit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <Textarea
                ref={textareaRef}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = e.target.scrollHeight + "px";
                }}
                className="text-sm min-h-[120px] resize-none font-mono"
              />
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={saving}
                  className="gap-1.5"
                >
                  {saving && <Loader2 className="w-3 h-3 animate-spin" />}
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={handleCancel}>
                  Cancel
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
                {displayContent}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function TabContent({
  tab,
  business,
  auditSummary,
  topRecommendations,
}: {
  tab: (typeof TABS)[0];
  business: Doc<"businesses"> | null;
  auditSummary?: string;
  topRecommendations?: string[];
}) {
  const items = useQuery(api.generatedContent.getContentByType, {
    contentType: tab.id,
  });
  const generateContent = useAction(api.contentAction.generateContentForType);
  const updateEdit = useMutation(api.generatedContent.updateEditedContent);
  const [loading, setLoading] = useState(false);

  const Icon = tab.icon;

  const hasItems = items && items.length > 0;
  const canGenerate = !!business;

  const handleGenerate = async () => {
    if (!business) return;
    setLoading(true);
    try {
      await generateContent({
        contentType: tab.id,
        businessName: business.name,
        category: business.category,
        city: business.city,
        website: business.website,
        auditSummary,
        topRecommendations,
      });
      toast.success(`${tab.label} generated successfully`);
    } catch {
      toast.error("Failed to generate content. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async (id: string, editedContent: string) => {
    await updateEdit({
      id: id as Doc<"generatedContent">["_id"],
      editedContent,
    });
    toast.success("Edit saved");
  };

  return (
    <div className="space-y-4">
      {/* Tab header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", tab.bg)}>
            <Icon className={cn("w-4.5 h-4.5", tab.color)} />
          </div>
          <div>
            <h2 className="font-bold text-base font-serif">{tab.label}</h2>
            <p className="text-sm text-muted-foreground">{tab.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {hasItems && (
            <span className="text-xs text-muted-foreground">{items.length} items</span>
          )}
          <Button
            onClick={handleGenerate}
            disabled={loading || !canGenerate}
            size="sm"
            variant={hasItems ? "secondary" : "default"}
            className="gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Generating...
              </>
            ) : hasItems ? (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Generate
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Items or empty state */}
      {!canGenerate && (
        <div className="border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-300">
            Complete your <strong>business profile</strong> in onboarding to generate content.
          </p>
        </div>
      )}

      <AnimatePresence mode="wait">
        {loading && !hasItems ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-3"
          >
            {Array.from({ length: tab.count }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-4 space-y-3 animate-pulse">
                <div className="h-4 bg-muted rounded w-1/3" />
                <div className="space-y-1.5">
                  <div className="h-3 bg-muted rounded" />
                  <div className="h-3 bg-muted rounded w-5/6" />
                  <div className="h-3 bg-muted rounded w-4/6" />
                </div>
              </div>
            ))}
          </motion.div>
        ) : hasItems ? (
          <motion.div
            key="items"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-3"
          >
            {items.map((item, i) => (
              <ContentCard
                key={item._id}
                item={item as ContentItem}
                index={i}
                onSaveEdit={handleSaveEdit}
              />
            ))}
          </motion.div>
        ) : canGenerate ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="border-2 border-dashed border-border rounded-xl p-10 text-center space-y-4"
          >
            <div className={cn("w-14 h-14 rounded-2xl mx-auto flex items-center justify-center", tab.bg)}>
              <Icon className={cn("w-7 h-7", tab.color)} />
            </div>
            <div className="space-y-1">
              <p className="font-semibold">No {tab.label.toLowerCase()} yet</p>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                Click Generate to create AI-powered {tab.label.toLowerCase()} tailored to{" "}
                {business?.name ?? "your business"}.
              </p>
            </div>
            <Button onClick={handleGenerate} disabled={loading} className="gap-2">
              <Sparkles className="w-4 h-4" />
              Generate {tab.label}
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function AiContentInner() {
  const [activeTab, setActiveTab] = useState<ContentType>("gbp_post");
  const businesses = useQuery(api.businesses.getMyBusinesses);
  const audits = useQuery(api.audits.getMyAudits);
  const allContent = useQuery(api.generatedContent.getAllContentForUser);
  const generateContent = useAction(api.contentAction.generateContentForType);

  const [generatingAll, setGeneratingAll] = useState(false);

  const business = businesses?.[0] ?? null;
  const latestAudit = audits?.[0] ?? null;

  const auditSummary = latestAudit?.websiteSummary;
  const topRecommendations = latestAudit?.recommendations
    .filter((r) => r.impact === "high")
    .slice(0, 3)
    .map((r) => r.title);

  const totalItems = allContent?.length ?? 0;

  const handleGenerateAll = async () => {
    if (!business) return;
    setGeneratingAll(true);
    try {
      await Promise.all(
        TABS.map((tab) =>
          generateContent({
            contentType: tab.id,
            businessName: business.name,
            category: business.category,
            city: business.city,
            website: business.website,
            auditSummary,
            topRecommendations,
          }),
        ),
      );
      toast.success("All content generated successfully!");
    } catch {
      toast.error("Some content failed to generate. Try individual tabs.");
    } finally {
      setGeneratingAll(false);
    }
  };

  const activeTabMeta = TABS.find((t) => t.id === activeTab)!;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-serif">AI Content Center</h1>
            <Badge className="bg-primary/10 text-primary border-0 text-xs">Pro</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            AI-generated content tailored to{" "}
            {business ? (
              <span className="font-medium text-foreground">{business.name}</span>
            ) : (
              "your business"
            )}
            {business && (
              <>
                {" "}
                in{" "}
                <span className="font-medium text-foreground">{business.city}</span>
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {totalItems > 0 && (
            <span className="text-xs text-muted-foreground hidden sm:block">
              {totalItems} pieces generated
            </span>
          )}
          {business && (
            <Button
              onClick={handleGenerateAll}
              disabled={generatingAll}
              className="gap-2 flex-shrink-0"
            >
              {generatingAll ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating all...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate All
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Context banner if audit exists */}
      {latestAudit && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 flex items-center gap-3"
        >
          <Zap className="w-4 h-4 text-primary flex-shrink-0" />
          <p className="text-sm text-foreground/80">
            <span className="font-semibold text-primary">Audit-powered: </span>
            Content is personalized using your latest SEO audit (score:{" "}
            <span className="font-medium">{latestAudit.overallScore}/100</span>).
          </p>
          <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 ml-auto" />
        </motion.div>
      )}

      {/* Business context */}
      {business && (
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-full text-xs text-muted-foreground">
            <Building2 className="w-3.5 h-3.5" />
            {business.category}
          </div>
          <div className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-full text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" />
            {business.city}
          </div>
          {business.website && (
            <div className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-full text-xs text-muted-foreground">
              <FileText className="w-3.5 h-3.5" />
              {business.website}
            </div>
          )}
        </div>
      )}

      {/* Tab navigation */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap flex-shrink-0",
                isActive
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className={cn("w-4 h-4", isActive ? tab.color : "")} />
              <span className="hidden sm:block">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <TabContent
            tab={activeTabMeta}
            business={business}
            auditSummary={auditSummary}
            topRecommendations={topRecommendations}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function AiContentPage() {
  return (
    <PlanGate feature="ai_content" featureName="AI Content Center">
      <AiContentInner />
    </PlanGate>
  );
}
