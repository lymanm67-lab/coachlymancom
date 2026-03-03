import { useEffect, lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ScrollReveal from "@/components/ScrollReveal";

// Lazy-load below-the-fold sections to reduce initial bundle
const Ecosystem = lazy(() => import("@/components/Ecosystem"));
const Pathways = lazy(() => import("@/components/Pathways"));
const BridgeStatement = lazy(() => import("@/components/BridgeStatement"));
const About = lazy(() => import("@/components/About"));
const Speaking = lazy(() => import("@/components/Speaking"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const ContactForm = lazy(() => import("@/components/ContactForm"));
const LeadMagnet = lazy(() => import("@/components/LeadMagnet"));
const CTA = lazy(() => import("@/components/CTA"));
const Footer = lazy(() => import("@/components/Footer"));
const PressMedia = lazy(() => import("@/components/PressMedia"));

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
        <title>Dr. Lyman Montgomery | Focused Driven Leadership Ecosystem</title>
        <meta name="description" content="CoachLyman.com is the leadership portal of Dr. Lyman Montgomery — connecting Sacred Greeks, Focused Driven Coaching, and FocusOS Compliance into one unified ecosystem for faith driven leaders." />
        <link rel="canonical" href="https://www.coachlyman.com/" />
        <meta property="og:title" content="Dr. Lyman Montgomery | Focused Driven Leadership Ecosystem" />
        <meta property="og:description" content="Clarity for your calling. Systems for your mission. Explore Sacred Greeks, Focused Driven Coaching at focuseddriven.com, and FocusOS Compliance — one leadership ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Dr. Lyman Montgomery | Focused Driven Leadership Ecosystem" />
        <meta name="twitter:description" content="One portal. Three pathways. Sacred Greeks, Focused Driven Coaching, and FocusOS Compliance by Dr. Lyman Montgomery." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": "https://coachlyman.com/#organization",
                "name": "Focused Driven Leadership Ecosystem",
                "url": "https://coachlyman.com",
                "logo": "https://coachlyman.com/favicon.png",
                "description": "A unified leadership ecosystem connecting Sacred Greeks, Focused Driven Coaching, and FocusOS Compliance — led by Dr. Lyman Montgomery.",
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
                  "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850"
                ]
              },
              {
                "@type": "Person",
                "@id": "https://coachlyman.com/#person",
                "name": "Dr. Lyman A. Montgomery",
                "url": "https://coachlyman.com",
                "jobTitle": "Leadership Coach, Compliance Consultant, Author",
                "description": "Dr. Lyman Montgomery equips mission driven leaders to align faith, identity, and purpose while building compliant, scalable organizations.",
                "image": "https://coachlyman.com/og-image.jpg",
                "sameAs": [
                  "https://www.linkedin.com/in/coachlyman",
                  "https://www.instagram.com/coachlyman",
                  "https://www.youtube.com/@coachlyman",
                  "https://medium.com/@Lymanmontgomery",
                  "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443",
                  "https://www.sacredgreekslife.com",
                  "https://greekuniversity.org/lyman/",
                  "https://www.imdb.com/name/nm16698372/"
                ],
                "worksFor": { "@id": "https://coachlyman.com/#organization" }
              },
              {
                "@type": "WebSite",
                "@id": "https://coachlyman.com/#website",
                "name": "CoachLyman.com",
                "url": "https://coachlyman.com",
                "publisher": { "@id": "https://coachlyman.com/#organization" },
                "description": "Clarity for your calling. Systems for your mission. One unified leadership ecosystem by Dr. Lyman Montgomery."
              }
            ]
          }
        `}</script>
      </Helmet>
      <Header />
      <main id="main-content" role="main">
      <Hero />
      <Suspense fallback={<div className="min-h-[200px]" />}>
      <ScrollReveal>
        <Ecosystem />
      </ScrollReveal>
      <ScrollReveal direction="left" delay={0.1}>
        <Pathways />
      </ScrollReveal>
      <ScrollReveal direction="none">
        <BridgeStatement />
      </ScrollReveal>
      <ScrollReveal direction="right" delay={0.1}>
        <About />
      </ScrollReveal>
      <ScrollReveal>
        <Speaking />
      </ScrollReveal>
      <ScrollReveal direction="left">
        <Testimonials />
      </ScrollReveal>
      <ScrollReveal>
        <LeadMagnet />
      </ScrollReveal>
      <ScrollReveal>
        <PressMedia />
      </ScrollReveal>
      <ScrollReveal>
        <ContactForm />
      </ScrollReveal>
      <ScrollReveal direction="none">
        <CTA />
      </ScrollReveal>
      </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default Index;
