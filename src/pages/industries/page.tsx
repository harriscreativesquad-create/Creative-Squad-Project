import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Authenticated, Unauthenticated } from "convex/react";
import {
  ArrowRight,
  MapPin,
  Menu,
  X,
  Shield,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { INDUSTRIES } from "./industry-data.ts";
import { cn } from "@/lib/utils.ts";

const FADE_UP = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function IndustriesHubPage() {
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
            <Link to="/industries" className="text-sm text-foreground font-medium transition-colors">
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
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground">Industries</span>
          </div>
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            animate="show"
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <Badge variant="secondary" className="mb-4">7 Industries Covered</Badge>
            <h1 className="text-4xl md:text-6xl font-bold font-serif leading-tight text-balance mb-6">
              Local SEO built for your industry
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
              LocalGrowth AI is purpose-built for location-dependent businesses. Choose your industry to see exactly how we help you dominate local search and grow.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Industry Cards Grid ── */}
      <section className="pb-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INDUSTRIES.map((industry, i) => (
              <motion.div
                key={industry.id}
                variants={FADE_UP}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
              >
                <Link
                  to={`/industries/${industry.slug}`}
                  className="group block bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer"
                >
                  {/* Image */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={industry.heroImage}
                      alt={industry.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                    <div className={cn("absolute top-3 left-3 w-10 h-10 rounded-xl flex items-center justify-center", industry.accentBg)}>
                      <industry.icon className={cn("w-5 h-5", industry.accentColor)} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="font-bold font-serif text-lg group-hover:text-primary transition-colors">
                        {industry.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">{industry.tagline}</p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {industry.features.slice(0, 3).map((f) => (
                        <span
                          key={f.title}
                          className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground"
                        >
                          {f.title}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <span className={cn("text-sm font-semibold", industry.accentColor)}>
                          {industry.stats[0].value}
                        </span>
                        <span className="text-xs">{industry.stats[0].label}</span>
                      </div>
                      <div className={cn("flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all", industry.accentColor)}>
                        Learn more <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-4 bg-foreground text-background">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <motion.div
            variants={FADE_UP}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4">
              Every local business deserves to be found
            </h2>
            <p className="text-lg opacity-70 mb-8">
              Start with a free SEO audit and see exactly what's holding your business back from the top of Google.
            </p>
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
