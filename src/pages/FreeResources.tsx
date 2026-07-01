import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Zap, Users, ShieldCheck, GraduationCap, Mic, Wallet,
  ArrowRight, Sparkles,
} from "lucide-react";

type Resource = {
  title: string;
  description: string;
  href: string;
  trial: string;
  external?: boolean;
};

type Category = {
  id: string;
  label: string;
  icon: typeof Zap;
  tint: string;
  blurb: string;
  resources: Resource[];
};

const CATEGORIES: Category[] = [
  {
    id: "productivity",
    label: "Productivity",
    icon: Zap,
    tint: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    blurb: "Get focused, plan your week, and reclaim time.",
    resources: [
      { title: "Clarity App", description: "Free persona builder and clarity score for founders.", href: "/clarity-app", trial: "Free forever" },
      { title: "Workflow Office System", description: "5-step productivity framework to run your day.", href: "/workflow-office-system", trial: "Free preview" },
      { title: "ROI Calculator", description: "See what an hour of your time is really worth.", href: "/roi-calculator", trial: "Free" },
      { title: "Free Tools Hub", description: "Assessments, planners, and worksheets in one place.", href: "/free-tools", trial: "Free" },
    ],
  },
  {
    id: "hr",
    label: "HR & People",
    icon: Users,
    tint: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    blurb: "Engagement, culture, and team development tools.",
    resources: [
      { title: "FocusOS HR", description: "Coaching and HR delivery platform for teams.", href: "/focusos-hr", trial: "30-day trial" },
      { title: "EnGAGE Me Suite", description: "AMO diagnostic for team engagement and motivation.", href: "/engage-me-suite", trial: "Free assessment" },
      { title: "Leadership Assessment", description: "Score your leadership across 5 dimensions.", href: "/leadership-assessment", trial: "Free" },
      { title: "Mask You Wear at Work (Ebook)", description: "Interactive guide on authenticity at work.", href: "/ebook/mask-you-wear-at-work", trial: "Free" },
    ],
  },
  {
    id: "compliance",
    label: "Compliance",
    icon: ShieldCheck,
    tint: "bg-teal-500/10 text-teal-400 border-teal-500/20",
    blurb: "DODD and agency compliance systems.",
    resources: [
      { title: "Compliance Scorecard", description: "Grade your agency in 12 minutes.", href: "/compliance-scorecard", trial: "Free" },
      { title: "Compliance Accelerator", description: "Preview the 90-day corrective action system.", href: "/compliance-accelerator", trial: "Free preview" },
      { title: "DODD 5 Systems Ebook", description: "The 5 systems every DODD agency needs.", href: "/dodd-ebook", trial: "Free" },
      { title: "Compliance Training", description: "Sample lessons from our certification track.", href: "/compliance-training", trial: "Free preview" },
    ],
  },
  {
    id: "coaching",
    label: "Coaching",
    icon: GraduationCap,
    tint: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    blurb: "Frameworks, journals, and coaching apps to try.",
    resources: [
      { title: "I WILL Framework", description: "Intention, Worth, Integrity, Learning, Leverage.", href: "/i-will-framework", trial: "Free" },
      { title: "I WILL Letter (Newsletter)", description: "Subscribe and get a 30-day coaching trial code.", href: "/i-will-letter", trial: "Free + 30-day app trial" },
      { title: "Rejection Advantage", description: "Turn rejection into fuel with the 7-step tracker.", href: "/rejection-advantage", trial: "Free assessment" },
      { title: "Coaching for Coaches", description: "Frameworks and templates to grow your practice.", href: "/coaching-for-coaches", trial: "Free preview" },
      { title: "Coach's First 90 Days (Ebook)", description: "Interactive playbook for new coaches.", href: "/ebook/coachs-first-90-days", trial: "Free" },
    ],
  },
  {
    id: "speaking-writing",
    label: "Speaking & Writing",
    icon: Mic,
    tint: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    blurb: "Content, podcast, and speaker tools.",
    resources: [
      { title: "I CAN'T to I WILL Podcast", description: "Listen free and apply to be a guest.", href: "/podcast/i-cant-to-i-will", trial: "Free" },
      { title: "The Sacred Greeks Podcast", description: "Faith, fraternity, and formation.", href: "/podcast/sacred-greeks", trial: "Free" },
      { title: "Audio Wisdom Library", description: "Sample stitched TTS audiobooks.", href: "/audio-library", trial: "Free samples" },
      { title: "Live Polling & Presenter", description: "Slido-style audience polling for speakers.", href: "/quizzes", trial: "Free tier" },
      { title: "Example Articles", description: "See the writing style and formats we ship.", href: "/example-articles", trial: "Free" },
    ],
  },
  {
    id: "credit-finance",
    label: "Credit & Finance",
    icon: Wallet,
    tint: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    blurb: "Budget, credit, and capital tools.",
    resources: [
      { title: "Prism Budget", description: "Envelope budgeting and cashflow clarity.", href: "/prism-budget", trial: "Free trial" },
      { title: "FocusOS Capital", description: "Credit repair and business capital platform.", href: "/focusos-app", trial: "Free scan" },
      { title: "Find Your Market", description: "Free market and pricing intelligence report.", href: "/find-your-market", trial: "Free" },
      { title: "Market Report 2026", description: "8 highest-opportunity agency markets.", href: "/market-report-2026", trial: "Free download" },
    ],
  },
];

export default function FreeResources() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Free Resources & App Trials | Coach Lyman</title>
        <meta name="description" content="Try every Coach Lyman app free. Productivity, HR, compliance, coaching, speaking, and finance tools organized in one place." />
        <link rel="canonical" href="https://www.coachlyman.com/free-resources" />
        <meta property="og:title" content="Free Resources & App Trials | Coach Lyman" />
        <meta property="og:description" content="Try every Coach Lyman app free. Six categories of tools, ebooks, assessments, and trials." />
        <meta property="og:url" content="https://www.coachlyman.com/free-resources" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Free Resources & App Trials",
          url: "https://www.coachlyman.com/free-resources",
          description: "Free apps, ebooks, and assessments from Coach Lyman organized by category.",
        })}</script>
      </Helmet>

      <section className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <Badge variant="outline" className="mb-4 gap-1">
            <Sparkles className="w-3.5 h-3.5" /> 100% Free to Try
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Free Resources & App Trials
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground text-lg">
            Every app, ebook, and assessment I've built, organized by what you need most. Pick a category, pick a tool, get to work.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((c) => (
              <a key={c.id} href={`#${c.id}`}>
                <Badge variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
                  {c.label}
                </Badge>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-16">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <section key={cat.id} id={cat.id} className="scroll-mt-24">
              <div className="flex items-start gap-4 mb-6">
                <div className={`p-3 rounded-xl border ${cat.tint}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold">{cat.label}</h2>
                  <p className="text-muted-foreground mt-1">{cat.blurb}</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cat.resources.map((r) => (
                  <Card key={r.href} className="flex flex-col hover:border-primary/50 transition-colors">
                    <CardHeader className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg">{r.title}</CardTitle>
                        <Badge variant="outline" className="shrink-0 text-xs">{r.trial}</Badge>
                      </div>
                      <CardDescription className="mt-2">{r.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {r.external ? (
                        <a href={r.href} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" className="w-full gap-2">
                            Try it free <ArrowRight className="w-4 h-4" />
                          </Button>
                        </a>
                      ) : (
                        <Link to={r.href}>
                          <Button variant="outline" className="w-full gap-2">
                            Try it free <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}

        <section className="text-center border-t border-border/40 pt-12">
          <h3 className="text-2xl font-bold">Ready for the next step?</h3>
          <p className="text-muted-foreground mt-2">Book a free strategy call and I'll help you pick the right stack.</p>
          <Link to="/strategy-call">
            <Button size="lg" className="mt-6 gap-2">
              Book a Free Strategy Call <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </section>
      </div>
    </div>
  );
}
