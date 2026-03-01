import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import ComplianceHero from "@/components/compliance/ComplianceHero";
import ComplianceServices from "@/components/compliance/ComplianceServices";
import ComplianceBenefits from "@/components/compliance/ComplianceBenefits";
import ComplianceCTA from "@/components/compliance/ComplianceCTA";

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
      <ComplianceServices />
      <ComplianceBenefits />
      <ComplianceCTA />
      <Footer />
    </div>
  );
};

export default FocusedDrivenCompliance;
