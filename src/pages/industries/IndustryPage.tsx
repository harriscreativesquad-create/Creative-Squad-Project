import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Authenticated, Unauthenticated } from "convex/react";
import {
  ArrowRight,
  CheckCircle,
  Star,
  MapPin,
  Menu,
  X,
  Shield,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import type { IndustryData } from "./industry-data.ts";
import { INDUSTRIES } from "./industry-data.ts";
import { cn } from "@/lib/utils.ts";

const FADE_UP = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

export default function IndustryPage({ industry }: { industry: IndustryData }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* ── Navbar ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg tracking-tight font-serif">
              LocalGrowth<span className="text-primary"> AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/industries" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Industries
            </Link>
            <a href="/#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <a href="/#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </a>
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

          <button className="md:hidden p-2 cursor-pointer" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden border-t border-border bg-background px-4 pb-4 space-y-3 pt-3"
          >
            <Link to="/industries" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Industries</Link>
            <a href="/#features" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="/#pricing" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
            <div className="pt-2 flex flex-col gap-2">
              <Authenticated>
                <Button onClick={() => { navigate("/dashboard"); setMobileMenuOpen(false); }} size="sm" className="w-full">
                  Go to Dashboard
                </Button>
              </Authenticated>
              <Unauthenticated>
                <SignInButton className="w-full" size="sm" />
              </Unauthenticated>
            </div>
          </motion.div>
        )}
      </header>

      {/* ── Hero ── */}
      <section className="pt-24 pb-0 relative overflow-hidden">
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/60 to-background/0 z-10 pointer-events-none" />
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${industry.heroImage})` }}
        />
        <div className="absolute inset-0 bg-background/70 dark:bg-background/80" />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-24 md:py-36">
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            animate="show"
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-2 mb-6 flex-wrap">
              <Link
                to="/industries"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>Industries</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <Badge className={cn("border-0 text-sm", industry.accentBg, industry.accentColor)}>
                {industry.name}
              </Badge>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold font-serif leading-tight text-balance mb-6">
              {industry.heroHeadline}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl">
              {industry.heroSubheadline}
            </p>

            <div className="flex flex-wrap gap-3">
              <Authenticated>
                <Button size="lg" onClick={() => navigate("/dashboard")} className="gap-2">
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
              </Authenticated>
              <Unauthenticated>
                <SignInButton size="lg" />
                <Button size="lg" variant="secondary" onClick={() => navigate("/#pricing")}>
                  See Pricing
                </Button>
              </Unauthenticated>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="bg-card border-y border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {industry.stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={FADE_UP}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="text-center"
              >
                <p className={cn("text-3xl font-bold font-serif", industry.accentColor)}>{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pain Points ── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <Badge variant="secondary" className="mb-4">The Problem</Badge>
            <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4">
              The local SEO challenges {industry.name.toLowerCase()} face
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Sound familiar? These are the exact obstacles holding your {industry.name.toLowerCase()} back from growing through Google.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-5">
            {industry.painPoints.map((point, i) => (
              <motion.div
                key={point.title}
                variants={FADE_UP}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="bg-card border border-border rounded-2xl p-6 space-y-2"
              >
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-destructive mt-2 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold">{point.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{point.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Solutions ── */}
      <section className={cn("py-20 px-4", industry.accentBg)}>
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <Badge variant="secondary" className="mb-4">The Solution</Badge>
            <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4">
              How LocalGrowth AI helps {industry.name.toLowerCase()}
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Purpose-built tools for your industry, powered by AI and backed by proven local SEO strategy.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {industry.solutions.map((sol, i) => (
              <motion.div
                key={sol.title}
                variants={FADE_UP}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-background border border-border rounded-2xl p-6 space-y-3"
              >
                <div className="text-3xl">{sol.icon}</div>
                <h3 className="font-bold font-serif text-lg">{sol.title}</h3>
                <p className="text-sm text-muted-foreground">{sol.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <Badge variant="secondary" className="mb-4">Features</Badge>
            <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4">
              Everything you need to win locally
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-5">
            {industry.features.map((feat, i) => (
              <motion.div
                key={feat.title}
                variants={FADE_UP}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="flex items-start gap-4 bg-card border border-border rounded-2xl p-5"
              >
                <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5", industry.accentBg)}>
                  <CheckCircle className={cn("w-5 h-5", industry.accentColor)} />
                </div>
                <div>
                  <h3 className="font-semibold">{feat.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{feat.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonial ── */}
      <section className="py-16 px-4 bg-card border-y border-border">
        <div className="max-w-3xl mx-auto">
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-center space-y-6"
          >
            <div className="flex justify-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <blockquote className="text-xl md:text-2xl font-serif leading-relaxed text-foreground">
              {'"'}{industry.testimonial.quote}{'"'}
            </blockquote>
            <div className="flex items-center justify-center gap-3">
              <div className={cn("w-12 h-12 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0", industry.darkAccentBg)}>
                {industry.testimonial.avatar}
              </div>
              <div className="text-left">
                <p className="font-semibold">{industry.testimonial.name}</p>
                <p className="text-sm text-muted-foreground">{industry.testimonial.role}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Other Industries ── */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-2xl font-bold font-serif">Explore other industries</h2>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-3">
            {INDUSTRIES.filter((i) => i.id !== industry.id).map((ind) => (
              <Link
                key={ind.id}
                to={`/industries/${ind.slug}`}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-medium hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer",
                )}
              >
                <ind.icon className="w-4 h-4 text-muted-foreground" />
                {ind.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 bg-foreground text-background">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold font-serif leading-tight text-balance mb-4">
              {industry.ctaHeadline}
            </h2>
            <p className="text-lg opacity-70 mb-8">{industry.ctaSubheadline}</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Authenticated>
                <Button size="lg" variant="secondary" onClick={() => navigate("/dashboard")} className="gap-2 bg-background text-foreground hover:bg-background/90">
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
              </Authenticated>
              <Unauthenticated>
                <SignInButton size="lg" className="bg-background text-foreground hover:bg-background/90" />
              </Unauthenticated>
            </div>
            <p className="text-sm opacity-50 mt-4">Free plan available. No credit card required.</p>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
              <MapPin className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold tracking-tight font-serif text-sm">LocalGrowth AI</span>
          </Link>
          <p className="text-sm text-muted-foreground">
            {"\u00A9"} {new Date().getFullYear()} LocalGrowth AI. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Shield className="w-3.5 h-3.5" />
            SOC 2 Compliant
          </div>
        </div>
      </footer>
    </div>
  );
}
