import { Helmet } from "react-helmet-async";
import { ExternalLink, Download } from "lucide-react";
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
import VSLPlayer from "@/components/funnel/VSLPlayer";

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
    iWill: "I choose to master the documentation standards. I'm worthy of every dollar my services earn. I'll leverage compliance checklists and FocusOS™ to eliminate preventable errors.",
  },
];

const FocusedDrivenCompliance = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>FocusOS™ and Compliance Consulting | DODD Agency Support | Dr. Lyman Montgomery</title>
        <meta name="description" content="FocusOS™ and Focused Driven™ Compliance helps DODD and HCBS providers stay audit ready, scale operations, and build sustainable wealth. Consulting by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/focused-driven-compliance" />
        <meta property="og:title" content="FocusOS™ and Compliance Consulting | Structure, Compliance, Sustainable Wealth" />
        <meta property="og:description" content="Tools and consulting that help agency owners pass audits, retain talent, and scale responsibly. Part of the Focused Driven™ Leadership Ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/focused-driven-compliance" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="FocusOS™ and Compliance Consulting | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Protect your license. Protect your people. Compliance consulting for DODD and HCBS providers." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "FocusOS™ and Compliance Consulting",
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
            { "@type": "Question", name: "What is FocusOS™ Compliance?", acceptedAnswer: { "@type": "Answer", text: "FocusOS™ Compliance is a consulting service that helps DODD and HCBS providers stay audit ready, scale operations, and build sustainable wealth." }},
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

      {/* VSL Video Section */}
      <section className="py-12 bg-[hsl(225,30%,10%)]">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-dark-section-foreground text-center mb-6">
              Watch: The 5 Systems Every DODD Provider Needs
            </h2>
            <VSLPlayer
              videoUrl="https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/ai-images/vsl-composed/dodd-5-systems-v5-vsl-final.mp4"
              audioUrl="https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/ai-images/vsl-narrations/dodd-5-systems-v5-narration.mp3"
              className="max-w-3xl mx-auto shadow-2xl"
            />
          </motion.div>
        </div>
      </section>
      <ComplianceServices />

      {/* Light — benefits + who is this for (combined) */}
      <ComplianceBenefits />

      {/* Dark navy — social proof */}
      <ComplianceTestimonials />

      {/* Dark — I WILL framework */}
      <IWillFramework scenarios={complianceScenarios} />

      {/* Dark navy gradient — interactive quiz */}
      <ComplianceReadinessQuiz />

      {/* Free PDF download */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-card border border-accent/20 rounded-2xl p-8 md:p-12 text-center"
          >
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 mb-4">
              <Download className="w-7 h-7 text-accent" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-3">Free Resource</p>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">
              Turning Compliance Fatigue into Confident, Engaged Teams
            </h2>
            <p className="font-body text-muted-foreground mb-6 max-w-xl mx-auto">
              A practical PDF presentation for HR leaders and DODD providers. Download instantly, no email required.
            </p>
            <a
              href="/downloads/Turning-Compliance-Fatigue-into-Confident-Engaged-Teams.pdf"
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-3 rounded-lg font-semibold font-body transition-colors"
            >
              <Download className="w-4 h-4" />
              Download the PDF
            </a>
          </motion.div>
        </div>
      </section>

      {/* FocusOS Portal CTA */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-[hsl(225,30%,15%)] to-[hsl(225,30%,12%)] rounded-2xl p-8 md:p-12 text-center border border-accent/20"
          >
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-dark-section-foreground mb-4">
              FocusOS Portal
            </h2>
            <p className="text-dark-section-foreground/70 mb-6 max-w-xl mx-auto font-body">
              Access professional HR tools, compliance resources, and workforce management solutions through our dedicated FocusOS portal.
            </p>
            <a
              href="https://www.focusosapp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-3 rounded-lg font-semibold font-body transition-colors"
            >
              Visit FocusOSApp.com
              <ExternalLink className="w-4 h-4" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Light ecosystem + dark CTA with visible bg */}
      <ComplianceCTA />

      <Footer />
    </div>
  );
};

export default FocusedDrivenCompliance;
