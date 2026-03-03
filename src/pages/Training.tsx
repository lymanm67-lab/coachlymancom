import { Helmet } from "react-helmet-async";
import { Check, ExternalLink, ArrowRight, Star, Mic, BookOpen, Shield, Target, Wrench, Users, ShoppingCart, X, ChevronDown } from "lucide-react";
import speakingWorkshop from "@/assets/speaking-workshop.jpg";
import heroBackground from "@/assets/hero-background.jpg";
import trainingFaithCulture from "@/assets/training-faith-culture.jpg";
import trainingComplianceHr from "@/assets/training-compliance-hr.jpg";
import trainingBusinessGrowth from "@/assets/training-business-growth.jpg";
import trainingToolsResources from "@/assets/training-tools-resources.jpg";
import thumbSacredGreeksMovement from "@/assets/thumb-sacred-greeks-movement.jpg";
import thumbProofFramework from "@/assets/thumb-proof-framework.jpg";
import thumbSacredGreeksSkool from "@/assets/thumb-sacred-greeks-skool.jpg";
import thumbSacredGreeksPodcast from "@/assets/thumb-sacred-greeks-podcast.jpg";
import thumbEngageMe from "@/assets/thumb-engage-me.jpg";
import thumbCompliancePowerDay from "@/assets/thumb-compliance-power-day.jpg";
import thumbClarityIntensive from "@/assets/thumb-clarity-intensive.jpg";
import thumb5sAccelerator from "@/assets/thumb-5s-accelerator.jpg";
import thumbBusinessTransformation from "@/assets/thumb-business-transformation.jpg";
import thumbMonetizeMe from "@/assets/thumb-monetize-me.jpg";
import thumbFastTraining from "@/assets/thumb-fast-training.jpg";
import thumbStartTraining from "@/assets/thumb-start-training.jpg";
import thumbStoryCasting from "@/assets/thumb-story-casting.jpg";
import thumbFocusPlanner from "@/assets/thumb-focus-planner.jpg";
import thumb5Persona from "@/assets/thumb-5-persona.jpg";
import thumbPersonaDojo from "@/assets/thumb-persona-dojo.jpg";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ScrollReveal from "@/components/ScrollReveal";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const MotionButton = motion.create(Button);

/* ─── Data ─── */

type TrainingItem = {
  title: string;
  price?: string;
  priceNote?: string;
  priceId?: string;
  description: string;
  bullets: string[];
  cta: string;
  ctaUrl: string;
  popular?: boolean;
  thumbnail?: string;
};

const FAITH_CULTURE: TrainingItem[] = [
  {
    title: "Sacred Greeks Movement",
    description: "Rediscover how faith and fraternity can coexist with purpose and power.",
    bullets: [
      "Explore faith through fraternity and service",
      "Reclaim Greek heritage for kingdom impact",
      "Strengthen identity and purpose in Christ",
    ],
    cta: "Learn More",
    ctaUrl: "/sacred-greeks",
    thumbnail: thumbSacredGreeksMovement,
  },
  {
    title: "The PROOF Framework",
    description: "(Process, Rituals, Oaths, Obscurity, Founding) Defend your faith while engaging cultural traditions with wisdom and grace.",
    bullets: [
      "Master biblical apologetics for Greek life",
      "Clarify misconceptions around Greek traditions",
      "Equip yourself to lead with conviction",
    ],
    cta: "More Info",
    ctaUrl: "/sacred-greeks",
    thumbnail: thumbProofFramework,
  },
  {
    title: "Sacred Greeks Skool",
    description: "Online learning community for believers in Greek Life to grow in faith and fraternity.",
    bullets: [
      "Interactive Bible-based courses",
      "Peer discussions and mentorship",
      "Spiritual and cultural leadership training",
    ],
    cta: "Enroll Now",
    ctaUrl: "https://www.skool.com/sacred-greeks",
    popular: true,
    thumbnail: thumbSacredGreeksSkool,
  },
  {
    title: "Sacred Greeks Podcast",
    description: "Real conversations exploring faith, culture, and the call to live Sacred, Not Sinful.",
    bullets: [
      "Weekly discussions on Scripture and culture",
      "Interviews with faith-driven Greek leaders",
      "Practical ways to integrate faith and fraternity",
    ],
    cta: "Listen Now",
    ctaUrl: "https://sacredgreeks.jellypod.com",
    thumbnail: thumbSacredGreeksPodcast,
  },
];

const COMPLIANCE_HR: TrainingItem[] = [
  {
    title: "Engage Me Business Suite",
    price: "$8,000 – $25,000",
    priceNote: "(Base package for small orgs, mid package, enterprise version with ongoing support).",
    priceId: "price_1T66E7KM3bFtsNWNtseXTsfa",
    description: "Full employee engagement system: workshops, diagnostics, leadership coaching, retention strategies",
    bullets: [
      "Proven strategies to retain top talent",
      "Leadership tools to boost motivation",
      "Employee engagement scorecards",
    ],
    cta: "Learn More",
    ctaUrl: "/focused-driven-compliance",
    thumbnail: thumbEngageMe,
  },
  {
    title: "Compliance Power Day™",
    price: "$5,500 – $7,500",
    priceNote: "(One-Day On-Site Mock Audit & Training).",
    priceId: "price_1T66E8KM3bFtsNWNIsisLZ9O",
    description: "Simplify compliance, eliminate risk, and transform your agency in a single, powerful session.",
    bullets: [
      "Full mock audit and DODD compliance assessment",
      "Documentation, policy, and site review",
      "Action plan with risk reduction strategies",
      "Add-Ons: Follow-up audit review ($1,000), hourly remediation ($250/hr)",
    ],
    cta: "Schedule Your Power Day",
    ctaUrl: "https://calendly.com/coachlyman",
    popular: true,
    thumbnail: thumbCompliancePowerDay,
  },
  {
    title: "Business Clarity Intensive™",
    price: "$3,500 – $5,500",
    priceNote: "(Price based on Half-Day or Full-Day Session).",
    priceId: "price_1T66EAKM3bFtsNWNU0zDDuwu",
    description: "Get out of the weeds and back to what matters most.",
    bullets: [
      "Deep review of business structure, revenue flow, and client experience",
      "Compliance and operational process audit",
      "Custom growth roadmap with 30-day implementation plan",
    ],
    cta: "Learn More",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumbClarityIntensive,
  },
  {
    title: "5S Growth Accelerator™",
    price: "$7,500 – $18,000",
    priceNote: "(Price based on 4- to 12-Week Implementation Program).",
    priceId: "price_1T66ECKM3bFtsNWNiYolOFtv",
    description: "Build systems that scale and a team that sustains success.",
    bullets: [
      "Engagement-based leadership principles",
      "Communication and collaboration frameworks",
      "Tools for high-performing teams",
    ],
    cta: "Learn More",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumb5sAccelerator,
  },
];

const BUSINESS_GROWTH: TrainingItem[] = [
  {
    title: "Business Transformation System",
    price: "$9,000 – $12,000",
    priceNote: "Tiered: Basic (6–8 weeks), Advanced (12 weeks), Premier (ongoing retreat + coaching).",
    priceId: "price_1T66EEKM3bFtsNWNEOsKgF4g",
    description: "End-to-end growth system including strategy, systems, and leadership development.",
    bullets: [
      "Complete business audit and strategic roadmap",
      "Systems design for scalable operations",
      "Ongoing executive coaching support",
    ],
    cta: "Learn More",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumbBusinessTransformation,
  },
  {
    title: "Monetize Me™",
    price: "$3,000 – $5,000",
    priceNote: "(Entry-level version, \"scale up\" version with funnel buildout, done-for-you upgrades).",
    priceId: "price_1T66EGKM3bFtsNWNoVb6SuL1",
    description: "Coaching/packaging program to turn your expertise into profitable offers.",
    bullets: [
      "Package your knowledge into sellable products",
      "Build a sales funnel from scratch",
      "Launch strategy with marketing templates",
    ],
    cta: "Explore Services",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumbMonetizeMe,
  },
  {
    title: "FAST Training",
    price: "$2,000 – $10,000",
    priceNote: "(Depends on length, group size, level of customization).",
    priceId: "price_1T66EHKM3bFtsNWN5otuBsqs",
    description: "(Focused Acceleration Success Training) Master the five pillars of sales and business growth.",
    bullets: [
      "Accelerated sales techniques",
      "Pipeline and revenue optimization",
      "Accountability and tracking systems",
    ],
    cta: "Enroll Now",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumbFastTraining,
  },
  {
    title: "START Training",
    price: "$2,500 – $12,000",
    priceNote: "(Price varies if digital vs in-person, group size, depth of support).",
    priceId: "price_1T66EJKM3bFtsNWNhqa7hT4V",
    description: "(Speaker's Transformation Acceleration Revenue). Transform your speaking into a business.",
    bullets: [
      "Step-by-step growth exercises",
      "Practical tools for leadership teams",
      "Implementation roadmap",
    ],
    cta: "Learn More",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumbStartTraining,
  },
];

const TOOLS_RESOURCES: TrainingItem[] = [
  {
    title: "Story Casting School",
    price: "$1,500 – $8,000",
    priceNote: "(Adds 1-on-1 coaching, manuscript feedback, book or podcast launch strategy, and marketing asset templates).",
    priceId: "price_1T66EKKM3bFtsNWN6NWKsj9Y",
    description: "Program to help people write, publish, and share their story on stages, interviews and podcasts.",
    bullets: [
      "Step-by-step growth exercises",
      "Practical tools for leadership teams",
      "Implementation roadmap",
    ],
    cta: "Explore Services",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumbStoryCasting,
  },
  {
    title: "The F.O.C.U.S. Planner™",
    priceId: "price_1T66EQKM3bFtsNWNIldIcOAJ",
    price: "$49.99",
    description: "Daily system to set goals, track progress, and manage time with precision.",
    bullets: [
      "Goal-setting and reflection templates",
      "Productivity and habit trackers",
      "Quarterly planning system",
    ],
    cta: "Buy Now",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumbFocusPlanner,
  },
  {
    title: "The 5 Persona Blueprint™",
    priceId: "price_1T66EMKM3bFtsNWNkxruoSoi",
    price: "$750",
    description: "Decode five core engagement types — Chemist, Construction Worker, Chess Player, Commander, and Cheerleader — to build focused, high-performing teams.",
    bullets: [
      "Identify strengths and motivations in your team",
      "Build trust and collaboration across work styles",
      "Align personality dynamics for higher performance",
    ],
    cta: "Learn More",
    ctaUrl: "https://calendly.com/coachlyman",
    popular: true,
    thumbnail: thumb5Persona,
  },
  {
    title: "Engagement Persona Dojo™",
    price: "$750 – $1,250",
    priceNote: "(Includes the Engagement Persona Dojo™ Assessment for up to 10 employees, persona report summaries, and a 30-minute debrief session.).",
    priceId: "price_1T66EOKM3bFtsNWNWpnNjAle",
    description: "Explore the Engagement Persona Dojo Assessment™, a martial arts-inspired assessment that helps leaders understand, motivate, and engage their teams with purpose.",
    bullets: [
      "Conduct employee pulse surveys to gauge motivation and morale",
      "Analyze engagement data with a clear, visual analytics dashboard",
      "Implement targeted performance strategies",
    ],
    cta: "Learn More",
    ctaUrl: "https://calendly.com/coachlyman",
    thumbnail: thumbPersonaDojo,
  },
];

type SpeakingTopic = {
  title: string;
  subtitle: string;
  audiences: string[];
  subtopicTitle: string;
  subtopicAudiences: string[];
};

const SPEAKING_TOPICS: SpeakingTopic[] = [
  {
    title: "Faith and Greek Life",
    subtitle: "Christian Greek Life, Clarity for BGLO Members and Church Leaders.",
    audiences: [
      "BGLO members, pastors, campus ministers",
      "Biblical context and respectful dialogue",
      "A simple framework for conversations",
    ],
    subtopicTitle: "Youth and Campus Partnerships, Mentoring That Works.",
    subtopicAudiences: [
      "Churches, alumni chapters, student affairs teams",
      "Service projects, mentoring roles, shared ownership",
      "Outcome, a repeatable model for first year success",
    ],
  },
  {
    title: "Compliance and HR",
    subtitle: "Compliance, Culture, Audit Ready Teams that Retain Staff.",
    audiences: [
      "DODD agencies, HR and operations leaders",
      "People systems, supervision cadence, SOPs",
      "A five step playbook that lifts engagement",
    ],
    subtopicTitle: "Background Checks, POCs, and Monitoring Workshop.",
    subtopicAudiences: [
      "Agency owners, compliance officers, supervisors",
      "Background checks, POC tracking, weekly reviews",
      "Practical training with ready to use templates",
    ],
  },
  {
    title: "Focus and Leadership",
    subtitle: "The Focused Driven Life, Systems for Clarity and Daily Execution.",
    audiences: [
      "Executives, entrepreneurs, high potential leaders",
      "One page plan, two sprint work blocks, weekly review",
      "A simple system that builds focus and results",
    ],
    subtopicTitle: "Fireside Chats, Custom Conversational Sessions:",
    subtopicAudiences: [
      "Conferences, retreats, town halls",
      "Moderated discussion with Q and A by the fire",
      "Tailored insights, clear takeaways, resource links",
    ],
  },
];

/* ─── Category icons & images ─── */
const CATEGORY_ICON: Record<string, typeof BookOpen> = {
  "Faith & Culture": BookOpen,
  "Compliance & HR": Shield,
  "Business & Personal Growth": Target,
  "Tools & Resources": Wrench,
};

const CATEGORY_IMAGE: Record<string, string> = {
  "Faith & Culture": trainingFaithCulture,
  "Compliance & HR": trainingComplianceHr,
  "Business & Personal Growth": trainingBusinessGrowth,
  "Tools & Resources": trainingToolsResources,
};

/* ─── Card component ─── */
const TrainingCard = ({ item }: { item: TrainingItem }) => {
  const [loading, setLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const handleBuyNow = async (priceId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { priceId, mode: "payment" },
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err: any) {
      toast.error("Could not start checkout. Please try again or book a call instead.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isExternal = item.ctaUrl.startsWith("http");
  const isLearnMore = item.cta.toLowerCase().includes("learn more") || item.cta.toLowerCase().includes("more info") || item.cta.toLowerCase().includes("explore");

  return (
    <>
    <div className={`group relative flex flex-col rounded-2xl border bg-card overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-accent/40 card-elevated ${item.popular ? "border-accent/50 ring-1 ring-accent/20" : "border-border"}`}>
      {item.popular && (
        <Badge variant="secondary" className="absolute top-3 right-3 z-10 bg-accent text-accent-foreground whitespace-nowrap">
          <Star className="w-3 h-3 mr-1 flex-shrink-0" /> Popular
        </Badge>
      )}

      {/* Thumbnail */}
      {item.thumbnail && (
        <div className="relative h-36 w-full overflow-hidden">
          <img
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
        </div>
      )}

      {/* Accent strip (fallback when no thumbnail) */}
      {!item.thumbnail && <div className="h-1.5 w-full bg-gradient-to-r from-accent to-accent/50" />}

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-heading text-base font-bold mb-2 group-hover:text-accent transition-colors break-words hyphens-auto">{item.title}</h3>

        {item.price && (
          <p className="text-lg md:text-xl font-bold text-foreground mb-1 break-words leading-tight">{item.price}</p>
        )}
        {item.priceNote && (
          <p className="text-xs text-muted-foreground mb-3 break-words">{item.priceNote}</p>
        )}

        <p className="text-sm text-muted-foreground mb-4 leading-relaxed break-words flex-1">{item.description}</p>

        <div className="space-y-2 mb-4">
          {isLearnMore ? (
            <Button
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-sm"
              onClick={() => setDetailOpen(true)}
            >
              <span className="truncate">{item.cta}</span>
              <ChevronDown className="ml-2 w-4 h-4 flex-shrink-0" />
            </Button>
          ) : (
            <a
              href={item.ctaUrl}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
            >
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-sm">
                <span className="truncate">{item.cta}</span>
                {isExternal ? <ExternalLink className="ml-2 w-4 h-4 flex-shrink-0" /> : <ArrowRight className="ml-2 w-4 h-4 flex-shrink-0" />}
              </Button>
            </a>
          )}
          {item.priceId && (
            <Button
              variant="outline"
              className="w-full font-semibold text-sm border-accent/40 hover:bg-accent/10"
              onClick={() => handleBuyNow(item.priceId!)}
              disabled={loading}
            >
              <ShoppingCart className="mr-2 w-4 h-4 flex-shrink-0" />
              {loading ? "Processing..." : "Buy Now"}
            </Button>
          )}
        </div>

        <ul className="mt-auto space-y-1.5 pt-3 border-t border-border/50">
          {item.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
              <Check className="w-3.5 h-3.5 text-accent flex-shrink-0 mt-0.5" />
              <span className="break-words">{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>

    {/* Detail Dialog */}
    <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-heading">{item.title}</DialogTitle>
          {item.price && (
            <p className="text-lg font-bold text-accent mt-1">{item.price}</p>
          )}
          {item.priceNote && (
            <p className="text-sm text-muted-foreground">{item.priceNote}</p>
          )}
        </DialogHeader>
        <DialogDescription asChild>
          <div className="space-y-4">
            <p className="text-foreground leading-relaxed">{item.description}</p>
            <div>
              <h4 className="font-semibold text-foreground mb-2">What's Included:</h4>
              <ul className="space-y-2">
                {item.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              {item.ctaUrl.startsWith("http") ? (
                <a href={item.ctaUrl} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                    Get Started <ExternalLink className="ml-2 w-4 h-4" />
                  </Button>
                </a>
              ) : (
                <a href={item.ctaUrl}>
                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                    Get Started <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </a>
              )}
              {item.priceId && (
                <Button
                  variant="outline"
                  className="w-full font-semibold border-accent/40 hover:bg-accent/10"
                  onClick={() => handleBuyNow(item.priceId!)}
                  disabled={loading}
                >
                  <ShoppingCart className="mr-2 w-4 h-4" />
                  {loading ? "Processing..." : "Buy Now"}
                </Button>
              )}
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" className="w-full text-sm text-muted-foreground hover:text-foreground">
                  Book a Clarity Call Instead
                </Button>
              </a>
            </div>
          </div>
        </DialogDescription>
      </DialogContent>
    </Dialog>
    </>
  );
};

/* ─── Category section ─── */
const CategorySection = ({
  title,
  subtitle,
  items,
  id,
}: {
  title: string;
  subtitle: string;
  items: TrainingItem[];
  id: string;
}) => {
  const Icon = CATEGORY_ICON[title] || Target;
  const bannerImage = CATEGORY_IMAGE[title];
  return (
    <section id={id} className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          {/* Category Banner */}
          <div className="relative rounded-2xl overflow-hidden mb-10">
            <div className="relative h-48 md:h-56">
              <img
                src={bannerImage}
                alt={`${title} training`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[hsl(225,30%,10%)]/85 via-[hsl(225,25%,14%)]/70 to-transparent" />
              <div className="absolute inset-0 flex items-center p-8 md:p-12">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-accent/20 backdrop-blur-sm">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <h2 className="font-heading text-3xl md:text-4xl font-bold text-white">{title}</h2>
                  </div>
                  <p className="text-white/70 text-lg max-w-2xl font-body">{subtitle}</p>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, i) => (
            <ScrollReveal key={i} delay={i * 0.08}>
              <TrainingCard item={item} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ─── Main page ─── */
const Training = () => {
  return (
    <>
      <Helmet>
        <title>Training & Tools Catalog | Dr. Lyman Montgomery — Courses, Workshops, Frameworks</title>
        <meta name="description" content="Explore Dr. Lyman Montgomery's training catalog: faith & Greek life courses, DODD compliance workshops, business growth systems, leadership tools, and speaking engagements." />
        <meta name="keywords" content="Dr. Lyman Montgomery, training, courses, workshops, compliance, DODD, Sacred Greeks, PROOF Framework, leadership coaching, business growth, speaking" />
        <link rel="canonical" href="https://www.coachlyman.com/training" />
        <meta property="og:title" content="Training & Tools Catalog | Dr. Lyman Montgomery" />
        <meta property="og:description" content="Faith-centered professional development, speaking, workshops, and business systems from Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://www.coachlyman.com/training" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Training & Tools Catalog | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Courses, workshops, frameworks, and tools for faith, compliance, and leadership." />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Training & Tools Catalog — Dr. Lyman Montgomery",
            description: "A comprehensive catalog of training programs, workshops, tools, and speaking topics by Dr. Lyman Montgomery.",
            url: "https://www.coachlyman.com/training",
            mainEntity: {
              "@type": "Person",
              name: "Dr. Lyman A. Montgomery III",
              jobTitle: "Leadership Coach, Author, and Compliance Consultant",
              url: "https://www.coachlyman.com",
            },
          })}
        </script>
      </Helmet>

      <Header />

      {/* Hero — editorial with motion */}
      <section className="relative py-28 md:py-36 overflow-hidden">
        <div className="absolute inset-0">
          <img src={speakingWorkshop} alt="" className="w-full h-full object-cover" fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-3xl"
          >
            <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full mb-6" />
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold mb-6 leading-tight">
              Proven Training Tools
            </motion.h1>
            <motion.p variants={fadeUp} className="font-body text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl leading-relaxed">
              Discover faith-centered professional development, speaking, workshops, and business systems from Dr. Lyman Montgomery that address Black Greek Life, Christian faith, leadership, and compliance so your organization can grow with integrity and impact.
            </motion.p>
            <motion.div variants={staggerContainer(0.08)} className="flex flex-wrap gap-4">
              <motion.div variants={fadeUp}>
                <a href="#faith-culture">
                  <MotionButton size="lg" {...buttonSpring} className="font-semibold btn-premium">
                    Explore Courses <ArrowRight className="ml-2 w-5 h-5" />
                  </MotionButton>
                </a>
              </motion.div>
              <motion.div variants={fadeUp}>
                <a href="#speaking">
                  <MotionButton size="lg" variant="outline" {...buttonSpring} className="font-semibold border-accent text-accent hover:bg-accent hover:text-accent-foreground">
                    Request This Talk <Mic className="ml-2 w-5 h-5" />
                  </MotionButton>
                </a>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Category Sections */}
      <CategorySection
        id="faith-culture"
        title="Faith & Culture"
        subtitle="Rediscover how faith and fraternity can coexist with purpose and power."
        items={FAITH_CULTURE}
      />

      <div className="border-t border-border" />

      <CategorySection
        id="compliance-hr"
        title="Compliance & HR"
        subtitle="Building trust, structure, and engagement within organizations."
        items={COMPLIANCE_HR}
      />

      <div className="border-t border-border" />

      <CategorySection
        id="business-growth"
        title="Business & Personal Growth"
        subtitle="Equipping entrepreneurs, coaches, and professionals to scale with focus and confidence."
        items={BUSINESS_GROWTH}
      />

      <div className="border-t border-border" />

      <CategorySection
        id="tools-resources"
        title="Tools & Resources"
        subtitle="Practical frameworks that help you implement what you learn."
        items={TOOLS_RESOURCES}
      />

      <div className="border-t border-border" />

      {/* Speaking & Workshops */}
      <section id="speaking" className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Users className="w-6 h-6 text-accent" />
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold">Speaking and Workshops with Dr. Lyman</h2>
              </div>
              <p className="text-muted-foreground text-lg max-w-4xl">
                Meeting planners choose Dr. Lyman when they need practical content, an engaging voice, and outcomes that last. Every talk includes a clear framework, real examples, and simple tools your audience can use right away.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-8">
            {SPEAKING_TOPICS.map((topic, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className="rounded-2xl border border-border bg-card p-6 h-full flex flex-col">
                  <h3 className="font-heading text-xl font-bold mb-2">{topic.title}</h3>
                  <p className="text-sm font-semibold text-foreground mb-3">{topic.subtitle}</p>
                  <p className="text-xs text-muted-foreground mb-1">Audiences:</p>
                  <ul className="space-y-1.5 mb-6">
                    {topic.audiences.map((a, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="text-accent mt-1">•</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="text-sm font-semibold text-foreground mb-2">{topic.subtopicTitle}</p>
                  <ul className="space-y-1.5 mb-6">
                    {topic.subtopicAudiences.map((a, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="text-accent mt-1">•</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>

                  <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer" className="mt-auto">
                    <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                      Schedule This Talk <ExternalLink className="ml-2 w-4 h-4" />
                    </Button>
                  </a>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBackground} alt="" className="w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,10%)]/90 via-[hsl(225,25%,14%)]/85 to-[hsl(16,80%,22%)]/80" />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollReveal>
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">
              Ready to Transform Your Organization?
            </h2>
            <p className="text-dark-section-foreground/80 text-lg max-w-2xl mx-auto mb-8">
              Book a clarity call with Dr. Lyman to find the right training, workshop, or tool for your team.
            </p>
            <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold text-lg px-8">
                Book a Clarity Call <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
          </ScrollReveal>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default Training;
