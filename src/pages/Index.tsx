import { useEffect, lazy } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import LazySection from "@/components/LazySection";
import StickyMobileCTA from "@/components/StickyMobileCTA";
import ExitIntentPopup from "@/components/ExitIntentPopup";

// Lazy-load below-the-fold sections
const AsSeenIn = lazy(() => import("@/components/AsSeenIn"));
const Ecosystem = lazy(() => import("@/components/Ecosystem"));
const ImpactMetrics = lazy(() => import("@/components/ImpactMetrics"));
const HomepageBooks = lazy(() => import("@/components/HomepageBooks"));
const HomepageEvents = lazy(() => import("@/components/HomepageEvents"));
const HomepageBlog = lazy(() => import("@/components/HomepageBlog"));
const HomepagePricing = lazy(() => import("@/components/HomepagePricing"));
const Pathways = lazy(() => import("@/components/Pathways"));
const BridgeStatement = lazy(() => import("@/components/BridgeStatement"));
const About = lazy(() => import("@/components/About"));
const Speaking = lazy(() => import("@/components/Speaking"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const ROICalculator = lazy(() => import("@/components/ROICalculator"));
const ContactForm = lazy(() => import("@/components/ContactForm"));
const LeadMagnet = lazy(() => import("@/components/LeadMagnet"));
const CTA = lazy(() => import("@/components/CTA"));
const Footer = lazy(() => import("@/components/Footer"));
const PressMedia = lazy(() => import("@/components/PressMedia"));
const CommunityBanner = lazy(() => import("@/components/CommunityBanner"));

const Index = () => {
  const location = useLocation();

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
        <title>Coach Lyman Montgomery | Focused Driven Leadership Ecosystem</title>
        <meta name="description" content="Coach Lyman Montgomery (CoachLyman.com) is the leadership portal of Dr. Lyman Montgomery — connecting Sacred Greeks, Focused Driven Coaching, and FocusOS Compliance into one unified ecosystem for faith driven leaders." />
        <link rel="canonical" href="https://www.coachlyman.com/" />
        <meta property="og:title" content="Coach Lyman Montgomery | Focused Driven Leadership Ecosystem" />
        <meta property="og:description" content="Coach Lyman — clarity for your calling. Systems for your mission. Explore Sacred Greeks, Focused Driven Coaching, and FocusOS Compliance — one leadership ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Coach Lyman Montgomery | Focused Driven Leadership Ecosystem" />
        <meta name="twitter:description" content="Coach Lyman — one portal. Three pathways. Sacred Greeks, Focused Driven Coaching, and FocusOS Compliance by Dr. Lyman Montgomery." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": "https://coachlyman.com/#organization",
                "name": "Focused Driven Leadership Ecosystem",
                "alternateName": ["Coach Lyman", "CoachLyman.com"],
                "url": "https://coachlyman.com",
                "logo": "https://coachlyman.com/favicon.png",
                "description": "A unified leadership ecosystem connecting Sacred Greeks, Focused Driven Coaching, and FocusOS Compliance — led by Coach Lyman Montgomery.",
                "founder": { "@id": "https://coachlyman.com/#person" },
                "sameAs": [
                  "https://www.linkedin.com/in/coachlyman",
                  "https://www.instagram.com/coachlyman",
                  "https://www.youtube.com/@coachlyman",
                  "https://www.focusosapp.com",
                  "https://www.sacredgreekslife.com",
                  "https://medium.com/@Lymanmontgomery",
                  "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443",
                  "https://greekuniversity.org/lyman/",
                  "https://www.imdb.com/name/nm16698372/",
                  "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
                  "https://www.prismbudget.com"
                ]
              },
              {
                "@type": "Person",
                "@id": "https://coachlyman.com/#person",
                "name": "Dr. Lyman A. Montgomery",
                "alternateName": ["Coach Lyman", "Coach Lyman Montgomery"],
                "url": "https://coachlyman.com",
                "jobTitle": "Leadership Coach, Compliance Consultant, Author",
                "description": "Coach Lyman Montgomery equips mission driven leaders to align faith, identity, and purpose while building compliant, scalable organizations.",
                "image": "https://coachlyman.com/og-image.jpg",
                "sameAs": [
                  "https://www.linkedin.com/in/coachlyman",
                  "https://www.instagram.com/coachlyman",
                  "https://www.youtube.com/@coachlyman",
                  "https://medium.com/@Lymanmontgomery",
                  "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443",
                  "https://www.sacredgreekslife.com",
                  "https://greekuniversity.org/lyman/",
                  "https://www.imdb.com/name/nm16698372/",
                  "https://www.prismbudget.com"
                ],
                "worksFor": { "@id": "https://coachlyman.com/#organization" }
              },
              {
                "@type": "WebSite",
                "@id": "https://coachlyman.com/#website",
                "name": "CoachLyman.com",
                "alternateName": "Coach Lyman Montgomery",
                "url": "https://coachlyman.com",
                "publisher": { "@id": "https://coachlyman.com/#organization" },
                "description": "Coach Lyman — clarity for your calling. Systems for your mission. One unified leadership ecosystem by Dr. Lyman Montgomery."
              }
            ]
          }
        `}</script>
      </Helmet>
      <Header />
      <main id="main-content" role="main">
        <Hero />
        {/* Hero → Social Proof → Ecosystem → Books → Pricing → Events → Blog → Testimonials → CTA */}
        <LazySection minHeight="100px">
          <AsSeenIn />
        </LazySection>
        <LazySection minHeight="200px">
          <ImpactMetrics />
        </LazySection>
        <LazySection minHeight="300px">
          <Ecosystem />
        </LazySection>
        <LazySection minHeight="400px">
          <HomepageBooks />
        </LazySection>
        <LazySection minHeight="400px">
          <HomepagePricing />
        </LazySection>
        <LazySection minHeight="400px">
          <Pathways />
        </LazySection>
        <LazySection minHeight="300px">
          <BridgeStatement />
        </LazySection>
        <LazySection minHeight="500px">
          <About />
        </LazySection>
        <LazySection minHeight="300px">
          <Speaking />
        </LazySection>
        <LazySection minHeight="400px">
          <Testimonials />
        </LazySection>
        <LazySection minHeight="300px">
          <HomepageEvents />
        </LazySection>
        <LazySection minHeight="400px">
          <HomepageBlog />
        </LazySection>
        <LazySection minHeight="400px">
          <ROICalculator />
        </LazySection>
        <LazySection minHeight="300px">
          <CommunityBanner />
        </LazySection>
        <LazySection minHeight="300px">
          <LeadMagnet />
        </LazySection>
        <LazySection minHeight="200px">
          <PressMedia />
        </LazySection>
        <LazySection minHeight="400px">
          <ContactForm />
        </LazySection>
        <LazySection minHeight="200px">
          <CTA />
        </LazySection>
      </main>
      <StickyMobileCTA />
      <ExitIntentPopup />
      <LazySection minHeight="200px">
        <Footer />
      </LazySection>
    </div>
  );
};

export default Index;
