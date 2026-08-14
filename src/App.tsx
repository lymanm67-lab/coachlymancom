import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { EditModeProvider } from "@/components/editor/EditModeContext";
import { EditModeToggle } from "@/components/editor/EditModeToggle";

import { lazy, Suspense } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import SkipToContent from "./components/SkipToContent";
import BackToERP from "./components/BackToERP";
import PageSkeleton from "./components/PageSkeleton";

// Route configs
import { publicRoutes, catchAllRoute } from "./routes/publicRoutes";
import { networkRoutes } from "./routes/networkRoutes";
import { funnelRoutes } from "./routes/funnelRoutes";
import { rejectionRoutes } from "./routes/rejectionRoutes";
import { adminRoutes } from "./routes/adminRoutes";
import { MarketingRoutes } from "./routes/marketingRoutes";
import { redirectRoutes } from "./routes/redirectRoutes";
import { portalRoutes } from "./routes/portalRoutes";
import { onboardingRoutes } from "./routes/onboardingRoutes";
import { podcastosRoutes } from "./routes/podcastosRoutes";

// Lazy-load non-critical shells
const AppLayout = lazy(() => import("./components/AppLayout"));
const TawkToChat = lazy(() => import("./components/TawkToChat"));
const AIChatbot = lazy(() => import("./components/AIChatbot"));
const WelcomeWizardWrapper = lazy(() => import("./components/onboarding/WelcomeWizardWrapper"));
const ReturningVisitorCTA = lazy(() => import("./components/ReturningVisitorCTA"));
const FloatingReviewBadge = lazy(() => import("./components/FloatingReviewBadge"));
const MobileBottomNav = lazy(() => import("./components/MobileBottomNav"));
const ExitIntentPopup = lazy(() => import("./components/ExitIntentReviewPopup").then(m => ({ default: m.ExitIntentReviewPopup })));

const allRoutes = [
  ...publicRoutes,
  ...networkRoutes,
  ...funnelRoutes,
  ...rejectionRoutes,
  ...adminRoutes,
  ...redirectRoutes,
  ...portalRoutes,
  ...onboardingRoutes,
  ...podcastosRoutes,
];

const AnimatedRoutes = () => (
    <Suspense fallback={<PageSkeleton />}>
    <Routes>
      {allRoutes.map((r) => (
        <Route key={r.path} path={r.path} element={r.element} />
      ))}
      {MarketingRoutes()}
      <Route path={catchAllRoute.path} element={catchAllRoute.element} />
    </Routes>
  </Suspense>
);

const queryClient = new QueryClient();

const FULLSCREEN_ROUTES = ["/teleprompter", "/prism-budget", "/prism-budget/dashboard", "/ebn/video"];
const FULLSCREEN_PREFIXES = ["/poll/", "/present/", "/embed/poll/", "/portal", "/onboarding", "/podcastos"];

const AppShell = () => {
  const location = useLocation();
  const isFullscreenRoute =
    FULLSCREEN_ROUTES.includes(location.pathname) ||
    FULLSCREEN_PREFIXES.some((p) => location.pathname.startsWith(p));

  const TrackingPixels = lazy(() => import("./components/TrackingPixels"));

  return (
    <Suspense fallback={null}>
      <SkipToContent />
      {isFullscreenRoute ? (
        <main id="main-content" role="main" aria-label="Page content">
          <AnimatedRoutes />
        </main>
      ) : (
        <AppLayout>
          <BackToERP />
          <main id="main-content" role="main" aria-label="Page content">
            <AnimatedRoutes />
          </main>
        </AppLayout>
      )}
      {!isFullscreenRoute && (
        <>
          <TawkToChat />
          <AIChatbot />
          <MobileBottomNav />
          <ExitIntentPopup />
          <TrackingPixels />
          <WelcomeWizardWrapper />
          <ReturningVisitorCTA />
          <FloatingReviewBadge />
          <EditModeToggle />
        </>
      )}

    </Suspense>
  );
};

const App = () => (
  <HelmetProvider>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_relativeSplatPath: true }}>
            <EditModeProvider>
              <AppShell />
            </EditModeProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>

  </HelmetProvider>
);

export default App;
