import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import PrismHero from "@/components/prism/PrismHero";
import PrismProblemReinforcement from "@/components/prism/PrismProblemReinforcement";
import PrismProblem from "@/components/prism/PrismProblem";
import PrismBenefits from "@/components/prism/PrismBenefits";
import PrismFeatures from "@/components/prism/PrismFeatures";
import PrismComparison from "@/components/prism/PrismComparison";
import PrismTestimonials from "@/components/prism/PrismTestimonials";
import PrismWhyUpgrade from "@/components/prism/PrismWhyUpgrade";
import PrismGuarantee from "@/components/prism/PrismGuarantee";
import PrismPricing from "@/components/prism/PrismPricing";
import PrismFAQ from "@/components/prism/PrismFAQ";
import PrismFinalCTA from "@/components/prism/PrismFinalCTA";
import PrismStickyNav from "@/components/prism/PrismStickyNav";

const PrismBudgetEmbed = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Prism Financial Control System — See, Understand, and Control Your Money</title>
        <meta name="description" content="Stop guessing where your money goes. Prism gives entrepreneurs complete visibility and control over personal and business finances. Eliminate waste, plan with confidence, and make smarter decisions." />
        <link rel="canonical" href="https://www.coachlyman.com/prism-budget" />
        <meta property="og:title" content="Prism Financial Control System — Take Control of Your Money" />
        <meta property="og:description" content="Complete visibility and control over your personal and business finances. Stop guessing, eliminate waste, and make confident financial decisions." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.coachlyman.com/prism-budget" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "Prism Financial Control System",
          "applicationCategory": "FinanceApplication",
          "operatingSystem": "Web",
          "offers": [
            { "@type": "Offer", "name": "Personal", "price": "12.99", "priceCurrency": "USD", "billingIncrement": "P1M" },
            { "@type": "Offer", "name": "Premium Personal", "price": "19.99", "priceCurrency": "USD", "billingIncrement": "P1M" },
            { "@type": "Offer", "name": "Business Pro", "price": "39.99", "priceCurrency": "USD", "billingIncrement": "P1M" }
          ],
          "description": "Financial control system that gives entrepreneurs complete visibility over personal and business finances."
        })}</script>
      </Helmet>
      <Header />
      <PrismStickyNav />
      <main className="pt-16">
        <PrismHero />
        <PrismProblemReinforcement />
        <PrismProblem />
        <PrismBenefits />
        <PrismFeatures />
        <PrismComparison />
        <PrismTestimonials />
        <PrismWhyUpgrade />
        <PrismGuarantee />
        <PrismPricing />
        <PrismFAQ />
        <PrismFinalCTA />
      </main>
    </div>
  );
};

export default PrismBudgetEmbed;
