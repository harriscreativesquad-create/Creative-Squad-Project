import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { toast } from "sonner";
import {
  MapPin,
  Building2,
  Globe,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils.ts";

const BUSINESS_CATEGORIES = [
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

type FormData = {
  businessName: string;
  category: string;
  city: string;
  state: string;
  country: string;
  website: string;
  phone: string;
};

const STEPS = [
  { id: 1, label: "Business Info", icon: Building2 },
  { id: 2, label: "Category", icon: Globe },
  { id: 3, label: "Location", icon: MapPin },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const createBusiness = useMutation(api.businesses.createBusiness);
  const completeOnboarding = useMutation(api.users.completeOnboarding);

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<FormData>({
    businessName: "",
    category: "",
    city: "",
    state: "",
    country: "United States",
    website: "",
    phone: "",
  });

  const update = (field: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const canProceed = () => {
    if (step === 1) return form.businessName.trim().length > 0;
    if (step === 2) return form.category.length > 0;
    if (step === 3) return form.city.trim().length > 0 && form.state.trim().length > 0;
    return false;
  };

  const handleNext = () => {
    if (step < 3) setStep((s) => s + 1);
    else void handleSubmit();
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await createBusiness({
        name: form.businessName,
        category: form.category,
        city: form.city,
        state: form.state,
        country: form.country || undefined,
        website: form.website || undefined,
        phone: form.phone || undefined,
      });
      await completeOnboarding();
      navigate("/dashboard");
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
          <MapPin className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="font-bold text-lg tracking-tight font-serif">
          LocalGrowth<span className="text-primary"> AI</span>
        </span>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-3 mb-10">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-3">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
                  step > s.id
                    ? "bg-primary text-primary-foreground"
                    : step === s.id
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {step > s.id ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <s.icon className="w-4 h-4" />
                )}
              </div>
              <span
                className={cn(
                  "text-xs hidden sm:block",
                  step === s.id ? "text-foreground font-medium" : "text-muted-foreground",
                )}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "w-12 h-0.5 mb-4 transition-colors duration-300",
                  step > s.id ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Card */}
      <div className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="p-8 space-y-6"
          >
            {step === 1 && (
              <>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold font-serif">
                    Tell us about your business
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    We'll use this to set up your local SEO profile.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name *</Label>
                    <Input
                      id="businessName"
                      placeholder="e.g. Chen's Bakery"
                      value={form.businessName}
                      onChange={(e) => update("businessName", e.target.value)}
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website (optional)</Label>
                    <Input
                      id="website"
                      placeholder="https://yourbusiness.com"
                      value={form.website}
                      onChange={(e) => update("website", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number (optional)</Label>
                    <Input
                      id="phone"
                      placeholder="(555) 123-4567"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold font-serif">
                    What type of business is it?
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Select the category that best describes your business.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => update("category", cat)}
                      className={cn(
                        "text-left px-4 py-3 rounded-xl border text-sm transition-all duration-150 cursor-pointer",
                        form.category === cat
                          ? "border-primary bg-primary/10 text-primary font-medium"
                          : "border-border bg-background hover:border-primary/40 hover:bg-muted",
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold font-serif">
                    Where is your business located?
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Local SEO is all about location — this helps us target the
                    right area for you.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      placeholder="e.g. Austin"
                      value={form.city}
                      onChange={(e) => update("city", e.target.value)}
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State / Province *</Label>
                    <Input
                      id="state"
                      placeholder="e.g. Texas"
                      value={form.state}
                      onChange={(e) => update("state", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      placeholder="United States"
                      value={form.country}
                      onChange={(e) => update("country", e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer */}
        <div className="px-8 pb-8 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 1}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Step {step} of {STEPS.length}
            </span>
            <Button
              onClick={handleNext}
              disabled={!canProceed() || isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : step === 3 ? (
                <>
                  Finish Setup <CheckCircle className="w-4 h-4" />
                </>
              ) : (
                <>
                  Continue <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        You can always update these details later in your settings.
      </p>
    </div>
  );
}
