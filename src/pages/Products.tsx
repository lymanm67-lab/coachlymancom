import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Check, Calendar, Star, Shield, Target, Zap, BookOpen, Users, Award, Sparkles, ShieldCheck, Heart, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const SITE_URL = "https://coachlyman.com";
const CALENDLY_URL = "https://calendly.com/coachlyman";

interface Product {
  name: string;
  price: string;
  originalPrice?: string;
  description: string;
  features: string[];
  cta: string;
  link: string;
  pillar: "coaching" | "compliance" | "faith" | "all";
  badge?: string;
  popular?: boolean;
  free?: boolean;
}

const FREE_RESOURCES: Product[] = [
  {
    name: "🎁 Free Clarity Checklist",
    price: "FREE",
    description: "A quick-start checklist to clarify your goals, identify blind spots, and build momentum — delivered instantly to your inbox.",
    features: ["Instant PDF download", "Goal clarity framework", "Action step template", "Print-friendly format"],
    cta: "Download Free",
    link: "/free-guide",
    pillar: "all",
    free: true,
    badge: "Lead Magnet",
  },
  {
    name: "Pathway Quiz",
    price: "FREE",
    description: "Discover which growth pathway fits you best — Coaching, Compliance, or Faith-based Leadership — in under 2 minutes.",
    features: ["Personalized recommendation", "Curated resource list", "Custom learning path", "Takes 2 minutes"],
    cta: "Take the Quiz",
    link: "/start-here",
    pillar: "all",
    free: true,
  },
  {
    name: "Compliance Scorecard",
    price: "FREE",
    description: "Assess your DODD agency's compliance readiness with this interactive scorecard. Get your risk level instantly.",
    features: ["Interactive assessment", "Instant risk score", "Category breakdown", "Actionable recommendations"],
    cta: "Check Your Score",
    link: "/compliance-scorecard",
    pillar: "compliance",
    free: true,
  },
  {
    name: "Free Strategy Call",
    price: "FREE",
    description: "A no-pressure conversation with Dr. Montgomery to map out your next steps — whether you buy anything or not.",
    features: ["30-minute session", "Personalized roadmap", "No obligation", "Expert guidance"],
    cta: "Book Your Call",
    link: "/strategy-call",
    pillar: "all",
    free: true,
    badge: "Most Popular",
  },
];

const DIGITAL_PRODUCTS: Product[] = [
  {
    name: "Ad Launch Playbook™",
    price: "$17",
    originalPrice: "$47",
    description: "Printable step-by-step setup cards for launching live Meta, Google & LinkedIn ad campaigns.",
    features: ["23 platform-specific cards", "Pre-filled from simulator data", "Printable checklist format", "Pro tips at every step"],
    cta: "Get Instant Access",
    link: "/ad-launch-playbook",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "Focused Driven Ad Blueprint™",
    price: "$37",
    description: "The conversion-centric ad framework that turns clicks into clients with proven targeting and copy strategies.",
    features: ["Complete ad framework", "Targeting playbook", "Copy templates", "ROI tracking system"],
    cta: "Get the Blueprint",
    link: "/funnel/focused-driven-ad-blueprint",
    pillar: "coaching",
  },
  {
    name: "Ad Campaign Simulator™",
    price: "$37",
    description: "Practice, build, and audit ad campaigns in a safe environment before spending a dollar on live ads.",
    features: ["3 platform simulators", "Practice, Build & Audit modes", "Campaign scorecard", "Export build sheets"],
    cta: "Start Simulating",
    link: "/funnel/ad-campaign-simulator",
    pillar: "coaching",
    popular: true,
  },
  {
    name: "From Bad Credit to Booming Business™",
    price: "$47",
    description: "DIY credit repair and business fundability system to build the financial foundation your business needs.",
    features: ["Credit repair playbook", "Business fundability guide", "Funding strategies", "Step-by-step templates"],
    cta: "Fix Your Credit",
    link: "/funnel/focusos-capital-credit-funding",
    pillar: "coaching",
  },
  {
    name: "FOCUS Six Sigma™ Starter",
    price: "$47",
    description: "Operational waste elimination using Six Sigma principles adapted for small businesses and agencies.",
    features: ["Waste identification tools", "Process optimization maps", "Efficiency scorecards", "Implementation guides"],
    cta: "Eliminate Waste",
    link: "/funnel/focus-six-sigma",
    pillar: "compliance",
  },
];

const MEMBERSHIP: Product = {
  name: "Focused Driven Community",
  price: "$27/mo",
  description: "Join a community of growth-minded leaders. Access courses, tools, live sessions, and peer accountability.",
  features: [
    "All digital courses included",
    "Monthly live coaching calls",
    "Private community access",
    "Leadership tools & apps",
    "Exclusive events & workshops",
    "Peer accountability groups",
  ],
  cta: "Join the Community",
  link: "/membership",
  pillar: "all",
  popular: true,
};

const PREMIUM_SERVICES: Product[] = [
  {
    name: "1:1 Executive Coaching",
    price: "Custom",
    description: "Personalized coaching with Dr. Lyman Montgomery for entrepreneurs ready to scale with clarity and purpose.",
    features: [
      "Bi-weekly 1:1 coaching sessions",
      "I WILL Framework™ implementation",
      "Custom growth roadmap",
      "Unlimited Voxer/text support",
      "Quarterly business reviews",
    ],
    cta: "Book a Strategy Call",
    link: "/strategy-call",
    pillar: "coaching",
    badge: "Most Impactful",
  },
  {
    name: "DODD Compliance Consulting",
    price: "Custom",
    description: "Audit-ready compliance systems for DODD agency owners. Zero-citation track record.",
    features: [
      "Full compliance audit",
      "Policy & procedure buildout",
      "Staff training programs",
      "Ongoing compliance monitoring",
      "Citation prevention system",
    ],
    cta: "Book a Strategy Call",
    link: "/strategy-call",
    pillar: "compliance",
  },
  {
    name: "Speaking & Workshops",
    price: "Custom",
    description: "Keynotes, workshops, and training sessions for organizations, churches, and conferences.",
    features: [
      "Customized presentations",
      "Interactive workshops",
      "Framework-based content",
      "Follow-up resources",
      "Virtual or in-person",
    ],
    cta: "Inquire About Speaking",
    link: "/strategy-call",
    pillar: "all",
  },
];

const PILLAR_COLORS = {
  coaching: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  compliance: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  faith: "bg-rose-500/10 text-rose-600 border-rose-500/30",
  all: "bg-primary/10 text-primary border-primary/30",
};

const PILLAR_LABELS = {
  coaching: "Coaching",
  compliance: "Compliance",
  faith: "Faith",
  all: "All Pillars",
};

function ProductCard({ product }: { product: Product }) {
  const isExternal = product.link.startsWith("http");
  const isStrategyCall = product.link === "/strategy-call";

  return (
    <motion.div variants={fadeUp}>
      <Card className={`h-full flex flex-col transition-all hover:shadow-lg ${product.popular ? "border-accent/40 ring-1 ring-accent/20" : "border-border/50"}`}>
        {product.popular && (
          <div className="bg-accent text-accent-foreground text-center text-xs font-semibold py-1.5 font-body">
            ⭐ Most Popular
          </div>
        )}
        <CardContent className="p-6 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-3">
            <Badge variant="outline" className={`text-[10px] ${PILLAR_COLORS[product.pillar]}`}>
              {PILLAR_LABELS[product.pillar]}
            </Badge>
            {product.badge && (
              <Badge className="bg-accent/10 text-accent border-accent/30 text-[10px]">
                {product.badge}
              </Badge>
            )}
          </div>

          <h3 className="font-heading text-lg font-bold mb-1">{product.name}</h3>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-heading text-2xl font-bold text-accent">{product.price}</span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">{product.originalPrice}</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground font-body mb-4 flex-grow">{product.description}</p>

          <div className="space-y-2 mb-6">
            {product.features.map((f) => (
              <div key={f} className="flex items-start gap-2 text-xs font-body">
                <Check className="w-3.5 h-3.5 text-accent flex-shrink-0 mt-0.5" />
                <span>{f}</span>
              </div>
            ))}
          </div>

          <div className="mt-auto">
            {isStrategyCall ? (
              <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="block">
                <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-1.5" size="lg">
                  <Calendar className="w-4 h-4" />
                  {product.cta}
                </Button>
              </a>
            ) : (
              <Link to={product.link}>
                <Button
                  variant={product.free ? "outline" : "default"}
                  className={product.free
                    ? "w-full font-semibold gap-1.5 border-accent text-accent hover:bg-accent hover:text-accent-foreground"
                    : "w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-1.5"}
                  size="lg"
                >
                  {product.free && <Gift className="w-4 h-4" />}
                  {product.cta}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

const Products = () => {
  const [activeTab, setActiveTab] = useState("all");

  const filteredFree = activeTab === "all"
    ? FREE_RESOURCES
    : FREE_RESOURCES.filter(p => p.pillar === activeTab || p.pillar === "all");

  const filteredDigital = activeTab === "all"
    ? DIGITAL_PRODUCTS
    : DIGITAL_PRODUCTS.filter(p => p.pillar === activeTab || p.pillar === "all");

  const filteredPremium = activeTab === "all"
    ? PREMIUM_SERVICES
    : PREMIUM_SERVICES.filter(p => p.pillar === activeTab || p.pillar === "all");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Products & Services — Dr. Lyman Montgomery",
    description: "Digital products, membership, and premium coaching services for entrepreneurs, agency owners, and faith leaders.",
    url: `${SITE_URL}/products`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: DIGITAL_PRODUCTS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Product",
          name: p.name,
          description: p.description,
          offers: {
            "@type": "Offer",
            price: p.price.replace("$", ""),
            priceCurrency: "USD",
          },
        },
      })),
    },
  };

  return (
    <>
      <Helmet>
        <title>Products & Services | Dr. Lyman Montgomery — Coaching, Courses & Tools</title>
        <meta name="description" content="Explore Dr. Lyman Montgomery's full catalog: digital products, community membership, 1:1 coaching, compliance consulting, and speaking engagements." />
        <link rel="canonical" href={`${SITE_URL}/products`} />
        <meta property="og:title" content="Products & Services | Dr. Lyman Montgomery" />
        <meta property="og:description" content="Digital products, membership, and premium services for entrepreneurs, agency owners, and faith leaders." />
        <meta property="og:url" content={`${SITE_URL}/products`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <Header />

      {/* Hero */}
      <section className="relative min-h-[50vh] flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-60" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center">
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full mx-auto" />
            <motion.p variants={fadeUp} className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
              Invest in Your Transformation
            </motion.p>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              Products & Services
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-white/80 font-body max-w-xl mx-auto">
              From self-paced digital tools to personalized premium coaching — find the right level of support for where you are right now.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex justify-center mb-10">
              <TabsList className="grid grid-cols-4 w-full max-w-md">
                <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                <TabsTrigger value="coaching" className="text-xs">Coaching</TabsTrigger>
                <TabsTrigger value="compliance" className="text-xs">Compliance</TabsTrigger>
                <TabsTrigger value="faith" className="text-xs">Faith</TabsTrigger>
              </TabsList>
            </div>

            {/* Free Resources */}
            {filteredFree.length > 0 && (
              <div className="mb-16">
                <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                  <motion.div variants={fadeUp} className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                      <Gift className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <h2 className="font-heading text-2xl font-bold">Free Resources</h2>
                      <p className="text-sm text-muted-foreground font-body">Try before you buy — no credit card required</p>
                    </div>
                  </motion.div>
                  <motion.p variants={fadeUp} className="text-xs text-muted-foreground font-body mb-6 ml-[52px]">
                    Start here to experience the quality of our frameworks and tools at zero risk.
                  </motion.p>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredFree.map((p) => (
                      <ProductCard key={p.name} product={p} />
                    ))}
                  </div>
                </motion.div>
              </div>
            )}

            {/* Digital Products */}
            <div className="mb-16">
              <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <motion.div variants={fadeUp} className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h2 className="font-heading text-2xl font-bold">Digital Products</h2>
                    <p className="text-sm text-muted-foreground font-body">Quick-win resources you can use today</p>
                  </div>
                </motion.div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDigital.map((p) => (
                    <ProductCard key={p.name} product={p} />
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Membership */}
            {(activeTab === "all" || activeTab === "coaching") && (
              <div className="mb-16">
                <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                  <motion.div variants={fadeUp} className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <h2 className="font-heading text-2xl font-bold">Membership</h2>
                      <p className="text-sm text-muted-foreground font-body">Ongoing growth & community access</p>
                    </div>
                  </motion.div>
                  <div className="max-w-lg mx-auto">
                    <ProductCard product={MEMBERSHIP} />
                  </div>
                </motion.div>
              </div>
            )}

            {/* Premium Services */}
            <div className="mb-16">
              <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <motion.div variants={fadeUp} className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <Award className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h2 className="font-heading text-2xl font-bold">Premium Services</h2>
                    <p className="text-sm text-muted-foreground font-body">Personalized transformation & expert guidance</p>
                  </div>
                </motion.div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPremium.map((p) => (
                    <ProductCard key={p.name} product={p} />
                  ))}
                </div>
              </motion.div>
            </div>
          </Tabs>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-12 px-4 bg-muted/30 border-y border-border">
        <div className="container mx-auto max-w-4xl">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center">
            <motion.h2 variants={fadeUp} className="font-heading text-2xl font-bold mb-8">
              Why Leaders Trust Dr. Montgomery
            </motion.h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: Users, label: "600+", sub: "Leaders Served" },
                { icon: Star, label: "4.9/5", sub: "Average Rating" },
                { icon: Shield, label: "Zero", sub: "Citation Track Record" },
                { icon: Award, label: "15+", sub: "Years Experience" },
              ].map(({ icon: Icon, label, sub }) => (
                <motion.div key={sub} variants={fadeUp} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-2">
                    <Icon className="w-6 h-6 text-accent" />
                  </div>
                  <p className="font-heading text-2xl font-bold">{label}</p>
                  <p className="text-xs text-muted-foreground font-body">{sub}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4" style={{ background: "var(--gradient-dark)" }}>
        <div className="container mx-auto max-w-2xl text-center">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold text-white mb-4">
              Not Sure Where to Start?
            </motion.h2>
            <motion.p variants={fadeUp} className="text-white/70 font-body mb-8">
              Book a free strategy call and let's map out the right path for your goals. No pressure, just clarity.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold h-12 px-8 gap-2" size="lg">
                  <Calendar className="w-4 h-4" />
                  Book a Free Strategy Call
                </Button>
              </a>
              <Link to="/start-here">
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 h-12 px-8 gap-2" size="lg">
                  <Sparkles className="w-4 h-4" />
                  Take the Pathway Quiz
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Products;
