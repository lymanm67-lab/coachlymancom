import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import InlineROICalculator from "@/components/InlineROICalculator";
import { Button } from "@/components/ui/button";
import { Check, Star, ArrowRight, Zap, Crown, Building2 } from "lucide-react";
import { Link } from "react-router-dom";

const tiers = [
  {
    name: "Explorer",
    subtitle: "Free",
    price: "$0",
    period: "forever",
    description: "Start building rejection resilience and explore the ecosystem at no cost.",
    icon: <Zap className="w-6 h-6" />,
    color: "border-border",
    buttonVariant: "outline" as const,
    buttonText: "Get Started Free",
    buttonLink: "/rejection-advantage",
    features: [
      "Rejection Advantage™ Assessment",
      "Daily Courage Loop (3 free missions)",
      "Rejection Journal (5 entries)",
      "Community access (read-only)",
      "1 free eBook download",
      "Blog & podcast access",
      "Leadership Assessment",
    ],
  },
  {
    name: "Pro Leader",
    subtitle: "Most Popular",
    price: "$97",
    period: "/month",
    description: "Full access to coaching tools, all interactive features, and the complete Rejection Advantage platform.",
    icon: <Crown className="w-6 h-6" />,
    color: "border-accent",
    popular: true,
    buttonVariant: "default" as const,
    buttonText: "Start Pro Trial",
    buttonLink: "/network/membership",
    features: [
      "Everything in Explorer, plus:",
      "Unlimited Rejection Journal",
      "100 Rejections Challenge",
      "Shield AI Coach (unlimited)",
      "Rejection Simulator",
      "Shattered Masks Assessment",
      "Full Audio Wisdom Library",
      "Community posting & engagement",
      "Courage Leaderboard",
      "Milestone Certificates",
      "Priority email support",
      "All eBooks & guides",
    ],
  },
  {
    name: "Enterprise",
    subtitle: "For Teams",
    price: "Custom",
    period: "",
    description: "White-glove onboarding, team dashboards, compliance training, and 1-on-1 executive coaching.",
    icon: <Building2 className="w-6 h-6" />,
    color: "border-secondary",
    buttonVariant: "outline" as const,
    buttonText: "Book a Strategy Call",
    buttonLink: "/strategy-call",
    features: [
      "Everything in Pro Leader, plus:",
      "Dedicated account manager",
      "Team compliance dashboard (FocusOS™)",
      "Custom DODD training modules",
      "1-on-1 executive coaching sessions",
      "Sacred Greeks™ group workshops",
      "Private community workspace",
      "Custom ROI reporting",
      "API access & integrations",
      "SLA & priority support",
    ],
  },
];

const Pricing = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Plans & Pricing | Coach Lyman Montgomery</title>
      <meta name="description" content="Compare Coach Lyman's leadership development plans. Free Explorer tier, Pro Leader coaching access, and Enterprise team solutions with custom pricing." />
      <link rel="canonical" href="https://www.coachlyman.com/pricing" />
      <meta property="og:title" content="Plans & Pricing | Coach Lyman Montgomery" />
      <meta property="og:description" content="Compare Coach Lyman's leadership development plans. Free Explorer, Pro Leader, and Enterprise tiers." />
      <meta property="og:url" content="https://www.coachlyman.com/pricing" />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="https://www.coachlyman.com/og-image.jpg" />
      <link rel="canonical" href="https://www.coachlyman.com/pricing" />
      <script type="application/ld+json">{`
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Plans & Pricing",
          "description": "Leadership development plans from Coach Lyman Montgomery. Free, Pro, and Enterprise tiers.",
          "url": "https://www.coachlyman.com/pricing",
          "mainEntity": {
            "@type": "ItemList",
            "itemListElement": [
              ${tiers.map((t, i) => `{
                "@type": "ListItem",
                "position": ${i + 1},
                "item": {
                  "@type": "Product",
                  "name": "${t.name}",
                  "description": "${t.description}",
                  "offers": {
                    "@type": "Offer",
                    "price": "${t.price === 'Custom' ? '0' : t.price.replace('$', '')}",
                    "priceCurrency": "USD"
                  }
                }
              }`).join(',')}
            ]
          }
        }
      `}</script>
    </Helmet>
    <Header />
    <main className="pt-24 pb-16">
      <div className="container mx-auto px-4">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Pricing" }]} />

        <div className="text-center mb-12 mt-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-2">Simple, Transparent Pricing</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
            Choose Your <span className="text-gradient">Leadership Level</span>
          </h1>
          <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
            From free tools to enterprise coaching — find the right plan for your leadership journey.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative bg-card rounded-2xl border-2 ${tier.color} p-6 md:p-8 flex flex-col ${
                tier.popular ? "md:-translate-y-4 shadow-2xl shadow-accent/10" : "shadow-md"
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs font-bold px-4 py-1 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" /> Most Popular
                </div>
              )}
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 ${
                tier.popular ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"
              }`}>
                {tier.icon}
              </div>
              <h3 className="font-heading text-xl font-bold text-foreground">{tier.name}</h3>
              <div className="flex items-baseline gap-1 mt-2 mb-1">
                <span className="font-heading text-4xl font-bold text-foreground">{tier.price}</span>
                {tier.period && <span className="text-muted-foreground font-body text-sm">{tier.period}</span>}
              </div>
              <p className="text-muted-foreground font-body text-sm mb-6">{tier.description}</p>
              <Button
                asChild
                variant={tier.buttonVariant}
                className={`w-full mb-6 ${tier.popular ? "bg-accent hover:bg-accent/90 text-accent-foreground" : ""}`}
              >
                <Link to={tier.buttonLink}>
                  {tier.buttonText} <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
              <ul className="space-y-3 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm font-body text-foreground/80">
                    <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ROI Calculator */}
        <div className="max-w-4xl mx-auto mt-16 mb-16">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-2">See the Numbers</p>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
              What's Your Coaching <span className="text-gradient">ROI?</span>
            </h2>
            <p className="text-muted-foreground font-body mt-2 max-w-lg mx-auto text-sm">
              Adjust the sliders to see your projected return. Most leaders see 5-10× ROI within 12 months.
            </p>
          </div>
          <InlineROICalculator variant="coaching" />
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mt-16">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              { q: "Can I upgrade or downgrade anytime?", a: "Yes. You can change your plan at any time. Upgrades take effect immediately, and downgrades apply at your next billing cycle." },
              { q: "Is there a free trial for Pro Leader?", a: "Yes — you get 14 days of full Pro access when you sign up. No credit card required to start." },
              { q: "What's included in Enterprise?", a: "Enterprise includes everything in Pro plus dedicated coaching, team dashboards, compliance training, and custom integrations. Book a strategy call for a custom quote." },
              { q: "Do you offer refunds?", a: "We offer a 30-day money-back guarantee on all paid plans. If you're not satisfied, contact us for a full refund." },
              { q: "What ROI can I expect from coaching?", a: "The ICF reports a median ROI of 7× for coaching investments. Our clients typically see 3-10× returns through revenue growth, time savings, and reduced turnover within the first year." },
            ].map((faq) => (
              <details key={faq.q} className="bg-card border border-border rounded-xl p-4 group">
                <summary className="font-body font-semibold text-foreground cursor-pointer list-none flex items-center justify-between">
                  {faq.q}
                  <ArrowRight className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="text-muted-foreground font-body text-sm mt-3">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default Pricing;
