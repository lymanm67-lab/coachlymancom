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
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import GiftVaultExitIntent from "@/components/GiftVaultExitIntent";

const SITE_URL = "https://coachlyman.com";
const CALENDLY_URL = "https://koalendar.com/e/meet-with-lyman-montgomery";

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

// Free resources moved to /gifts — Welcome Gift Box

const DIGITAL_PRODUCTS: Product[] = [
  {
    name: "Workflow Office Organization System™",
    price: "$27",
    description: "The practical 5-system method to declutter your workspace and keep work moving — implementable in under one hour.",
    features: ["5-system framework", "Desk workflow zones", "Printable labels & checklists", "Productivity Map™ included"],
    cta: "Explore the System",
    link: "/workflow-office-system",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "Ad Launch Playbook™",
    price: "$17",
    originalPrice: "$47",
    description: "Printable step-by-step setup cards for launching live Meta, Google & LinkedIn ad campaigns.",
    features: ["23 platform-specific cards", "Pre-filled from simulator data", "Printable checklist format", "Pro tips at every step"],
    cta: "Get Instant Access",
    link: "/ad-launch-playbook",
    pillar: "coaching",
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
    pillar: "compliance",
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
  {
    name: "The Story Casting Cheat Sheet™",
    price: "$27",
    description: "Your 7-step roadmap from blank page to published book — covers writing, publishing, and launching on Amazon.",
    features: ["7-phase writing process", "Publishing checklist", "Launch day blueprint", "Amazon formatting guide"],
    cta: "Get the Cheat Sheet",
    link: "/funnel/story-casting-cheat-sheet",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "The 5S Diagnostic Starter™",
    price: "$37",
    description: "Assess your agency's readiness to scale across Structure, Staffing, Systems, Sustainability, and Scale.",
    features: ["5-pillar diagnostic tool", "Bottleneck identifier", "Prioritized action plan", "Growth readiness score"],
    cta: "Run Your Diagnostic",
    link: "/funnel/5s-diagnostic-starter",
    pillar: "compliance",
    badge: "New",
  },
  {
    name: "The Mock Audit Survival Kit™",
    price: "$37",
    description: "The exact pre-audit checklist and documentation templates used to maintain a zero-citation track record.",
    features: ["Complete pre-audit checklist", "Documentation templates", "Staff readiness assessment", "Citation prevention framework"],
    cta: "Get Audit-Ready",
    link: "/funnel/mock-audit-survival-kit",
    pillar: "compliance",
    badge: "New",
  },
  {
    name: "The Monetize Me Starter Map™",
    price: "$27",
    description: "Turn your expertise into your first $5K offer in 5 steps — includes offer creation templates and pricing strategies.",
    features: ["5-step monetization framework", "Offer creation templates", "Pricing strategy guide", "First funnel blueprint"],
    cta: "Map Your Offer",
    link: "/funnel/monetize-me-starter-map",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "The FAST Sales Accelerator™",
    price: "$27",
    description: "5 battle-tested sales scripts and a pipeline tracker that turns conversations into closes.",
    features: ["5 proven sales scripts", "Pipeline tracking system", "Objection handling framework", "Buyer-type strategies"],
    cta: "Accelerate Sales",
    link: "/funnel/fast-sales-accelerator",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "The Speaker Launch Playbook™",
    price: "$27",
    description: "Go from free talks to paid stages in 90 days — craft your signature talk, build your one-sheet, and land bookings.",
    features: ["Signature talk framework", "Speaker one-sheet template", "Booking pitch scripts", "90-day launch calendar"],
    cta: "Launch Your Speaking",
    link: "/funnel/speaker-launch-playbook",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "The Business Audit Blueprint™",
    price: "$37",
    description: "Score your business across 6 pillars — Revenue, Operations, Leadership, Marketing, Systems, and Culture.",
    features: ["6-pillar scoring rubric", "Benchmark comparisons", "Revenue leak identifier", "Prioritized action plan"],
    cta: "Audit Your Business",
    link: "/funnel/business-audit-blueprint",
    pillar: "compliance",
    badge: "New",
  },
  {
    name: "The Clarity Roadmap Workbook™",
    price: "$27",
    description: "Map your revenue, operations, and growth gaps in one sitting with this structured self-assessment workbook.",
    features: ["Revenue stream mapping", "Operational bottleneck finder", "Client experience audit", "30-day implementation plan"],
    cta: "Get Clarity",
    link: "/funnel/clarity-roadmap-workbook",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "The Engagement Pulse Scorecard™",
    price: "$27",
    description: "Measure your team's real engagement across 5 dimensions in under 10 minutes.",
    features: ["5-dimension assessment", "Scoring rubrics", "Benchmark data", "Action recommendations"],
    cta: "Measure Engagement",
    link: "/funnel/engagement-pulse-scorecard",
    pillar: "faith",
    badge: "New",
  },
  {
    name: "The Faith & Fraternity Field Guide™",
    price: "$19",
    description: "A biblical framework to reconcile your Greek letters and your Lord — built on the PROOF™ Framework.",
    features: ["PROOF™ Framework guide", "Scripture-grounded approach", "Conversation frameworks", "Campus ministry tools"],
    cta: "Get the Field Guide",
    link: "/funnel/faith-fraternity-field-guide",
    pillar: "faith",
    badge: "New",
  },
  {
    name: "The 5 Persona Quick-Type Quiz™",
    price: "$27",
    description: "Discover your team's 5 engagement types — Driver, Connector, Analyst, Creator, and Supporter.",
    features: ["Rapid team assessment", "Individual persona reports", "Team dynamics mapping", "Leadership strategies per type"],
    cta: "Quiz Your Team",
    link: "/funnel/5-persona-quick-type-quiz",
    pillar: "faith",
    badge: "New",
  },
  {
    name: "Sacred Not Sinful™",
    price: "$27",
    description: "Reclaim your identity at the intersection of faith, sexuality, and self-worth with this guided workbook.",
    features: ["Identity reclamation framework", "Scripture-based reflections", "Guided journaling prompts", "Community discussion guide"],
    cta: "Reclaim Your Identity",
    link: "/funnel/sacred-not-sinful",
    pillar: "faith",
    badge: "New",
  },
  {
    name: "Shattered Masks™",
    price: "$27",
    description: "Break free from the masks that hold you back — a guided journey to authentic living and leadership.",
    features: ["Mask identification exercises", "Authenticity framework", "Leadership alignment tools", "Personal breakthrough prompts"],
    cta: "Break Free",
    link: "/funnel/shattered-masks",
    pillar: "faith",
    badge: "New",
  },
  {
    name: "Harmony in the Hustle™",
    price: "$27",
    description: "Balance high performance with sustainable rhythms — avoid burnout while building your legacy.",
    features: ["Work-life rhythm assessment", "Energy management system", "Priority alignment tools", "Sustainable success blueprint"],
    cta: "Find Your Rhythm",
    link: "/funnel/harmony-in-the-hustle",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "7-Minute Success Journal™",
    price: "$19",
    description: "A daily journaling system designed for busy leaders — build focus, gratitude, and momentum in just 7 minutes.",
    features: ["Morning focus prompts", "Evening reflection guide", "Weekly review templates", "90-day tracking system"],
    cta: "Start Journaling",
    link: "/funnel/7-minute-success-journal",
    pillar: "coaching",
    badge: "New",
  },
  {
    name: "Focused Driven™ Agency Blueprint",
    price: "$37",
    description: "Build a compliant, scalable DODD agency from scratch with this step-by-step operational blueprint.",
    features: ["Agency setup checklist", "Compliance framework", "Staffing models", "Revenue growth roadmap"],
    cta: "Build Your Agency",
    link: "/funnel/focused-driven-agency",
    pillar: "compliance",
    badge: "New",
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
      <Breadcrumbs items={[{ label: "Products & Services" }]} />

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

            {/* Welcome Gift Box CTA */}
            <div className="mb-16">
              <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <Card className="border-accent/30 bg-gradient-to-r from-accent/5 to-secondary/5">
                  <CardContent className="p-8 flex flex-col sm:flex-row items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-accent/15 flex items-center justify-center flex-shrink-0">
                      <Gift className="w-8 h-8 text-accent" />
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <h2 className="font-heading text-xl font-bold mb-1">🎁 Welcome Gift Box</h2>
                      <p className="text-sm text-muted-foreground font-body">
                        New here? Unlock free tools, checklists, and guides — our gift to you, just for visiting.
                      </p>
                    </div>
                    <Link to="/gifts">
                      <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 whitespace-nowrap" size="lg">
                        <Gift className="w-4 h-4" />
                        Open Gift Box
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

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

      <GiftVaultExitIntent />
      <Footer />
    </>
  );
};

export default Products;
