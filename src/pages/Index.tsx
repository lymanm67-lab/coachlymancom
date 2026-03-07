import { useEffect, lazy } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import SocialProofBar from "@/components/SocialProofBar";
import LazySection from "@/components/LazySection";
import StickyMobileCTA from "@/components/StickyMobileCTA";
import ExitIntentPopup from "@/components/ExitIntentPopup";

// Lazy-load below-the-fold sections
const Ecosystem = lazy(() => import("@/components/Ecosystem"));
const ClientLogos = lazy(() => import("@/components/ClientLogos"));
const IWillFramework = lazy(() => import("@/components/coaching/IWillFramework"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const About = lazy(() => import("@/components/About"));
const CTA = lazy(() => import("@/components/CTA"));
const ContactForm = lazy(() => import("@/components/ContactForm"));
const Footer = lazy(() => import("@/components/Footer"));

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
        {/* 1. Hero */}
        <Hero />
        {/* 2. Bold social proof bar */}
        <SocialProofBar />
        {/* 3. Three Pathways / Ecosystem */}
        <LazySection minHeight="300px">
          <Ecosystem />
        </LazySection>
        {/* 3b. Client Logos */}
        <LazySection minHeight="120px">
          <ClientLogos />
        </LazySection>
        {/* 4. From I CAN'T to I WILL Framework */}
        <LazySection minHeight="400px">
          <IWillFramework compact />
        </LazySection>
        {/* 5. About / Authority */}
        <LazySection minHeight="400px">
          <About />
        </LazySection>
        {/* 5. Video Testimonials (hero section) */}
        <LazySection minHeight="500px">
          <Testimonials />
        </LazySection>
        {/* 6. Choose Your Path CTA */}
        <LazySection minHeight="300px">
          <CTA />
        </LazySection>
        {/* 7. Contact */}
        <LazySection minHeight="400px">
          <ContactForm />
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
