import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import ComplianceHero from "@/components/compliance/ComplianceHero";
import ComplianceServices from "@/components/compliance/ComplianceServices";
import ComplianceBenefits from "@/components/compliance/ComplianceBenefits";
import ComplianceCTA from "@/components/compliance/ComplianceCTA";
import ScrollReveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import YouTubeVideoSection from "@/components/YouTubeVideoSection";

const complianceVideos = [
  { id: "dQw4w9WgXcQ", title: "DODD Compliance Essentials" },
  { id: "dQw4w9WgXcQ", title: "Audit Preparation Walkthrough" },
  { id: "dQw4w9WgXcQ", title: "Building a Scalable Agency" },
];

const FocusedDrivenCompliance = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>FocusOS and Compliance Consulting | DODD Agency Support | Dr. Lyman Montgomery</title>
        <meta name="description" content="FocusOS and Focused Driven Compliance helps DODD and HCBS providers stay audit ready, scale operations, and build sustainable wealth. Consulting by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/focused-driven-compliance" />
        <meta property="og:title" content="FocusOS and Compliance Consulting | Structure, Compliance, Sustainable Wealth" />
        <meta property="og:description" content="Tools and consulting that help agency owners pass audits, retain talent, and scale responsibly. Part of the Focused Driven Leadership Ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/focused-driven-compliance" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="FocusOS and Compliance Consulting | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Protect your license. Protect your people. Compliance consulting for DODD and HCBS providers." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "FocusOS and Compliance Consulting",
          provider: {
            "@type": "Person",
            name: "Dr. Lyman A. Montgomery",
            url: "https://coachlyman.com",
            sameAs: [
              "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
              "https://gcplearning.com/control/speakerprofile?speaker_id=62344"
            ]
          },
          url: "https://coachlyman.com/focused-driven-compliance"
        })}</script>
      </Helmet>
      <Header />
      <EcosystemBanner currentPage="compliance" />
      <ComplianceHero />

      {/* Stats bar */}
      <section className="py-12 border-y border-border/50 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <AnimatedCounter target={100} suffix="%" label="Audit Pass Rate" />
            <AnimatedCounter target={50} suffix="+" label="Agencies Served" />
            <AnimatedCounter target={5} suffix="S" label="Growth Framework" />
            <AnimatedCounter target={24} suffix="/7" label="Compliance Support" />
          </div>
        </div>
      </section>

      <ScrollReveal>
        <ComplianceServices />
      </ScrollReveal>
      <ScrollReveal direction="left">
        <ComplianceBenefits />
      </ScrollReveal>
      <YouTubeVideoSection
        heading="Compliance & Performance Videos"
        subtitle="Training videos on audits, agency operations, and sustainable growth."
        videos={complianceVideos}
      />
      <ScrollReveal direction="none">
        <ComplianceCTA />
      </ScrollReveal>
      <Footer />
    </div>
  );
};

export default FocusedDrivenCompliance;
