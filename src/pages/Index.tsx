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
import ClairChatWidget from "@/components/ClairChatWidget";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

// Lazy-load below-the-fold sections
const ClaritySprintOffer = lazy(() => import("@/components/homepage/ClaritySprintOffer"));
const ValueLadder = lazy(() => import("@/components/homepage/ValueLadder"));
const AsSeenInBar = lazy(() => import("@/components/homepage/AsSeenInBar"));
const TrustWidgets = lazy(() => import("@/components/homepage/TrustWidgets"));
const AggregateMetrics = lazy(() => import("@/components/homepage/AggregateMetrics"));
const ProblemSection = lazy(() => import("@/components/homepage/ProblemSection"));
const IdentitySegment = lazy(() => import("@/components/IdentitySegment"));
const SolutionSection = lazy(() => import("@/components/homepage/SolutionSection"));
const ServicesSection = lazy(() => import("@/components/homepage/ServicesSection"));
const AuthoritySection = lazy(() => import("@/components/homepage/AuthoritySection"));
const VideoTestimonials = lazy(() => import("@/components/homepage/VideoTestimonials"));
const TestimonialSection = lazy(() => import("@/components/homepage/TestimonialSection"));
const FinalCTA = lazy(() => import("@/components/homepage/FinalCTA"));
const Footer = lazy(() => import("@/components/Footer"));

const Index = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { segment } = useAudienceSegment();
  useRoutePrefetch();

  // Soft gateway: only redirect organic first-time visitors with no campaign params.
  // Paid traffic (utm_*, gclid, fbclid), referrals, deep links, and crawlers see the homepage directly.
  useEffect(() => {
    if (segment) return;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(location.search);
    const hasCampaign = ["utm_source", "utm_medium", "utm_campaign", "gclid", "fbclid", "ref"]
      .some((k) => params.has(k));
    const hasReferrer = !!document.referrer && !document.referrer.includes(window.location.host);
    const alreadyShown = sessionStorage.getItem("gateway_shown") === "1";
    if (hasCampaign || hasReferrer || alreadyShown) return;
    sessionStorage.setItem("gateway_shown", "1");
    navigate("/gateway", { replace: true });
  }, [segment, navigate, location.search]);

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
        <title>Executive Coaching, Compliance & Leadership Training | Coach Lyman</title>
        <meta name="description" content="Executive coaching, DODD compliance consulting, and Six Sigma leadership training for agency owners and founders. Work with Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/" />
        <meta property="og:title" content="Executive Coaching, Compliance & Leadership Training | Coach Lyman" />
        <meta property="og:description" content="Executive coaching, DODD compliance consulting, and Six Sigma leadership training for agency owners and founders." />
        <meta property="og:url" content="https://www.coachlyman.com/" />
        <meta property="og:image" content="https://www.coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Executive Coaching, Compliance & Leadership Training | Coach Lyman" />
        <meta name="twitter:description" content="Executive coaching, DODD compliance consulting, and Six Sigma leadership training for agency owners and founders." />
        <meta name="twitter:image" content="https://www.coachlyman.com/og-image.jpg" />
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
                ],
                "aggregateRating": {
                  "@type": "AggregateRating",
                  "ratingValue": "4.9",
                  "reviewCount": "200",
                  "bestRating": "5"
                }
              },
              {
                "@type": "Person",
                "@id": "https://coachlyman.com/#person",
                "name": "Dr. Lyman A. Montgomery",
                "alternateName": ["Coach Lyman"],
                "url": "https://coachlyman.com",
                "jobTitle": "Leadership Coach, Compliance Consultant, Author",
                "description": "Dr. Lyman Montgomery helps agency owners and driven professionals build structured, compliant organizations aligned with purpose.",
                "hasCredential": [
                  { "@type": "EducationalOccupationalCredential", "credentialCategory": "PhD", "name": "Doctor of Philosophy" },
                  { "@type": "EducationalOccupationalCredential", "credentialCategory": "certification", "name": "Six Sigma Black Belt" }
                ]
              },
              {
                "@type": "WebSite",
                "@id": "https://coachlyman.com/#website",
                "name": "CoachLyman.com",
                "url": "https://coachlyman.com",
                "publisher": { "@id": "https://coachlyman.com/#organization" }
              },
              {
                "@type": "FAQPage",
                "mainEntity": [
                  {
                    "@type": "Question",
                    "name": "What services does Coach Lyman offer?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Coach Lyman offers executive coaching, compliance consulting (DODD/HCBS), faith-based leadership development, and the FocusOS digital platform."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Who is Dr. Lyman Montgomery?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Dr. Lyman A. Montgomery is a certified executive coach, Six Sigma Black Belt, published author, and PhD researcher specializing in employee engagement and organizational leadership."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "What is the I WILL™ framework?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "The I WILL™ framework is Dr. Lyman's proprietary methodology that transforms limiting beliefs (I CAN'T) into empowering outcomes (I WILL) through systematic coaching and mindset transformation."
                    }
                  }
                ]
              },
              {
                "@type": "Service",
                "name": "Executive Coaching",
                "provider": { "@id": "https://coachlyman.com/#organization" },
                "serviceType": "Leadership Coaching",
                "areaServed": "US",
                "offers": {
                  "@type": "Offer",
                  "priceSpecification": {
                    "@type": "PriceSpecification",
                    "price": "500",
                    "priceCurrency": "USD",
                    "unitText": "MONTH"
                  }
                }
              }
            ]
          }
        `}</script>
      </Helmet>
      <Header />
      <main id="main-content" role="main">
        <HeroBrand />

        {/* Scarcity-anchored free offer */}
        <LazySection minHeight="320px">
          <ClaritySprintOffer />
        </LazySection>

        {/* 5-rung value ladder */}
        <LazySection minHeight="500px">
          <ValueLadder />
        </LazySection>

        {/* Rec #2: As Seen In media bar */}
        <LazySection minHeight="100px">
          <AsSeenInBar />
        </LazySection>

        {/* Rec #1: Trust widgets (Trustpilot/G2) */}
        <LazySection minHeight="80px">
          <TrustWidgets />
        </LazySection>

        {/* Rec #3: Aggregate client metrics */}
        <LazySection minHeight="120px">
          <AggregateMetrics />
        </LazySection>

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

        {/* Rec #4: Video testimonials */}
        <LazySection minHeight="400px">
          <VideoTestimonials />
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
      <ClairChatWidget />
      <PWAInstallPrompt />

      <LazySection minHeight="200px">
        <Footer />
      </LazySection>
    </div>
  );
};

export default Index;
