import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils.ts";
import {
  TrendingUp,
  Star,
  Eye,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  MapPin,
  MessageSquare,
  Clock,
  Zap,
  ChevronRight,
  BarChart3,
  Lock,
  ClipboardCheck,
} from "lucide-react";

const SEO_TASKS = [
  { id: 1, label: "Add business hours", done: true, points: 8, category: "Profile" },
  { id: 2, label: "Upload at least 5 photos", done: true, points: 10, category: "Photos" },
  { id: 3, label: "Respond to 3 pending reviews", done: false, points: 12, category: "Reviews" },
  { id: 4, label: "Add service/product descriptions", done: false, points: 15, category: "Profile" },
  { id: 5, label: "Enable messaging on Google Business", done: false, points: 7, category: "Engagement" },
  { id: 6, label: "Post a Google Business update", done: false, points: 9, category: "Posts" },
];

const RECENT_REVIEWS = [
  {
    id: 1,
    author: "James K.",
    rating: 5,
    text: "Absolutely fantastic service! Will definitely come back. Highly recommend to anyone looking for quality.",
    date: "2 days ago",
    replied: false,
  },
  {
    id: 2,
    author: "Maria T.",
    rating: 4,
    text: "Great experience overall. Staff was friendly and professional. Minor wait time but worth it.",
    date: "5 days ago",
    replied: true,
  },
  {
    id: 3,
    author: "David R.",
    rating: 3,
    text: "Decent service but room for improvement. Parking was difficult to find.",
    date: "1 week ago",
    replied: false,
  },
];

const QUICK_ACTIONS = [
  { icon: ClipboardCheck, label: "Run SEO Audit", color: "text-primary bg-primary/10", path: "/dashboard/audit", proOnly: false },
  { icon: MessageSquare, label: "Respond to Reviews", color: "text-amber-500 bg-amber-50 dark:bg-amber-950", path: "/dashboard/reviews", proOnly: true },
  { icon: Zap, label: "Generate AI Content", color: "text-purple-500 bg-purple-50 dark:bg-purple-950", path: "/dashboard/ai-content", proOnly: true },
  { icon: BarChart3, label: "View Competitors", color: "text-red-500 bg-red-50 dark:bg-red-950", path: "/dashboard/competitors", proOnly: true },
];

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  trend,
  color,
  delay,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ElementType;
  trend?: string;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
      className="bg-card border border-border rounded-2xl p-5 space-y-3"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground font-medium">{label}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </div>
      {trend && (
        <div className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3 text-primary" />
          <span className="text-xs text-primary font-medium">{trend}</span>
        </div>
      )}
    </motion.div>
  );
}

export default function DashboardPage() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const businesses = useQuery(api.businesses.getMyBusinesses);
  const navigate = useNavigate();

  const isLoading = currentUser === undefined || businesses === undefined;
  const business = businesses?.[0];
  const completedTasks = SEO_TASKS.filter((t) => t.done).length;
  const isPro = currentUser?.plan === "pro" || currentUser?.plan === "agency";
  const seoScore = 84;
  const pendingReviews = RECENT_REVIEWS.filter((r) => !r.replied).length;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl font-bold font-serif">
            Welcome back{currentUser?.name ? `, ${currentUser.name.split(" ")[0]}` : ""}!
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {business
              ? `${business.name} · ${business.city}, ${business.state}`
              : "Here's your local SEO overview."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1 text-primary bg-primary/10">
            <Clock className="w-3 h-3" />
            Last updated: just now
          </Badge>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="SEO Score"
          value={`${seoScore}/100`}
          sub="Above average"
          icon={TrendingUp}
          trend="+5 this month"
          color="text-primary bg-primary/10"
          delay={0}
        />
        <StatCard
          label="Profile Views"
          value="1,243"
          sub="Last 30 days"
          icon={Eye}
          trend="+18% vs last month"
          color="text-blue-500 bg-blue-50 dark:bg-blue-950"
          delay={0.08}
        />
        <StatCard
          label="Avg. Rating"
          value="4.6★"
          sub="Based on 87 reviews"
          icon={Star}
          trend="+0.2 this month"
          color="text-amber-500 bg-amber-50 dark:bg-amber-950"
          delay={0.16}
        />
        <StatCard
          label="Profile Complete"
          value="72%"
          sub={`${completedTasks}/${SEO_TASKS.length} tasks done`}
          icon={CheckCircle}
          trend="3 tasks remaining"
          color="text-green-500 bg-green-50 dark:bg-green-950"
          delay={0.24}
        />
      </div>

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* SEO Checklist */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="lg:col-span-2 bg-card border border-border rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div>
              <h2 className="font-semibold">SEO Improvement Checklist</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Complete these tasks to boost your score
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-primary">{seoScore}</span>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
          </div>
          {/* Score bar */}
          <div className="px-5 pt-4 pb-2">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${seoScore}%` }}
                transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                className="h-full bg-primary rounded-full"
              />
            </div>
          </div>
          <div className="px-5 pb-5 space-y-2">
            {SEO_TASKS.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.05 }}
                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-muted/50 transition-colors group"
              >
                <div
                  className={cn(
                    "w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors",
                    task.done
                      ? "bg-primary text-primary-foreground"
                      : "border-2 border-border group-hover:border-primary/50",
                  )}
                >
                  {task.done && <CheckCircle className="w-3 h-3" />}
                </div>
                <span
                  className={`flex-1 text-sm ${task.done ? "line-through text-muted-foreground" : "text-foreground"}`}
                >
                  {task.label}
                </span>
                <Badge
                  variant="secondary"
                  className={`text-[10px] px-2 ${task.done ? "opacity-40" : ""}`}
                >
                  {task.category}
                </Badge>
                <span className="text-xs font-medium text-primary">+{task.points}pts</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Quick actions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className="bg-card border border-border rounded-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-border">
              <h2 className="font-semibold">Quick Actions</h2>
            </div>
            <div className="p-3 space-y-1">
              {QUICK_ACTIONS.map((action) => {
                const locked = action.proOnly && !isPro;
                return (
                  <button
                    key={action.label}
                    onClick={() => navigate(locked ? "/dashboard/settings" : action.path)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted transition-colors text-left cursor-pointer group"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${action.color}`}>
                      <action.icon className="w-4 h-4" />
                    </div>
                    <span className={cn("text-sm font-medium flex-1", locked && "text-muted-foreground")}>{action.label}</span>
                    {locked ? (
                      <Lock className="w-3.5 h-3.5 text-muted-foreground/60" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Recent reviews */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42, duration: 0.4 }}
            className="bg-card border border-border rounded-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h2 className="font-semibold">Recent Reviews</h2>
              {pendingReviews > 0 && (
                <Badge className="bg-amber-500 text-white text-[10px]">
                  {pendingReviews} pending
                </Badge>
              )}
            </div>
            <div className="divide-y divide-border">
              {RECENT_REVIEWS.map((review) => (
                <div key={review.id} className="px-5 py-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{review.author}</span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    {!review.replied && (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{review.text}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground/60">{review.date}</span>
                    {!review.replied && (
                      <button
                        onClick={() => navigate("/dashboard/reviews")}
                        className="text-[11px] text-primary font-medium hover:underline cursor-pointer"
                      >
                        Reply
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-border">
              <button
                onClick={() => navigate("/dashboard/reviews")}
                className="flex items-center gap-1 text-xs text-primary font-medium hover:underline cursor-pointer"
              >
                View all reviews <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Local presence insight */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="bg-sidebar text-sidebar-foreground rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
            <MapPin className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-sidebar-foreground">
              You rank #3 for {'"'}
              {business?.category?.split(" ")[0].toLowerCase() ?? "local business"}
              {'" in '}
              {business?.city ?? "your city"}
            </h3>
            <p className="text-sm text-sidebar-foreground/60 mt-0.5">
              Complete 3 more checklist items to reach the #1 spot.
            </p>
          </div>
        </div>
        <Button
          size="sm"
          className="flex-shrink-0"
          onClick={() => navigate("/dashboard/keywords")}
        >
          View Keywords <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </motion.div>
    </div>
  );
}


