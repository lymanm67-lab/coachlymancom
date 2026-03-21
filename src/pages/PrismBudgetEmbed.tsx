import { Helmet } from "react-helmet-async";
import PrismFunnelHero from "@/components/prism/PrismFunnelHero";
import PrismProblemReinforcement from "@/components/prism/PrismProblemReinforcement";
import PrismProblem from "@/components/prism/PrismProblem";
import PrismBenefits from "@/components/prism/PrismBenefits";
import PrismTestimonials from "@/components/prism/PrismTestimonials";
import PrismValueStack from "@/components/prism/PrismValueStack";
import PrismGuarantee from "@/components/prism/PrismGuarantee";
import PrismPricing from "@/components/prism/PrismPricing";
import PrismFAQ from "@/components/prism/PrismFAQ";
import PrismFinalUrgency from "@/components/prism/PrismFinalUrgency";
import PrismStickyNav from "@/components/prism/PrismStickyNav";
import prismLogo from "@/assets/prism/prism-logo.png";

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

      {/* Minimal logo-only header */}
      <header className="bg-[hsl(220_25%_8%)] border-b border-[hsl(220_20%_15%)] py-3 px-4">
        <div className="container mx-auto flex items-center justify-center">
          <div className="flex items-center gap-2.5">
            <img src={prismLogo} alt="Prism" className="w-8 h-8" />
            <span className="text-white font-semibold text-sm tracking-wide">Prism Financial Control System</span>
          </div>
        </div>
      </header>

      <PrismStickyNav />

      <main>
        {/* 1. Hero with inline checkout */}
        <PrismFunnelHero />
        {/* 2. Financial Blind Spot — pain reinforcement */}
        <PrismProblemReinforcement />
        {/* 3. What Prism Gives You — outcomes */}
        <PrismProblem />
        {/* 4. Recovery proof */}
        <PrismBenefits />
        {/* 5. Social proof — 3 strongest testimonials */}
        <PrismTestimonials />
        {/* 6. Value stack — scannable */}
        <PrismValueStack />
        {/* 7. Guarantee */}
        <PrismGuarantee />
        {/* 8. Pricing */}
        <PrismPricing />
        {/* 9. FAQ (compressed) */}
        <PrismFAQ />
        {/* 10. Final urgency CTA */}
        <PrismFinalUrgency />
      </main>

      {/* Minimal legal footer */}
      <footer className="bg-[hsl(220_25%_8%)] border-t border-[hsl(220_20%_15%)] py-4 px-4 text-center">
        <p className="text-xs text-[hsl(220_15%_45%)]">
          © {new Date().getFullYear()} Prism Financial Control System. All rights reserved. · <a href="/privacy-policy" className="underline hover:text-[hsl(220_15%_65%)]">Privacy</a> · <a href="/terms-of-service" className="underline hover:text-[hsl(220_15%_65%)]">Terms</a>
        </p>
      </footer>
    </div>
  );
};

export default PrismBudgetEmbed;
