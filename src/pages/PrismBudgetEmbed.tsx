import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import PrismHero from "@/components/prism/PrismHero";
import PrismProblem from "@/components/prism/PrismProblem";
import PrismBenefits from "@/components/prism/PrismBenefits";
import PrismFeatures from "@/components/prism/PrismFeatures";
import PrismComparison from "@/components/prism/PrismComparison";
import PrismPricing from "@/components/prism/PrismPricing";
import PrismTestimonials from "@/components/prism/PrismTestimonials";
import PrismWhyUpgrade from "@/components/prism/PrismWhyUpgrade";
import PrismFAQ from "@/components/prism/PrismFAQ";
import PrismFinalCTA from "@/components/prism/PrismFinalCTA";
import PrismStickyNav from "@/components/prism/PrismStickyNav";

const PrismBudgetEmbed = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Prism Budget App — Your All-in-One Financial Control Center</title>
        <meta name="description" content="Take control of your money, personal life, and business in one place. Prism helps you budget smarter, catch waste, plan with confidence, and manage personal and business finances." />
        <link rel="canonical" href="https://www.coachlyman.com/prism-budget" />
        <meta property="og:title" content="Prism Budget App — Your All-in-One Financial Control Center" />
        <meta property="og:description" content="More than a budgeting app. Track spending, catch waste, organize finances, and manage personal and business money with clarity." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.coachlyman.com/prism-budget" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "Prism Budget App",
          "applicationCategory": "FinanceApplication",
          "operatingSystem": "Web",
          "offers": [
            { "@type": "Offer", "name": "Personal", "price": "12.99", "priceCurrency": "USD", "billingIncrement": "P1M" },
            { "@type": "Offer", "name": "Premium Personal", "price": "19.99", "priceCurrency": "USD", "billingIncrement": "P1M" },
            { "@type": "Offer", "name": "Business Pro", "price": "39.99", "priceCurrency": "USD", "billingIncrement": "P1M" }
          ],
          "description": "All-in-one financial control center for personal and business finances."
        })}</script>
      </Helmet>
      <Header />
      <PrismStickyNav />
      <main className="pt-16">
        <PrismHero />
        <PrismProblem />
        <PrismBenefits />
        <PrismFeatures />
        <PrismComparison />
        <PrismPricing />
        <PrismTestimonials />
        <PrismWhyUpgrade />
        <PrismFAQ />
        <PrismFinalCTA />
      </main>
    </div>
  );
};

export default PrismBudgetEmbed;
