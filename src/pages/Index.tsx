import { motion } from "motion/react";
import {
  MapPin,
  TrendingUp,
  Star,
  Shield,
  Zap,
  BarChart3,
  CheckCircle,
  ArrowRight,
  ChevronRight,
  Menu,
  X,
  Search,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Authenticated, Unauthenticated } from "convex/react";
import { useNavigate, Link } from "react-router-dom";

const NAV_LINKS = [
  { label: "Industries", href: "/industries", isRoute: true },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Testimonials", href: "#testimonials" },
];

const FEATURES = [
  {
    icon: MapPin,
    title: "Google Business Optimizer",
    description:
      "AI-powered recommendations to complete and optimize your Google Business Profile for maximum local visibility.",
    color: "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400",
  },
  {
    icon: TrendingUp,
    title: "Local SEO Scoring",
    description:
      "Get a real-time score with actionable insights on how you rank against local competitors in your area.",
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  },
  {
    icon: Star,
    title: "Review Management",
    description:
      "Monitor, respond to, and grow your online reviews across Google, Yelp, and other platforms from one place.",
    color: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
  },
  {
    icon: Search,
    title: "Keyword Tracking",
    description:
      "Track how your business ranks for local search keywords and discover new opportunities to attract customers.",
    color:
      "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
  },
  {
    icon: BarChart3,
    title: "Competitor Analysis",
    description:
      "See exactly what your top local competitors are doing and get a gap analysis to help you outrank them.",
    color: "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400",
  },
  {
    icon: Zap,
    title: "AI Content Generator",
    description:
      "Auto-generate SEO-optimized posts, responses, and business descriptions tailored to your local market.",
    color: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    role: "Owner, Chen's Bakery",
    avatar: "SC",
    quote:
      "LocalGrowth AI doubled our foot traffic in 3 months. The Google Business recommendations were spot-on — our profile was missing so much.",
    stars: 5,
  },
  {
    name: "Marcus Johnson",
    role: "Founder, Prime Auto Detail",
    avatar: "MJ",
    quote:
      "I was invisible on Google Maps. Now we're the #1 result in our city for auto detailing. The ROI has been incredible.",
    stars: 5,
  },
  {
    name: "Elena Ruiz",
    role: "Director, Ruiz Dental",
    avatar: "ER",
    quote:
      "Managing reviews used to take hours. Now it takes minutes. Our average rating went from 3.8 to 4.7 stars in just 6 weeks.",
    stars: 5,
  },
];

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Get started with the basics",
    features: [
      "1 business location",
      "Basic SEO score",
      "Google Business audit",
      "5 keyword tracks",
      "Email support",
    ],
    cta: "Get Started Free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "per month",
    description: "For growing businesses",
    features: [
      "3 business locations",
      "Advanced SEO scoring",
      "Competitor analysis",
      "50 keyword tracks",
      "Review management",
      "AI content generator",
      "Priority support",
    ],
    cta: "Start Pro Trial",
    highlighted: true,
    badge: "Most Popular",
  },
  {
    name: "Agency",
    price: "$149",
    period: "per month",
    description: "For agencies and franchises",
    features: [
      "Unlimited locations",
      "White-label reports",
      "Bulk management",
      "Unlimited keywords",
      "API access",
      "Dedicated account manager",
      "Custom integrations",
    ],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const STATS = [
  { value: "12,000+", label: "Businesses Optimized" },
  { value: "3.2x", label: "Average Visibility Boost" },
  { value: "4.8★", label: "Average Rating Increase" },
  { value: "94%", label: "Customer Satisfaction" },
];

export default function Index() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg tracking-tight font-serif">
              LocalGrowth<span className="text-primary"> AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Authenticated>
              <Button onClick={() => navigate("/dashboard")} size="sm">
                Go to Dashboard <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Authenticated>
            <Unauthenticated>
              <SignInButton variant="ghost" size="sm" />
              <SignInButton size="sm" />
            </Unauthenticated>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden border-t border-border bg-background px-4 pb-4 space-y-3"
          >
            {NAV_LINKS.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.label}
                  to={link.href}
                  className="block py-2 text-muted-foreground hover:text-foreground"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="block py-2 text-muted-foreground hover:text-foreground"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              )
            )}
            <div className="pt-2 flex flex-col gap-2">
              <Authenticated>
                <Button onClick={() => navigate("/dashboard")}>
                  Go to Dashboard
                </Button>
              </Authenticated>
              <Unauthenticated>
                <SignInButton className="w-full" />
              </Unauthenticated>
            </div>
          </motion.div>
        )}
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute top-40 right-0 w-[400px] h-[400px] bg-primary/8 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="space-y-8"
            >
              <Badge
                variant="secondary"
                className="gap-2 text-primary border-primary/20 bg-primary/10 px-3 py-1"
              >
                <Zap className="w-3 h-3" />
                AI-Powered Local SEO Platform
              </Badge>

              <h1 className="text-5xl sm:text-6xl font-bold leading-tight tracking-tight text-balance font-serif">
                Get Found by{" "}
                <span className="text-primary">Local Customers</span> Who
                Matter
              </h1>

              <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
                LocalGrowth AI analyzes your Google Business Profile, scores
                your local SEO, and gives you a clear roadmap to rank higher and
                attract more customers.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Authenticated>
                  <Button
                    size="lg"
                    className="gap-2 text-base px-8"
                    onClick={() => navigate("/dashboard")}
                  >
                    Go to Dashboard <ArrowRight className="w-5 h-5" />
                  </Button>
                </Authenticated>
                <Unauthenticated>
                  <SignInButton size="lg" className="gap-2 text-base px-8" />
                </Unauthenticated>
                <Button variant="ghost" size="lg" className="gap-2 text-base">
                  See how it works <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <div className="flex -space-x-2">
                  {["SC", "MJ", "ER", "AP"].map((init) => (
                    <div
                      key={init}
                      className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold border-2 border-background"
                    >
                      {init}
                    </div>
                  ))}
                </div>
                <div className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    12,000+ businesses
                  </span>{" "}
                  trust LocalGrowth AI
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
              className="relative hidden lg:block"
            >
              {/* Dashboard mockup */}
              <div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
                <div className="bg-sidebar px-4 py-3 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <div className="flex-1 mx-4 bg-sidebar-accent rounded px-3 py-1 text-xs text-sidebar-foreground/50">
                    app.localgrowth.ai/dashboard
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Local SEO Score
                      </p>
                      <p className="text-3xl font-bold text-primary">84/100</p>
                    </div>
                    <div className="w-16 h-16 rounded-full border-4 border-primary/20 flex items-center justify-center bg-primary/5">
                      <TrendingUp className="w-7 h-7 text-primary" />
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full w-[84%] bg-primary rounded-full" />
                  </div>
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    {[
                      { label: "Profile", val: "92%" },
                      { label: "Reviews", val: "4.7★" },
                      { label: "Keywords", val: "#3" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-muted rounded-xl p-3 text-center"
                      >
                        <p className="text-lg font-bold text-primary">
                          {stat.val}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2 pt-1">
                    {[
                      { task: "Add business hours", done: true },
                      { task: "Upload 5 more photos", done: true },
                      { task: "Respond to 3 reviews", done: false },
                      { task: "Add service descriptions", done: false },
                    ].map((item) => (
                      <div
                        key={item.task}
                        className="flex items-center gap-3 text-sm"
                      >
                        <CheckCircle
                          className={`w-4 h-4 flex-shrink-0 ${item.done ? "text-primary" : "text-muted-foreground/30"}`}
                        />
                        <span
                          className={
                            item.done
                              ? "text-foreground line-through text-muted-foreground"
                              : "text-foreground"
                          }
                        >
                          {item.task}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -left-8 bg-card border border-border rounded-xl px-4 py-3 shadow-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    This month
                  </p>
                  <p className="text-sm font-bold">+143 new views</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-sidebar text-sidebar-foreground">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="text-center"
              >
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-sidebar-foreground/60 mt-1">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16 space-y-4"
          >
            <Badge variant="secondary" className="text-primary bg-primary/10">
              Everything you need
            </Badge>
            <h2 className="text-4xl font-bold tracking-tight font-serif">
              Dominate Local Search Results
            </h2>
            <p className="text-lg text-muted-foreground">
              All the tools small businesses need to win on Google Maps and
              local search — in one simple platform.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="bg-card border border-border rounded-2xl p-6 hover:shadow-md transition-shadow space-y-4"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${feature.color}`}>
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section
        id="testimonials"
        className="py-24 px-4 bg-muted/30"
      >
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16 space-y-4"
          >
            <Badge variant="secondary" className="text-primary bg-primary/10">
              Real results
            </Badge>
            <h2 className="text-4xl font-bold tracking-tight font-serif">
              Loved by Local Business Owners
            </h2>
            <p className="text-lg text-muted-foreground">
              See what happens when small businesses take control of their local
              online presence.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="bg-card border border-border rounded-2xl p-6 space-y-4"
              >
                <div className="flex gap-1">
                  {Array.from({ length: t.stars }).map((_, s) => (
                    <Star
                      key={s}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-foreground">
                  {'"'}{t.quote}{'"'}
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16 space-y-4"
          >
            <Badge variant="secondary" className="text-primary bg-primary/10">
              Simple pricing
            </Badge>
            <h2 className="text-4xl font-bold tracking-tight font-serif">
              Start Free, Scale as You Grow
            </h2>
            <p className="text-lg text-muted-foreground">
              No contracts, cancel anytime. Every plan includes our core SEO
              tools.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 items-start">
            {PLANS.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className={`rounded-2xl p-8 border relative space-y-6 ${
                  plan.highlighted
                    ? "bg-sidebar text-sidebar-foreground border-primary shadow-xl scale-105"
                    : "bg-card border-border"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-4">
                      {plan.badge}
                    </Badge>
                  </div>
                )}
                <div>
                  <h3
                    className={`text-lg font-bold ${plan.highlighted ? "text-sidebar-foreground" : ""}`}
                  >
                    {plan.name}
                  </h3>
                  <p
                    className={`text-sm mt-1 ${plan.highlighted ? "text-sidebar-foreground/60" : "text-muted-foreground"}`}
                  >
                    {plan.description}
                  </p>
                </div>
                <div>
                  <span className="text-4xl font-bold font-serif">
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm ml-1 ${plan.highlighted ? "text-sidebar-foreground/60" : "text-muted-foreground"}`}
                  >
                    /{plan.period}
                  </span>
                </div>
                <ul className="space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm">
                      <CheckCircle
                        className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? "text-primary" : "text-primary"}`}
                      />
                      <span
                        className={
                          plan.highlighted ? "text-sidebar-foreground" : ""
                        }
                      >
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>
                <Unauthenticated>
                  <SignInButton
                    className={`w-full ${plan.highlighted ? "" : ""}`}
                    variant={plan.highlighted ? "default" : "secondary"}
                  />
                </Unauthenticated>
                <Authenticated>
                  <Button
                    className="w-full"
                    variant={plan.highlighted ? "default" : "secondary"}
                    onClick={() => navigate("/dashboard")}
                  >
                    {plan.cta}
                  </Button>
                </Authenticated>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-sidebar text-sidebar-foreground">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center space-y-8"
        >
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight font-serif">
            Ready to Grow Your{" "}
            <span className="text-primary">Local Presence?</span>
          </h2>
          <p className="text-lg text-sidebar-foreground/70">
            Join thousands of small businesses that trust LocalGrowth AI to get
            found, get reviews, and get more customers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Unauthenticated>
              <SignInButton size="lg" className="gap-2 text-base px-10" />
            </Unauthenticated>
            <Authenticated>
              <Button
                size="lg"
                className="gap-2 text-base px-10"
                onClick={() => navigate("/dashboard")}
              >
                Go to Dashboard <ArrowRight className="w-5 h-5" />
              </Button>
            </Authenticated>
          </div>
          <p className="text-sm text-sidebar-foreground/40">
            Free plan available. No credit card required.
          </p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-bold tracking-tight font-serif">
                  LocalGrowth AI
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered local SEO and Google Business optimization for small
                businesses.
              </p>
            </div>
            {[
              {
                heading: "Product",
                links: [{ label: "Features", href: "#features" }, { label: "Pricing", href: "#pricing" }, { label: "Changelog", href: "#" }, { label: "Roadmap", href: "#" }],
              },
              {
                heading: "Industries",
                links: [
                  { label: "Real Estate", href: "/industries/real-estate" },
                  { label: "Property Brokers", href: "/industries/property-brokers" },
                  { label: "Travel Agencies", href: "/industries/travel-agencies" },
                  { label: "Hotels", href: "/industries/hotels" },
                  { label: "Restaurants", href: "/industries/restaurants" },
                  { label: "Salons", href: "/industries/salons" },
                ],
              },
              {
                heading: "Company",
                links: [{ label: "About", href: "#" }, { label: "Blog", href: "#" }, { label: "Careers", href: "#" }, { label: "Press", href: "#" }],
              },
              {
                heading: "Support",
                links: [{ label: "Help Center", href: "#" }, { label: "Contact", href: "#" }, { label: "Privacy", href: "#" }, { label: "Terms", href: "#" }],
              },
            ].map((col) => (
              <div key={col.heading} className="space-y-4">
                <p className="font-semibold text-sm">{col.heading}</p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith("/") ? (
                        <Link
                          to={link.href}
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {"\u00A9"} {new Date().getFullYear()} LocalGrowth AI. All rights reserved.
            </p>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                SOC 2 Compliant · GDPR Ready
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
