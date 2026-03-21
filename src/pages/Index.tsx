import { useEffect, lazy } from "react";
import { useLocation } from "react-router-dom";
import useRoutePrefetch from "@/hooks/useRoutePrefetch";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import IdentitySegment from "@/components/IdentitySegment";
import SocialProofBar from "@/components/SocialProofBar";
import LazySection from "@/components/LazySection";
import StickyMobileCTA from "@/components/StickyMobileCTA";
import ExitIntentPopup from "@/components/ExitIntentPopup";
import PWAInstallBanner from "@/components/PWAInstallBanner";
import LiveSocialProof from "@/components/LiveSocialProof";
import TrustBadges from "@/components/TrustBadges";
import AnnouncementBar from "@/components/AnnouncementBar";
import HeroTestimonialStrip from "@/components/HeroTestimonialStrip";
import CookieConsent from "@/components/CookieConsent";

// Lazy-load below-the-fold sections
const QuizReinforcement = lazy(() => import("@/components/QuizReinforcement"));
const ClientLogos = lazy(() => import("@/components/ClientLogos"));
const AsSeenIn = lazy(() => import("@/components/AsSeenIn"));
const About = lazy(() => import("@/components/About"));
const IWillFramework = lazy(() => import("@/components/coaching/IWillFramework"));
const HomepageCaseStudies = lazy(() => import("@/components/HomepageCaseStudies"));
const VideoTestimonialCards = lazy(() => import("@/components/VideoTestimonialCards"));
const HomepageGamification = lazy(() => import("@/components/HomepageGamification"));
const Ecosystem = lazy(() => import("@/components/Ecosystem"));
const HomepageBooks = lazy(() => import("@/components/HomepageBooks"));
const HomepagePodcastStrip = lazy(() => import("@/components/HomepagePodcastStrip"));
const HomepageBlog = lazy(() => import("@/components/HomepageBlog"));
const CommunitySignals = lazy(() => import("@/components/CommunitySignals"));
const CTA = lazy(() => import("@/components/CTA"));
const ContactForm = lazy(() => import("@/components/ContactForm"));
const Footer = lazy(() => import("@/components/Footer"));

const Index = () => {
  const location = useLocation();
  useRoutePrefetch();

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
      <AnnouncementBar />
      <Helmet>
        <title>Coach Lyman Montgomery | Focused Driven™ Leadership Ecosystem</title>
        <meta name="description" content="Coach Lyman Montgomery (CoachLyman.com) is the leadership portal of Dr. Lyman Montgomery — connecting Sacred Greeks™, Focused Driven™ Coaching, and FocusOS™ Compliance into one unified ecosystem for faith driven leaders." />
        <link rel="canonical" href="https://www.coachlyman.com/" />
        <meta property="og:title" content="Coach Lyman Montgomery | Focused Driven™ Leadership Ecosystem" />
        <meta property="og:description" content="Coach Lyman — clarity for your calling. Systems for your mission. Explore Sacred Greeks™, Focused Driven™ Coaching, and FocusOS™ Compliance — one leadership ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Coach Lyman Montgomery | Focused Driven™ Leadership Ecosystem" />
        <meta name="twitter:description" content="Coach Lyman — one portal. Three pathways. Sacred Greeks™, Focused Driven™ Coaching, and FocusOS™ Compliance by Dr. Lyman Montgomery." />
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
                "description": "Coach Lyman — clarity for your calling. Systems for your mission. One unified leadership ecosystem by Dr. Lyman Montgomery.",
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": "https://coachlyman.com/blog?q={search_term_string}",
                  "query-input": "required name=search_term_string"
                }
              },
              {
                "@type": "FAQPage",
                "mainEntity": [
                  {
                    "@type": "Question",
                    "name": "What is the Focused Driven Leadership Ecosystem?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "The ecosystem is a unified platform of three interconnected pathways: Sacred Greeks (faith and identity integration), Focused Driven Coaching (personal clarity and leadership alignment), and FocusOS Compliance (structure, compliance, and sustainable wealth for DODD/HCBS providers)."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Who is Coach Lyman Montgomery?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Dr. Lyman Montgomery is a leadership coach, compliance consultant, author of 7 books, and speaker who has coached over 50,000 leaders worldwide. He helps mission-driven leaders align faith, identity, and purpose."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "How do I get started with coaching?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "The best first step is to take the Find Your Path assessment. It identifies exactly where you are and recommends the right pathway. You can also book a free Clarity Call for personalized guidance."
                    }
                  }
                ]
              }
            ]
          }
        `}</script>
      </Helmet>
      <Header />
      <main id="main-content" role="main">
        {/* ── ACT 1: HOOK ── */}
        <Hero />
        <HeroTestimonialStrip />
        <SocialProofBar />

        {/* ── ACT 2: IDENTITY SEGMENT — WHO ARE YOU? ── */}
        <IdentitySegment />

        {/* ── ACT 3: CREDIBILITY ── */}
        <LazySection minHeight="120px">
          <ClientLogos />
        </LazySection>
        <LazySection minHeight="100px">
          <AsSeenIn />
        </LazySection>

        {/* ── ACT 4: WHO AM I? ── */}
        <LazySection minHeight="400px">
          <About />
        </LazySection>

        {/* ── ACT 5: HOW I HELP ── */}
        <section className="py-16 bg-gradient-to-b from-background via-warm-50 to-background relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, hsl(var(--accent) / 0.08), transparent 50%), radial-gradient(circle at 80% 50%, hsl(var(--secondary) / 0.08), transparent 50%)`,
          }} />
          <div className="container mx-auto px-4 text-center relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-3">The Transformation</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground leading-tight max-w-3xl mx-auto mb-4">
              From excuses to <span className="text-gradient">empowered action</span>
            </h2>
            <p className="text-muted-foreground font-body text-lg max-w-xl mx-auto">
              Discover the proprietary framework that has helped thousands of leaders break free from the I CAN'T cycle.
            </p>
          </div>
        </section>
        <LazySection minHeight="400px">
          <IWillFramework compact />
        </LazySection>

        {/* ── ACT 6: QUIZ REINFORCEMENT ── */}
        <LazySection minHeight="300px">
          <QuizReinforcement />
        </LazySection>

        {/* ── ACT 7: PROOF IT WORKS ── */}
        <LazySection minHeight="300px">
          <HomepageCaseStudies />
        </LazySection>
        <LazySection minHeight="400px">
          <VideoTestimonialCards />
        </LazySection>
        <LazySection minHeight="0px">
          <HomepageGamification />
        </LazySection>

        {/* ── ACT 8: ECOSYSTEM (repositioned lower) ── */}
        <LazySection minHeight="300px">
          <Ecosystem />
        </LazySection>

        {/* ── ACT 9: GO DEEPER ── */}
        <LazySection minHeight="400px">
          <HomepageBooks />
        </LazySection>
        <LazySection minHeight="120px">
          <HomepagePodcastStrip />
        </LazySection>
        <LazySection minHeight="400px">
          <HomepageBlog />
        </LazySection>

        {/* ── ACT 10: JOIN THE MOVEMENT ── */}
        <LazySection minHeight="300px">
          <CommunitySignals />
        </LazySection>
        <div className="py-8 bg-muted/20">
          <div className="container mx-auto px-4">
            <TrustBadges />
          </div>
        </div>

        {/* ── ACT 11: TAKE ACTION ── */}
        <LazySection minHeight="300px">
          <CTA />
        </LazySection>
        <LazySection minHeight="400px">
          <ContactForm />
        </LazySection>
      </main>
      <StickyMobileCTA />
      <ExitIntentPopup />
      <PWAInstallBanner />
      <LiveSocialProof />
      <CookieConsent />
      <LazySection minHeight="200px">
        <Footer />
      </LazySection>
    </div>
  );
};

export default Index;
