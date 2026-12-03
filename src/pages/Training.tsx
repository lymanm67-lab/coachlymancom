import { Helmet } from "react-helmet-async";
import { Check, ExternalLink, ArrowRight, Star, Mic, BookOpen, Shield, Target, Wrench, Users, Calendar, ChevronDown, Sparkles, X, ChevronRight } from "lucide-react";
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
import { useState, useEffect, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import { Link, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";

const MotionButton = motion.create(Button);

/* ─── Types & Data ─── */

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
    title: "Sacred Greeks™ Movement",
    description: "Rediscover how faith and fraternity can coexist with purpose and power.",
    bullets: ["Explore faith through fraternity and service", "Reclaim Greek heritage for kingdom impact", "Strengthen identity and purpose in Christ"],
    cta: "Learn More",
    ctaUrl: "/sacred-greeks",
    thumbnail: thumbSacredGreeksMovement,
  },
  {
    title: "The PROOF™ Framework",
    description: "(Process, Rituals, Oaths, Obscurity, Founding) Defend your faith while engaging cultural traditions with wisdom and grace.",
    bullets: ["Master biblical apologetics for Greek life", "Clarify misconceptions around Greek traditions", "Equip yourself to lead with conviction"],
    cta: "More Info",
    ctaUrl: "/sacred-greeks",
    thumbnail: thumbProofFramework,
  },
  {
    title: "Sacred Greeks™ Life App",
    description: "The free mobile community for believers in Greek Life — daily devotionals, discussion, and accountability.",
    bullets: ["Daily faith-driven devotionals for Greeks", "Community discussion boards and prayer walls", "Accountability partnerships and growth tracking"],
    cta: "Join Free",
    ctaUrl: "https://www.sacredgreekslife.com",
    popular: true,
    thumbnail: thumbSacredGreeksSkool,
  },
  {
    title: "Sacred Greeks Podcast",
    description: "Real conversations exploring faith, culture, and the call to live Sacred, Not Sinful.",
    bullets: ["Weekly discussions on Scripture and culture", "Interviews with faith-driven Greek leaders", "Practical ways to integrate faith and fraternity"],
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
    bullets: ["Proven strategies to retain top talent", "Leadership tools to boost motivation", "Employee engagement scorecards"],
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
    bullets: ["Full mock audit and DODD compliance assessment", "Documentation, policy, and site review", "Action plan with risk reduction strategies", "Add-Ons: Follow-up audit review ($1,000), hourly remediation ($250/hr)"],
    cta: "Schedule Your Power Day",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    popular: true,
    thumbnail: thumbCompliancePowerDay,
  },
  {
    title: "Business Clarity Intensive™",
    price: "$3,500 – $5,500",
    priceNote: "(Price based on Half-Day or Full-Day Session).",
    priceId: "price_1T66EAKM3bFtsNWNU0zDDuwu",
    description: "Get out of the weeds and back to what matters most.",
    bullets: ["Deep review of business structure, revenue flow, and client experience", "Compliance and operational process audit", "Custom growth roadmap with 30-day implementation plan"],
    cta: "Learn More",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    thumbnail: thumbClarityIntensive,
  },
  {
    title: "5S Growth Accelerator™",
    price: "$7,500 – $18,000",
    priceNote: "(Price based on 4- to 12-Week Implementation Program).",
    priceId: "price_1T66ECKM3bFtsNWNiYolOFtv",
    description: "Build systems that scale and a team that sustains success.",
    bullets: ["Engagement-based leadership principles", "Communication and collaboration frameworks", "Tools for high-performing teams"],
    cta: "Learn More",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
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
    bullets: ["Complete business audit and strategic roadmap", "Systems design for scalable operations", "Ongoing executive coaching support"],
    cta: "Learn More",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    thumbnail: thumbBusinessTransformation,
  },
  {
    title: "Monetize Me™",
    price: "$3,000 – $5,000",
    priceNote: '(Entry-level version, "scale up" version with funnel buildout, done-for-you upgrades).',
    priceId: "price_1T66EGKM3bFtsNWNoVb6SuL1",
    description: "Coaching/packaging program to turn your expertise into profitable offers.",
    bullets: ["Package your knowledge into sellable products", "Build a sales funnel from scratch", "Launch strategy with marketing templates"],
    cta: "Explore Services",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    thumbnail: thumbMonetizeMe,
  },
  {
    title: "FAST Training",
    price: "$2,000 – $10,000",
    priceNote: "(Depends on length, group size, level of customization).",
    priceId: "price_1T66EHKM3bFtsNWN5otuBsqs",
    description: "(Focused Acceleration Success Training) Master the five pillars of sales and business growth.",
    bullets: ["Accelerated sales techniques", "Pipeline and revenue optimization", "Accountability and tracking systems"],
    cta: "Enroll Now",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    thumbnail: thumbFastTraining,
  },
  {
    title: "START Training",
    price: "$2,500 – $12,000",
    priceNote: "(Price varies if digital vs in-person, group size, depth of support).",
    priceId: "price_1T66EJKM3bFtsNWNhqa7hT4V",
    description: "(Speaker's Transformation Acceleration Revenue). Transform your speaking into a business.",
    bullets: ["Step-by-step growth exercises", "Practical tools for leadership teams", "Implementation roadmap"],
    cta: "Learn More",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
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
    bullets: ["Step-by-step growth exercises", "Practical tools for leadership teams", "Implementation roadmap"],
    cta: "Explore Services",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    thumbnail: thumbStoryCasting,
  },
  {
    title: "The F.O.C.U.S. Planner™",
    priceId: "price_1T66EQKM3bFtsNWNIldIcOAJ",
    price: "$49.99",
    description: "Daily system to set goals, track progress, and manage time with precision.",
    bullets: ["Goal-setting and reflection templates", "Productivity and habit trackers", "Quarterly planning system"],
    cta: "Buy Now",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    thumbnail: thumbFocusPlanner,
  },
  {
    title: "The 5 Persona Blueprint™",
    priceId: "price_1T66EMKM3bFtsNWNkxruoSoi",
    price: "$750",
    description: "Decode five core engagement types to build focused, high-performing teams.",
    bullets: ["Identify strengths and motivations in your team", "Build trust and collaboration across work styles", "Align personality dynamics for higher performance"],
    cta: "Learn More",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    popular: true,
    thumbnail: thumb5Persona,
  },
  {
    title: "Engagement Persona Dojo™",
    price: "$750 – $1,250",
    priceNote: "(Includes assessment for up to 10 employees, persona reports, and 30-min debrief).",
    priceId: "price_1T66EOKM3bFtsNWNWpnNjAle",
    description: "A martial arts-inspired assessment that helps leaders understand, motivate, and engage their teams.",
    bullets: ["Employee pulse surveys to gauge motivation", "Clear visual analytics dashboard", "Targeted performance strategies"],
    cta: "Learn More",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    thumbnail: thumbPersonaDojo,
  },
];

type SpeakingTopic = {
  title: string;
  subtitle: string;
  audiences: string[];
  subtopicTitle: string;
  subtopicAudiences: string[];
  category: string; // maps to filter keys: "faith" | "compliance" | "business"
};

const SPEAKING_TOPICS: SpeakingTopic[] = [
  {
    title: "Faith and Greek Life",
    subtitle: "Christian Greek Life, Clarity for BGLO Members and Church Leaders.",
    audiences: ["BGLO members, pastors, campus ministers", "Biblical context and respectful dialogue", "A simple framework for conversations"],
    subtopicTitle: "Youth and Campus Partnerships",
    subtopicAudiences: ["Churches, alumni chapters, student affairs teams", "Service projects, mentoring roles, shared ownership", "A repeatable model for first year success"],
    category: "faith",
  },
  {
    title: "Compliance and HR",
    subtitle: "Compliance, Culture, Audit Ready Teams that Retain Staff.",
    audiences: ["DODD agencies, HR and operations leaders", "People systems, supervision cadence, SOPs", "A five step playbook that lifts engagement"],
    subtopicTitle: "Background Checks & Monitoring",
    subtopicAudiences: ["Agency owners, compliance officers, supervisors", "Background checks, POC tracking, weekly reviews", "Practical training with ready to use templates"],
    category: "compliance",
  },
  {
    title: "Focus and Leadership",
    subtitle: "The Focused Driven Life — Systems for Clarity and Execution.",
    audiences: ["Executives, entrepreneurs, high potential leaders", "One page plan, two sprint work blocks, weekly review", "A simple system that builds focus and results"],
    subtopicTitle: "Fireside Chats & Custom Sessions",
    subtopicAudiences: ["Conferences, retreats, town halls", "Moderated discussion with Q&A by the fire", "Tailored insights, clear takeaways, resource links"],
    category: "business",
  },
];

/* ─── Filter config ─── */
type FilterKey = "all" | "faith" | "compliance" | "business" | "tools";

const FILTER_TABS: { key: FilterKey; label: string; icon: typeof BookOpen }[] = [
  { key: "all", label: "All Programs", icon: Target },
  { key: "faith", label: "Faith & Culture", icon: BookOpen },
  { key: "compliance", label: "Compliance & HR", icon: Shield },
  { key: "business", label: "Business Growth", icon: Target },
  { key: "tools", label: "Tools & Resources", icon: Wrench },
];

// Map quiz pathways to filter keys
const PATHWAY_TO_FILTER: Record<string, FilterKey> = {
  greeks: "faith",
  coaching: "business",
  compliance: "compliance",
};

const PATHWAY_LABELS: Record<string, string> = {
  greeks: "Sacred Greeks™",
  coaching: "Focused Driven™ Coaching",
  compliance: "FocusOS™ & Compliance",
};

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
const TrainingCard = ({ item, dark }: { item: TrainingItem; dark?: boolean }) => {
  const [detailOpen, setDetailOpen] = useState(false);
  const isExternal = item.ctaUrl.startsWith("http");
  const isLearnMore = item.cta.toLowerCase().includes("learn more") || item.cta.toLowerCase().includes("more info") || item.cta.toLowerCase().includes("explore");

  return (
    <>
      <div
        className={`group relative flex flex-col rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-lg card-elevated ${
          dark ? "bg-[hsl(225,30%,16%)] border-[hsl(225,20%,25%)] hover:border-accent/40" : "bg-card border-border hover:border-accent/40"
        } ${item.popular ? "ring-1 ring-accent/30" : ""}`}
      >
        {item.popular && (
          <Badge variant="secondary" className="absolute top-3 right-3 z-10 bg-accent text-accent-foreground whitespace-nowrap">
            <Star className="w-3 h-3 mr-1 flex-shrink-0" /> Popular
          </Badge>
        )}

        {item.thumbnail && (
          <div className="relative h-40 sm:h-36 w-full overflow-hidden">
            <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" width={400} height={160} />
            <div className={`absolute inset-0 bg-gradient-to-t ${dark ? "from-[hsl(225,30%,16%)]/80" : "from-card/80"} to-transparent`} />
          </div>
        )}

        {!item.thumbnail && <div className="h-1.5 w-full bg-gradient-to-r from-accent to-accent/50" />}

        <div className="p-5 flex flex-col flex-1">
          <h3 className={`font-heading text-base font-bold mb-2 group-hover:text-accent transition-colors break-words hyphens-auto ${dark ? "text-dark-section-foreground" : ""}`}>{item.title}</h3>
          <p className={`text-sm mb-4 leading-relaxed break-words flex-1 ${dark ? "text-dark-section-foreground/60" : "text-muted-foreground"}`}>{item.description}</p>

          <div className="space-y-2 mb-4">
            {isLearnMore ? (
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-sm" onClick={() => setDetailOpen(true)}>
                <span className="truncate">{item.cta}</span>
                <ChevronDown className="ml-2 w-4 h-4 flex-shrink-0" />
              </Button>
            ) : (
              <a href={item.ctaUrl} target={isExternal ? "_blank" : undefined} rel={isExternal ? "noopener noreferrer" : undefined}>
                <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-sm">
                  <span className="truncate">{item.cta}</span>
                  {isExternal ? <ExternalLink className="ml-2 w-4 h-4 flex-shrink-0" /> : <ArrowRight className="ml-2 w-4 h-4 flex-shrink-0" />}
                </Button>
              </a>
            )}
          </div>

          <ul className={`mt-auto space-y-1.5 pt-3 border-t ${dark ? "border-[hsl(225,20%,25%)]" : "border-border/50"}`}>
            {item.bullets.map((b, i) => (
              <li key={i} className={`flex items-start gap-2 text-xs ${dark ? "text-dark-section-foreground/50" : "text-muted-foreground"}`}>
                <Check className="w-3.5 h-3.5 text-accent flex-shrink-0 mt-0.5" />
                <span className="break-words">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-heading">{item.title}</DialogTitle>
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
                <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                    <Calendar className="mr-2 w-4 h-4" />
                    Book a Clarity Call
                  </Button>
                </a>
                {!isLearnMore &&
                  (item.ctaUrl.startsWith("http") ? (
                    <a href={item.ctaUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="w-full font-semibold border-accent/40 hover:bg-accent/10">
                        {item.cta} <ExternalLink className="ml-2 w-4 h-4" />
                      </Button>
                    </a>
                  ) : (
                    <a href={item.ctaUrl}>
                      <Button variant="outline" className="w-full font-semibold border-accent/40 hover:bg-accent/10">
                        {item.cta} <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </a>
                  ))}
              </div>
            </div>
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
};

/* ─── Category section ─── */
const CategorySection = ({ title, subtitle, items, id, dark = false }: { title: string; subtitle: string; items: TrainingItem[]; id: string; dark?: boolean }) => {
  const Icon = CATEGORY_ICON[title] || Target;
  const bannerImage = CATEGORY_IMAGE[title];
  return (
    <section id={id} className={`py-16 md:py-20 ${dark ? "bg-dark-section" : "bg-background"}`}>
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <div className="relative rounded-2xl overflow-hidden mb-10">
            <div className="relative h-48 md:h-56">
              <img src={bannerImage} alt={`${title} training`} className="w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-r from-[hsl(225,30%,10%)]/95 via-[hsl(225,25%,14%)]/88 to-[hsl(225,25%,14%)]/70" />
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

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {items.map((item, i) => (
            <ScrollReveal key={i} delay={i * 0.08}>
              <TrainingCard item={item} dark={dark} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ─── Quiz prompt banner ─── */
const QuizPromptBanner = ({ onDismiss }: { onDismiss: () => void }) => (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="bg-gradient-to-r from-[hsl(225,30%,14%)] to-[hsl(225,30%,18%)] border-b border-accent/20"
  >
    <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2 rounded-full bg-accent/15 flex-shrink-0">
          <Sparkles className="w-5 h-5 text-accent" />
        </div>
        <div className="min-w-0">
          <p className="text-dark-section-foreground font-heading font-semibold text-sm md:text-base">Not sure where to start?</p>
          <p className="text-dark-section-foreground/60 text-xs md:text-sm truncate">Take a 2-minute quiz to find the right tools for your journey.</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <Link to="/quizzes">
          <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-xs md:text-sm">
            Take the Quiz <ArrowRight className="ml-1.5 w-4 h-4" />
          </Button>
        </Link>
        <button onClick={onDismiss} className="p-1 rounded-full hover:bg-dark-section-foreground/10 transition-colors" aria-label="Dismiss">
          <X className="w-4 h-4 text-dark-section-foreground/50" />
        </button>
      </div>
    </div>
  </motion.div>
);

/* ─── Speaking card icons ─── */
const TOPIC_ICON: Record<string, typeof BookOpen> = {
  faith: BookOpen,
  compliance: Shield,
  business: Target,
};

/* ─── Speaking & Workshops interactive section ─── */
const SpeakingWorkshopsSection = ({ activeFilter, visibleCategories }: { activeFilter: FilterKey; visibleCategories: string[] }) => {
  const filteredTopics = activeFilter === "all" || activeFilter === "tools"
    ? SPEAKING_TOPICS
    : SPEAKING_TOPICS.filter((t) => visibleCategories.includes(t.category));

  const [selectedIdx, setSelectedIdx] = useState<number | null>(filteredTopics.length === 1 ? 0 : null);

  // Reset selection when filter changes
  useEffect(() => {
    setSelectedIdx(filteredTopics.length === 1 ? 0 : null);
  }, [activeFilter, filteredTopics.length]);

  if (filteredTopics.length === 0) return null;

  const selectedTopic = selectedIdx !== null ? filteredTopics[selectedIdx] : null;

  return (
    <section id="speaking" className="py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <Users className="w-6 h-6 text-accent" />
              </div>
              <h2 className="font-heading text-3xl md:text-4xl font-bold">Speaking & Workshops</h2>
            </div>
            <p className="text-muted-foreground text-lg max-w-3xl">Every talk includes a clear framework, real examples, and simple tools your audience can use right away.</p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-12 gap-6">
          {/* Left: topic selector cards */}
          <div className={`space-y-4 ${selectedTopic ? "md:col-span-5 lg:col-span-4" : "md:col-span-12"}`}>
            <div className={`${selectedTopic ? "space-y-4" : "grid gap-6 md:grid-cols-3"}`}>
              {filteredTopics.map((topic, i) => {
                const isSelected = selectedIdx === i;
                const Icon = TOPIC_ICON[topic.category] || Target;
                return (
                  <ScrollReveal key={`${activeFilter}-${i}`} delay={i * 0.08}>
                    <motion.button
                      onClick={() => setSelectedIdx(isSelected ? null : i)}
                      className={`w-full text-left rounded-2xl border p-5 transition-all duration-300 group ${
                        isSelected
                          ? "border-accent bg-accent/5 shadow-md ring-1 ring-accent/20"
                          : "border-border bg-card hover:border-accent/30 hover:shadow-sm"
                      } ${!selectedTopic ? "flex flex-col h-full" : ""}`}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg shrink-0 transition-colors ${isSelected ? "bg-accent/15" : "bg-muted"}`}>
                          <Icon className={`w-5 h-5 transition-colors ${isSelected ? "text-accent" : "text-muted-foreground group-hover:text-accent"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-heading text-lg font-bold leading-tight">{topic.title}</h3>
                            <ChevronRight className={`w-4 h-4 shrink-0 transition-transform duration-300 text-muted-foreground ${isSelected ? "rotate-90 text-accent" : "group-hover:text-accent"}`} />
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{topic.subtitle}</p>
                        </div>
                      </div>

                      {/* Show bullets inline when no card is expanded (grid mode) */}
                      {!selectedTopic && (
                        <div className="mt-4 flex-1 flex flex-col">
                          <ul className="space-y-1.5 mb-5">
                            {topic.audiences.map((a, j) => (
                              <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <span className="text-accent mt-0.5">•</span>
                                <span>{a}</span>
                              </li>
                            ))}
                          </ul>
                          <p className="text-sm font-semibold text-foreground/80 mb-2">{topic.subtopicTitle}</p>
                          <ul className="space-y-1.5 mb-5">
                            {topic.subtopicAudiences.map((a, j) => (
                              <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <span className="text-accent mt-0.5">•</span>
                                <span>{a}</span>
                              </li>
                            ))}
                          </ul>
                          <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer" className="mt-auto" onClick={(e) => e.stopPropagation()}>
                            <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                              Schedule This Talk <ExternalLink className="ml-2 w-4 h-4" />
                            </Button>
                          </a>
                        </div>
                      )}
                    </motion.button>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>

          {/* Right: expanded detail panel */}
          <AnimatePresence mode="wait">
            {selectedTopic && (
              <motion.div
                key={selectedIdx}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ type: "spring", stiffness: 200, damping: 22 }}
                className="md:col-span-7 lg:col-span-8"
              >
                <div className="rounded-2xl border border-border bg-card p-8 md:p-10 h-full flex flex-col shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    {(() => { const Icon = TOPIC_ICON[selectedTopic.category] || Target; return <Icon className="w-6 h-6 text-accent" />; })()}
                    <h3 className="font-heading text-2xl md:text-3xl font-bold">{selectedTopic.title}</h3>
                  </div>
                  <p className="text-muted-foreground text-base mb-8">{selectedTopic.subtitle}</p>

                  <div className="grid sm:grid-cols-2 gap-8 flex-1">
                    <div>
                      <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-accent mb-4">Key Themes</h4>
                      <ul className="space-y-3">
                        {selectedTopic.audiences.map((a, j) => (
                          <motion.li
                            key={j}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: j * 0.08 }}
                            className="flex items-start gap-3 text-sm text-foreground/80"
                          >
                            <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                            <span>{a}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-heading text-sm font-bold uppercase tracking-widest text-accent mb-4">{selectedTopic.subtopicTitle}</h4>
                      <ul className="space-y-3">
                        {selectedTopic.subtopicAudiences.map((a, j) => (
                          <motion.li
                            key={j}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.15 + j * 0.08 }}
                            className="flex items-start gap-3 text-sm text-foreground/80"
                          >
                            <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                            <span>{a}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-border/50 flex flex-wrap gap-3">
                    <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                      <MotionButton {...buttonSpring} className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                        Schedule This Talk <Calendar className="ml-2 w-4 h-4" />
                      </MotionButton>
                    </a>
                    <a href="https://forms.gle/oKdu9G8QG44kKuZZ6" target="_blank" rel="noopener noreferrer">
                      <MotionButton {...buttonSpring} variant="outline" className="font-semibold border-accent/30 hover:bg-accent/10">
                        Speaker Request Form <ExternalLink className="ml-2 w-4 h-4" />
                      </MotionButton>
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

/* ─── Main page ─── */
const Training = () => {
  const [searchParams] = useSearchParams();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [quizPathway, setQuizPathway] = useState<string | null>(null);
  const [showQuizBanner, setShowQuizBanner] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  // Read quiz result from localStorage or URL param
  useEffect(() => {
    const urlPathway = searchParams.get("pathway");
    const storedPathway = localStorage.getItem("quiz_pathway");
    const pathway = urlPathway || storedPathway;

    if (pathway && PATHWAY_TO_FILTER[pathway]) {
      setQuizPathway(pathway);
      setActiveFilter(PATHWAY_TO_FILTER[pathway]);
    } else {
      // No quiz result — show banner prompt
      setShowQuizBanner(true);
    }
  }, [searchParams]);

  // Determine which categories to show
  const CATEGORY_FILTER_MAP: Record<FilterKey, string[]> = {
    all: ["faith", "compliance", "business", "tools"],
    faith: ["faith"],
    compliance: ["compliance"],
    business: ["business", "tools"],
    tools: ["tools"],
  };

  const visibleCategories = CATEGORY_FILTER_MAP[activeFilter];

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    setShowQuizBanner(false);
  };

  const handleFilterChange = (key: FilterKey) => {
    setActiveFilter(key);
  };

  const handleClearQuizFilter = () => {
    setQuizPathway(null);
    setActiveFilter("all");
    localStorage.removeItem("quiz_pathway");
  };

  return (
    <>
      <Helmet>
        <title>Learning Academy | Coach Lyman Montgomery Courses</title>
        <meta name="description" content="Explore Dr. Lyman Montgomery's training catalog: faith & Greek life courses, DODD compliance workshops, business growth systems, leadership tools, and speaking engagements." />
        <meta name="keywords" content="Dr. Lyman Montgomery, training, courses, workshops, compliance, DODD, Sacred Greeks™, PROOF™ Framework, leadership coaching, business growth, speaking" />
        <link rel="canonical" href="https://www.coachlyman.com/training" />
        <meta property="og:title" content="Learning Academy | Dr. Lyman Montgomery" />
        <meta property="og:description" content="Faith-centered professional development, speaking, workshops, and business systems from Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://www.coachlyman.com/training" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Learning Academy | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Courses, workshops, frameworks, and tools for faith, compliance, and leadership." />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Learning Academy — Dr. Lyman Montgomery",
            description: "A comprehensive catalog of training programs, workshops, tools, and speaking topics by Dr. Lyman Montgomery.",
            url: "https://www.coachlyman.com/training",
            mainEntity: { "@type": "Person", name: "Dr. Lyman A. Montgomery III", jobTitle: "Leadership Coach, Author, and Compliance Consultant", url: "https://www.coachlyman.com" },
            hasPart: [...FAITH_CULTURE, ...COMPLIANCE_HR, ...BUSINESS_GROWTH, ...TOOLS_RESOURCES].map((item) => ({
              "@type": "Course",
              name: item.title,
              description: item.description,
              provider: { "@type": "Person", name: "Dr. Lyman A. Montgomery III" },
            })),
          })}
        </script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Learning Academy" }]} />

      {/* Quiz prompt banner for direct visitors */}
      <AnimatePresence>
        {showQuizBanner && !bannerDismissed && <QuizPromptBanner onDismiss={handleDismissBanner} />}
      </AnimatePresence>

      {/* Filter tabs — sticky on desktop, scrollable on mobile */}
      <nav className="sticky top-16 z-30 bg-dark-section border-b border-[hsl(225,20%,22%)]">
        <div className="container mx-auto px-4 py-3">
          {/* Personalized result indicator */}
          {quizPathway && (
            <div className="flex items-center gap-2 mb-2 text-xs text-dark-section-foreground/60">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span>
                Showing results for <span className="text-accent font-semibold">{PATHWAY_LABELS[quizPathway]}</span>
              </span>
              <button onClick={handleClearQuizFilter} className="ml-1 text-dark-section-foreground/40 hover:text-accent underline transition-colors">
                Show all
              </button>
            </div>
          )}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {FILTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => handleFilterChange(tab.key)}
                  className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-accent text-accent-foreground shadow-md"
                      : "bg-[hsl(225,30%,18%)] text-dark-section-foreground/60 hover:bg-[hsl(225,30%,22%)] hover:text-dark-section-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Hero — dark navy with visible background */}
      <section className="relative pt-8 md:pt-10 pb-24 md:pb-32 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={trainingBusinessGrowth}
            alt=""
            className="w-full h-full object-cover"
            style={{ objectPosition: "72% center" }}
            fetchPriority="high"
            aria-hidden="true"
            width={1920}
            height={1080}
          />
          <div className="absolute inset-0 bg-dark-section/88" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-section via-dark-section/95 to-dark-section/90" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-section via-dark-section/85 to-dark-section/75" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-3xl rounded-2xl bg-dark-section/45 backdrop-blur-sm border border-dark-section-foreground/15 p-6 md:p-8 shadow-2xl"
          >
            <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full mb-6" />
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold mb-6 leading-tight text-dark-section-foreground">
              Proven Training Tools
            </motion.h1>
            <motion.p variants={fadeUp} className="font-body text-lg md:text-xl text-dark-section-foreground/90 mb-8 max-w-2xl leading-relaxed">
              Faith-centered professional development, speaking, workshops, and business systems that address leadership, compliance, and culture — so your organization can grow with integrity.
            </motion.p>
            <motion.div variants={staggerContainer(0.08)} className="flex flex-wrap gap-4">
              <motion.div variants={fadeUp}>
                <a href="#faith-culture">
                  <MotionButton size="lg" {...buttonSpring} className="font-semibold bg-accent hover:bg-accent/90 text-accent-foreground">
                    Explore Courses <ArrowRight className="ml-2 w-5 h-5" />
                  </MotionButton>
                </a>
              </motion.div>
              <motion.div variants={fadeUp}>
                <a href="#speaking">
                  <MotionButton size="lg" variant="outline" {...buttonSpring} className="font-semibold border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                    Request This Talk <Mic className="ml-2 w-5 h-5" />
                  </MotionButton>
                </a>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Category Sections — filtered and alternating dark/light */}
      <AnimatePresence mode="wait">
        <motion.div key={activeFilter} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
          {visibleCategories.includes("faith") && (
            <CategorySection id="faith-culture" title="Faith & Culture" subtitle="Rediscover how faith and fraternity can coexist with purpose and power." items={FAITH_CULTURE} />
          )}

          {visibleCategories.includes("compliance") && (
            <CategorySection id="compliance-hr" title="Compliance & HR" subtitle="Building trust, structure, and engagement within organizations." items={COMPLIANCE_HR} dark />
          )}

          {visibleCategories.includes("business") && (
            <CategorySection id="business-growth" title="Business & Personal Growth" subtitle="Equipping entrepreneurs, coaches, and professionals to scale with focus and confidence." items={BUSINESS_GROWTH} />
          )}

          {visibleCategories.includes("tools") && (
            <CategorySection id="tools-resources" title="Tools & Resources" subtitle="Practical frameworks that help you implement what you learn." items={TOOLS_RESOURCES} dark />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Speaking & Workshops — interactive cards */}
      <SpeakingWorkshopsSection activeFilter={activeFilter} visibleCategories={visibleCategories} />

      {/* Final CTA — dark navy */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBackground} alt="" className="w-full h-full object-cover" loading="lazy" aria-hidden="true" />
          <div className="absolute inset-0 bg-[hsl(225,30%,10%)]/95" />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollReveal>
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">Ready to Transform Your Organization?</h2>
            <p className="text-dark-section-foreground/70 text-lg max-w-2xl mx-auto mb-8">Book a clarity call to find the right training, workshop, or tool for your team.</p>
            <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-lg px-8">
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
