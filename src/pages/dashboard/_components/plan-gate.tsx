import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { motion } from "motion/react";
import { Lock, ArrowRight, Loader2 } from "lucide-react";
import { useEntitlements } from "@/hooks/use-entitlements.ts";

type Feature = "ai_content" | "multiple_businesses" | "unlimited_audits";

interface GateProps {
  feature: Feature;
  featureName: string;
  children: React.ReactNode;
}

const FEATURE_PLAN_LABEL: Record<Feature, string> = {
  ai_content: "Growth",
  unlimited_audits: "Growth",
  multiple_businesses: "Agency",
};

export default function PlanGate({ feature, featureName, children }: GateProps) {
  const navigate = useNavigate();
  const ents = useEntitlements();

  if (ents.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const hasAccess =
    feature === "ai_content"
      ? ents.aiContent
      : feature === "multiple_businesses"
        ? ents.multipleBusinesses
        : ents.unlimitedAudits;

  if (hasAccess) return <>{children}</>;

  const planLabel = FEATURE_PLAN_LABEL[feature];

  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center space-y-5"
      >
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7 text-primary" />
        </div>
        <div className="space-y-2">
          <Badge className="bg-primary/10 text-primary border-0">{planLabel} Plan Required</Badge>
          <h2 className="text-xl font-bold font-serif">{featureName}</h2>
          <p className="text-sm text-muted-foreground">
            Upgrade to the <span className="font-semibold text-foreground">{planLabel}</span> plan to unlock{" "}
            {featureName.toLowerCase()} and all other premium features.
          </p>
        </div>
        <Button onClick={() => navigate("/dashboard/settings")} className="w-full gap-2">
          View Plans <ArrowRight className="w-4 h-4" />
        </Button>
        <p className="text-xs text-muted-foreground">Cancel anytime. No long-term contracts.</p>
      </motion.div>
    </div>
  );
}
