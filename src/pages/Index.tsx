import { useEffect, lazy } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useRoutePrefetch from "@/hooks/useRoutePrefetch";
import { useAudienceSegment } from "@/hooks/useAudienceSegment";
import { pageTitles } from "@/lib/segmentContent";
import FunnelExitIntentQuiz from "@/components/funnel/FunnelExitIntentQuiz";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import HeroBrand from "@/components/homepage/HeroBrand";
import LazySection from "@/components/LazySection";
import StickyMobileCTA from "@/components/StickyMobileCTA";
import CookieConsent from "@/components/CookieConsent";

// Lazy-load below-the-fold sections
const ProblemSection = lazy(() => import("@/components/homepage/ProblemSection"));
const IdentitySegment = lazy(() => import("@/components/IdentitySegment"));
const SolutionSection = lazy(() => import("@/components/homepage/SolutionSection"));
const ServicesSection = lazy(() => import("@/components/homepage/ServicesSection"));
const AuthoritySection = lazy(() => import("@/components/homepage/AuthoritySection"));
const TestimonialSection = lazy(() => import("@/components/homepage/TestimonialSection"));
const FinalCTA = lazy(() => import("@/components/homepage/FinalCTA"));
const Footer = lazy(() => import("@/components/Footer"));

const Index = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { segment } = useAudienceSegment();
  useRoutePrefetch();

  // Redirect first-time visitors to the gateway quiz
  useEffect(() => {
    if (!segment) {
      navigate("/gateway", { replace: true });
    }
  }, [segment, navigate]);

  const title = pageTitles[segment ?? "agency"];

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
      }
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Coach Lyman Montgomery | Clarity. Compliance. Calling.</title>
        <meta name="description" content="We help agency owners and driven professionals build structured, compliant organizations that grow with confidence and stay aligned with their purpose." />
        <link rel="canonical" href="https://www.coachlyman.com/" />
        <meta property="og:title" content="Coach Lyman Montgomery | Clarity. Compliance. Calling." />
        <meta property="og:description" content="Coaching, compliance, and faith-based leadership for agency owners and driven professionals." />
        <meta property="og:url" content="https://coachlyman.com/" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Coach Lyman Montgomery | Clarity. Compliance. Calling." />
        <meta name="twitter:description" content="Coaching, compliance, and faith-based leadership for agency owners and driven professionals." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": "https://coachlyman.com/#organization",
                "name": "Coach Lyman Montgomery",
                "url": "https://coachlyman.com",
                "logo": "https://coachlyman.com/favicon.png",
                "description": "Coaching, compliance, and faith-based leadership for agency owners and driven professionals.",
                "founder": { "@id": "https://coachlyman.com/#person" },
                "sameAs": [
                  "https://www.linkedin.com/in/coachlyman",
                  "https://www.instagram.com/coachlyman",
                  "https://www.youtube.com/@coachlyman"
                ]
              },
              {
                "@type": "Person",
                "@id": "https://coachlyman.com/#person",
                "name": "Dr. Lyman A. Montgomery",
                "alternateName": ["Coach Lyman"],
                "url": "https://coachlyman.com",
                "jobTitle": "Leadership Coach, Compliance Consultant, Author",
                "description": "Dr. Lyman Montgomery helps agency owners and driven professionals build structured, compliant organizations aligned with purpose."
              },
              {
                "@type": "WebSite",
                "@id": "https://coachlyman.com/#website",
                "name": "CoachLyman.com",
                "url": "https://coachlyman.com",
                "publisher": { "@id": "https://coachlyman.com/#organization" }
              }
            ]
          }
        `}</script>
      </Helmet>
      <Header />
      <main id="main-content" role="main">
        <HeroBrand />

        <LazySection minHeight="400px">
          <ProblemSection />
        </LazySection>

        <LazySection minHeight="300px">
          <IdentitySegment />
        </LazySection>

        <LazySection minHeight="400px">
          <SolutionSection />
        </LazySection>

        <LazySection minHeight="400px">
          <ServicesSection />
        </LazySection>

        <LazySection minHeight="400px">
          <AuthoritySection />
        </LazySection>

        <LazySection minHeight="400px">
          <TestimonialSection />
        </LazySection>

        <LazySection minHeight="300px">
          <FinalCTA />
        </LazySection>
      </main>

      <StickyMobileCTA />
      <FunnelExitIntentQuiz />
      <CookieConsent />

      <LazySection minHeight="200px">
        <Footer />
      </LazySection>
    </div>
  );
};

export default Index;
