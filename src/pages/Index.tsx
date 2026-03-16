import { useEffect, lazy } from "react";
import { useLocation } from "react-router-dom";
import useRoutePrefetch from "@/hooks/useRoutePrefetch";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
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
const Ecosystem = lazy(() => import("@/components/Ecosystem"));
const ClientLogos = lazy(() => import("@/components/ClientLogos"));
const HomepageCaseStudies = lazy(() => import("@/components/HomepageCaseStudies"));
const HomepageBooks = lazy(() => import("@/components/HomepageBooks"));
const HomepageBlog = lazy(() => import("@/components/HomepageBlog"));
const HomepagePodcastStrip = lazy(() => import("@/components/HomepagePodcastStrip"));
const IWillFramework = lazy(() => import("@/components/coaching/IWillFramework"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const FindYourPathQuiz = lazy(() => import("@/components/FindYourPathQuiz"));
const VideoTestimonialCards = lazy(() => import("@/components/VideoTestimonialCards"));
const AsSeenIn = lazy(() => import("@/components/AsSeenIn"));
const CommunitySignals = lazy(() => import("@/components/CommunitySignals"));
const HomepageGamification = lazy(() => import("@/components/HomepageGamification"));
const About = lazy(() => import("@/components/About"));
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
                      "text": "The best first step is to book a free Clarity Call. During this call, Dr. Lyman will help you identify which pathway or combination of services fits your needs. You can also take the Courage Value Score on the website to discover your hidden barriers."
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
        {/* 1. Hero */}
        <Hero />
        {/* 1b. Rotating testimonial strip */}
        <HeroTestimonialStrip />
        {/* 2. Bold social proof bar */}
        <SocialProofBar />
        {/* Decorative gradient divider */}
        <div className="h-1 bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
        {/* 2b. Gamification widget (logged-in users only) */}
        <LazySection minHeight="0px">
          <HomepageGamification />
        </LazySection>
        {/* 3. Three Pathways / Ecosystem */}
        <LazySection minHeight="300px">
          <Ecosystem />
        </LazySection>
        {/* 3b. Client Logos Marquee */}
        <LazySection minHeight="120px">
          <ClientLogos />
        </LazySection>
        {/* 3b2. As Seen In media badges */}
        <LazySection minHeight="100px">
          <AsSeenIn />
        </LazySection>
        {/* 3c. Find Your Path Quiz */}
        <LazySection minHeight="400px">
          <FindYourPathQuiz />
        </LazySection>
        {/* 3d. Light bridge break */}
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
        {/* 4. From I CAN'T to I WILL™ Framework */}
        <LazySection minHeight="400px">
          <IWillFramework compact />
        </LazySection>
        {/* 5a. Case Studies + ROI Calculator (moved up) */}
        <LazySection minHeight="300px">
          <HomepageCaseStudies />
        </LazySection>
        {/* 5. About / Authority */}
        <LazySection minHeight="400px">
          <About />
        </LazySection>
        {/* 5c. Video Testimonial Cards with photos */}
        <LazySection minHeight="400px">
          <VideoTestimonialCards />
        </LazySection>
        {/* 5d. Light bridge before full testimonials */}
        <section className="py-12 bg-gradient-to-b from-background to-warm-50 relative">
          <div className="container mx-auto px-4 text-center">
            <div className="w-20 h-1 bg-gradient-to-r from-accent to-secondary rounded-full mx-auto mb-4" />
            <p className="font-heading text-2xl md:text-3xl font-bold text-foreground">
              Don't take our word for it.
            </p>
          </div>
        </section>
        {/* 6. Video Testimonials */}
        <LazySection minHeight="500px">
          <Testimonials />
        </LazySection>
        {/* 6b. Published Works */}
        <LazySection minHeight="400px">
          <HomepageBooks />
        </LazySection>
        {/* 6c. Podcast Strip */}
        <LazySection minHeight="120px">
          <HomepagePodcastStrip />
        </LazySection>
        {/* 6d. Latest Insights / Blog */}
        <LazySection minHeight="400px">
          <HomepageBlog />
        </LazySection>
        {/* 6e. Community Signals */}
        <LazySection minHeight="300px">
          <CommunitySignals />
        </LazySection>
        {/* Trust badges before CTA */}
        <div className="py-8 bg-muted/20">
          <div className="container mx-auto px-4">
            <TrustBadges />
          </div>
        </div>
        {/* 7. Choose Your Path CTA */}
        <LazySection minHeight="300px">
          <CTA />
        </LazySection>
        {/* 8. Contact */}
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
