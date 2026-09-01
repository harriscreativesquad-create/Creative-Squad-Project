import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { cn } from "@/lib/utils.ts";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { useAuth } from "@/hooks/use-auth.ts";
import type { Doc } from "@/convex/_generated/dataModel.d.ts";
import {
  MapPin,
  LayoutDashboard,
  Star,
  Search,
  BarChart3,
  Zap,
  Settings,
  Menu,
  Bell,
  Building2,
  ChevronRight,
  ClipboardCheck,
} from "lucide-react";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Overview", path: "/dashboard" },
  { icon: ClipboardCheck, label: "SEO Audit", path: "/dashboard/audit" },
  { icon: Star, label: "Reviews", path: "/dashboard/reviews" },
  { icon: Search, label: "Keywords", path: "/dashboard/keywords" },
  { icon: BarChart3, label: "Competitors", path: "/dashboard/competitors" },
  { icon: Zap, label: "AI Content", path: "/dashboard/ai-content" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

const BOTTOM_NAV = [
  { icon: LayoutDashboard, label: "Overview", path: "/dashboard" },
  { icon: ClipboardCheck, label: "Audit", path: "/dashboard/audit" },
  { icon: Star, label: "Reviews", path: "/dashboard/reviews" },
  { icon: Zap, label: "AI", path: "/dashboard/ai-content" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

type SidebarProps = {
  businessName: string;
  plan: string;
  userName: string;
  userEmail: string;
  onNavigate: (path: string) => void;
  onClose: () => void;
  onSignOut: () => void;
};

function Sidebar({
  businessName,
  plan,
  userName,
  userEmail,
  onNavigate,
  onClose,
  onSignOut,
}: SidebarProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2 border-b border-sidebar-border">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
          <MapPin className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="font-bold text-base tracking-tight font-serif text-sidebar-foreground">
          LocalGrowth<span className="text-primary"> AI</span>
        </span>
      </div>

      {/* Business selector */}
      <div className="px-3 py-3 border-b border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-sidebar-accent">
          <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{businessName}</p>
            <p className="text-xs text-sidebar-foreground/50 capitalize">{plan} plan</p>
          </div>
          <ChevronRight className="w-3 h-3 text-sidebar-foreground/40 flex-shrink-0" />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/dashboard"}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
              )
            }
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            {item.label}
            {item.label === "Reviews" && (
              <Badge className="ml-auto text-[10px] px-1.5 py-0 bg-amber-500 text-white">3</Badge>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Upgrade CTA */}
      {plan === "free" && (
        <div className="px-3 py-3 border-t border-sidebar-border">
          <div className="bg-primary/10 rounded-xl px-4 py-3 space-y-2">
            <p className="text-xs font-semibold text-primary">Upgrade to Pro</p>
            <p className="text-xs text-sidebar-foreground/60">
              Unlock competitor analysis, AI content, and more.
            </p>
            <Button size="sm" className="w-full text-xs h-7" onClick={() => onNavigate("/dashboard/settings")}>
              View Plans
            </Button>
          </div>
        </div>
      )}

      {/* User footer */}
      <div className="px-3 py-3 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold flex-shrink-0">
            {userName.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate">{userName}</p>
            <p className="text-[11px] text-sidebar-foreground/50 truncate">{userEmail}</p>
          </div>
          <button
            onClick={onSignOut}
            className="text-[11px] text-sidebar-foreground/40 hover:text-sidebar-foreground transition-colors cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signout } = useAuth();
  const navigate = useNavigate();
  const currentUser = useQuery(api.users.getCurrentUser);
  const businesses = useQuery(api.businesses.getMyBusinesses);

  const businessName = businesses?.[0]?.name ?? "Your Business";
  const plan = currentUser?.plan ?? "free";
  const userName = user?.profile.name ?? "User";
  const userEmail = user?.profile.email ?? "";
  const business = businesses?.[0] as Doc<"businesses"> | undefined;

  const handleSignOut = () => void signout();
  const handleNavigate = (path: string) => navigate(path);
  const handleClose = () => setSidebarOpen(false);

  const sidebarProps: SidebarProps = {
    businessName,
    plan,
    userName,
    userEmail,
    onNavigate: handleNavigate,
    onClose: handleClose,
    onSignOut: handleSignOut,
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-60 flex-col bg-sidebar border-r border-sidebar-border flex-shrink-0">
        <Sidebar {...sidebarProps} />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: "spring" as const, stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-60 bg-sidebar flex flex-col md:hidden"
            >
              <Sidebar {...sidebarProps} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-background border-b border-border flex items-center justify-between px-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-1.5 rounded-lg hover:bg-muted transition-colors cursor-pointer"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden md:block">
              <h1 className="text-sm font-semibold text-foreground">{businessName}</h1>
              <p className="text-xs text-muted-foreground">
                {business?.city && `${business.city}, ${business.state}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-border">
              <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                {userName.charAt(0).toUpperCase() || "U"}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 flex justify-around border-t border-border bg-background md:hidden z-30">
        {BOTTOM_NAV.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/dashboard"}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-0.5 py-2 px-3 text-[10px] transition-colors",
                isActive ? "text-primary" : "text-muted-foreground",
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
