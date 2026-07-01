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
    blurb: "Get focused and reclaim your time.",
    resources: [
      { title: "Clarity App", description: "Free persona builder and clarity score for founders.", href: "/clarity-app", trial: "Free" },
    ],
  },
  {
    id: "hr",
    label: "HR & People",
    icon: Users,
    tint: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    blurb: "Build an engaged, high-performing team.",
    resources: [
      { title: "FocusOS HR", description: "Coaching and HR delivery platform for teams.", href: "/focusos-hr", trial: "30-day trial" },
    ],
  },
  {
    id: "compliance",
    label: "Compliance",
    icon: ShieldCheck,
    tint: "bg-teal-500/10 text-teal-400 border-teal-500/20",
    blurb: "Grade your agency in 12 minutes.",
    resources: [
      { title: "Compliance Scorecard", description: "See exactly where your DODD agency stands.", href: "/compliance-scorecard", trial: "Free" },
    ],
  },
  {
    id: "coaching",
    label: "Coaching",
    icon: GraduationCap,
    tint: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    blurb: "Move from I CAN'T to I WILL.",
    resources: [
      { title: "I WILL Framework", description: "Intention, Worth, Integrity, Learning, Leverage.", href: "/i-will-framework", trial: "Free" },
    ],
  },
  {
    id: "speaking-writing",
    label: "Speaking & Writing",
    icon: Mic,
    tint: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    blurb: "Tune in for weekly insight.",
    resources: [
      { title: "I CAN'T to I WILL Podcast", description: "Real stories of the mindset shift.", href: "/podcast/i-cant-to-i-will", trial: "Free" },
    ],
  },
  {
    id: "credit-finance",
    label: "Credit & Finance",
    icon: Wallet,
    tint: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    blurb: "Simple budgeting that actually sticks.",
    resources: [
      { title: "Prism Budget", description: "Envelope budgeting and cashflow clarity.", href: "/prism-budget", trial: "Free trial" },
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
