import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { DefaultProviders } from "./components/providers/default.tsx";
import AuthCallback from "./pages/auth/Callback.tsx";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import OnboardingPage from "./pages/onboarding/page.tsx";
import AppShell from "./components/layout/app-shell.tsx";
import DashboardPage from "./pages/dashboard/page.tsx";
import ReviewsPage from "./pages/dashboard/reviews.tsx";
import KeywordsPage from "./pages/dashboard/keywords.tsx";
import CompetitorsPage from "./pages/dashboard/competitors.tsx";
import AiContentPage from "./pages/dashboard/ai-content.tsx";
import SettingsPage from "./pages/dashboard/settings.tsx";
import AuditPage from "./pages/dashboard/audit/page.tsx";
import IndustriesHubPage from "./pages/industries/page.tsx";
import RealEstatePage from "./pages/industries/real-estate.tsx";
import PropertyBrokersPage from "./pages/industries/property-brokers.tsx";
import TravelAgenciesPage from "./pages/industries/travel-agencies.tsx";
import TourismPage from "./pages/industries/tourism.tsx";
import HotelsPage from "./pages/industries/hotels.tsx";
import RestaurantsPage from "./pages/industries/restaurants.tsx";
import SalonsPage from "./pages/industries/salons.tsx";
import { Authenticated, Unauthenticated, AuthLoading, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { Skeleton } from "@/components/ui/skeleton.tsx";

function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const user = useQuery(api.users.getCurrentUser);
  const location = useLocation();

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="w-64 h-8" />
      </div>
    );
  }

  if (user && !user.onboardingCompleted && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  if (user?.onboardingCompleted && location.pathname === "/onboarding") {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function AuthGate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthLoading>
        <div className="min-h-screen flex items-center justify-center">
          <Skeleton className="w-64 h-8" />
        </div>
      </AuthLoading>
      <Unauthenticated>
        <Navigate to="/" replace />
      </Unauthenticated>
      <Authenticated>
        <OnboardingGuard>{children}</OnboardingGuard>
      </Authenticated>
    </>
  );
}

export default function App() {
  return (
    <DefaultProviders>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          <Route
            path="/onboarding"
            element={<AuthGate><OnboardingPage /></AuthGate>}
          />

          {/* Dashboard routes — all protected */}
          <Route
            path="/dashboard"
            element={<AuthGate><AppShell /></AuthGate>}
          >
            <Route index element={<DashboardPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="keywords" element={<KeywordsPage />} />
            <Route path="competitors" element={<CompetitorsPage />} />
            <Route path="ai-content" element={<AiContentPage />} />
            <Route path="audit" element={<AuditPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="/industries" element={<IndustriesHubPage />} />
          <Route path="/industries/real-estate" element={<RealEstatePage />} />
          <Route path="/industries/property-brokers" element={<PropertyBrokersPage />} />
          <Route path="/industries/travel-agencies" element={<TravelAgenciesPage />} />
          <Route path="/industries/tourism" element={<TourismPage />} />
          <Route path="/industries/hotels" element={<HotelsPage />} />
          <Route path="/industries/restaurants" element={<RestaurantsPage />} />
          <Route path="/industries/salons" element={<SalonsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </DefaultProviders>
  );
}
