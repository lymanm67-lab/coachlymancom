import { Helmet } from "react-helmet-async";
import { ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ComplianceHero from "@/components/compliance/ComplianceHero";
import ComplianceServices from "@/components/compliance/ComplianceServices";
import ComplianceBenefits from "@/components/compliance/ComplianceBenefits";
import ComplianceCTA from "@/components/compliance/ComplianceCTA";
import ComplianceReadinessQuiz from "@/components/compliance/ComplianceReadinessQuiz";
import ComplianceTestimonials from "@/components/compliance/ComplianceTestimonials";
import IWillFramework, { type Scenario } from "@/components/coaching/IWillFramework";

const complianceScenarios: Scenario[] = [
  {
    title: "Agency owner notified of surprise audit",
    situation: "Ohio DODD just scheduled an unannounced audit for next week. Your incident reports are inconsistent and your staff training logs have gaps.",
    iCant: "I'll wait and see what they flag. Maybe they won't look too closely. I can't afford to fix everything right now.",
    iWill: "I choose to act now — I'll pull my team together today for a gap review. I deserve to run a compliant agency. I'll leverage expert support to prioritize the highest-risk areas first.",
  },
  {
    title: "HR director facing high staff turnover",
    situation: "Your HCBS agency has lost 40% of direct support professionals in the past year. Exit interviews point to burnout, unclear policies, and lack of training.",
    iCant: "Good staff are impossible to find. I can't change the industry. Training costs too much when people keep leaving anyway.",
    iWill: "I choose to build a retention-first culture. My team deserves clear policies and growth paths. I'll leverage compliance frameworks to create structured onboarding and accountability systems.",
  },
  {
    title: "Provider struggling with Medicaid documentation",
    situation: "Your billing team keeps getting claims rejected due to documentation errors. Revenue is down 15% and you're falling behind on payroll.",
    iCant: "The system is too complicated. I need to hire a billing specialist I can't afford. Maybe I should just accept lower reimbursement rates.",
    iWill: "I choose to master the documentation standards. I'm worthy of every dollar my services earn. I'll leverage compliance checklists and FocusOS to eliminate preventable errors.",
  },
];

const FocusedDrivenCompliance = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>FocusOS and Compliance Consulting | DODD Agency Support | Dr. Lyman Montgomery</title>
        <meta name="description" content="FocusOS and Focused Driven Compliance helps DODD and HCBS providers stay audit ready, scale operations, and build sustainable wealth. Consulting by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/focused-driven-compliance" />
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
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            { "@type": "Question", name: "What is FocusOS Compliance?", acceptedAnswer: { "@type": "Answer", text: "FocusOS Compliance is a consulting service that helps DODD and HCBS providers stay audit ready, scale operations, and build sustainable wealth." }},
            { "@type": "Question", name: "How quickly can we become audit ready?", acceptedAnswer: { "@type": "Answer", text: "Most agencies achieve audit readiness within 90 days through our Compliance Power Day and follow-up support programs." }},
            { "@type": "Question", name: "Do you work with agencies outside Ohio?", acceptedAnswer: { "@type": "Answer", text: "Yes, while our core expertise is in Ohio DODD compliance, we serve HCBS providers and agencies nationwide with compliance frameworks that adapt to state-specific requirements." }},
          ]
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Compliance" }]} />
      <EcosystemBanner currentPage="compliance" />

      {/* Dark hero with visible background */}
      <ComplianceHero />

      {/* Dark navy — vibrant service cards */}
      <ComplianceServices />

      {/* Light — benefits + who is this for (combined) */}
      <ComplianceBenefits />

      {/* Dark navy — social proof */}
      <ComplianceTestimonials />

      {/* Dark — I WILL framework */}
      <IWillFramework scenarios={complianceScenarios} />

      {/* Dark navy gradient — interactive quiz */}
      <ComplianceReadinessQuiz />

      {/* Light ecosystem + dark CTA with visible bg */}
      <ComplianceCTA />

      <Footer />
    </div>
  );
};

export default FocusedDrivenCompliance;
