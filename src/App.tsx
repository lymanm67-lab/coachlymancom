import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import ErrorBoundary from "./components/ErrorBoundary";
import AppLayout from "./components/AppLayout";
import Index from "./pages/Index";
import SacredNotSinful from "./pages/SacredNotSinful";
import FocusDrivenCoaching from "./pages/FocusDrivenCoaching";
import SacredGreeks from "./pages/SacredGreeks";
import SacredGreeksEmbed from "./pages/SacredGreeksEmbed";
import FocusedDrivenCompliance from "./pages/FocusedDrivenCompliance";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import FAQ from "./pages/FAQ";
import Quizzes from "./pages/Quizzes";
import NotFound from "./pages/NotFound";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import FreeGuide from "./pages/FreeGuide";
import ContentAdmin from "./pages/ContentAdmin";
import AIWorkers from "./pages/AIWorkers";
import WorkerPage from "./pages/WorkerPage";
import PlansStreaks from "./pages/PlansStreaks";
import WorkerHistory from "./pages/WorkerHistory";
import AdminDashboard from "./pages/AdminDashboard";
import ImageGeneratorPage from "./pages/ImageGeneratorPage";
import VideoGeneratorPage from "./pages/VideoGeneratorPage";
import MediaGallery from "./pages/MediaGallery";
import TTSDemo from "./pages/TTSDemo";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Invoices from "./pages/Invoices";
import Clients from "./pages/Clients";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCanceled from "./pages/PaymentCanceled";
import Pay from "./pages/Pay";
import Press from "./pages/Press";
import Books from "./pages/Books";
import Training from "./pages/Training";
import FocusOSEmbed from "./pages/FocusOSEmbed";
import ClarityAppEmbed from "./pages/ClarityAppEmbed";
import TawkToChat from "./components/TawkToChat";
import PageTransition from "./components/PageTransition";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense } from "react";

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
                <Route path="/" element={<Index />} />
                <Route path="/sacred-not-sinful" element={<SacredNotSinful />} />
                <Route path="/focus-driven-coaching" element={<FocusDrivenCoaching />} />
                <Route path="/sacred-greeks" element={<SacredGreeks />} />
                <Route path="/sacredgreeks-site" element={<SacredGreeksEmbed />} />
                <Route path="/focused-driven-compliance" element={<FocusedDrivenCompliance />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/faqs" element={<FAQ />} />
                <Route path="/quizzes" element={<Quizzes />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                <Route path="/free-guide" element={<FreeGuide />} />
                <Route path="/content-admin" element={<ContentAdmin />} />
                <Route path="/clarity-suite" element={<AIWorkers />} />
                <Route path="/clarity-suite/:slug" element={<WorkerPage />} />
                {/* Legacy redirects */}
                <Route path="/ai-workers" element={<AIWorkers />} />
                <Route path="/ai-workers/:slug" element={<WorkerPage />} />
                <Route path="/plans" element={<PlansStreaks />} />
                <Route path="/history" element={<WorkerHistory />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/image-generator" element={<ImageGeneratorPage />} />
                <Route path="/video-generator" element={<VideoGeneratorPage />} />
                <Route path="/media-gallery" element={<MediaGallery />} />
                <Route path="/tts-demo" element={<TTSDemo />} />
                <Route path="/login" element={<Login />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/invoices" element={<Invoices />} />
                <Route path="/clients" element={<Clients />} />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/payment-canceled" element={<PaymentCanceled />} />
                <Route path="/pay" element={<Pay />} />
                <Route path="/press" element={<Press />} />
                <Route path="/books" element={<Books />} />
                <Route path="/training" element={<Training />} />
                <Route path="/focusos-app" element={<FocusOSEmbed />} />
                <Route path="/clarity-app" element={<ClarityAppEmbed />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
};

const App = () => (
  <HelmetProvider>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppLayout>
              <AnimatedRoutes />
            </AppLayout>
            <TawkToChat />
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </HelmetProvider>
);

export default App;
