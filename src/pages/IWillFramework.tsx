import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Target, Heart, Shield, BookOpen, TrendingUp, CheckCircle2 } from "lucide-react";

const SITE_URL = "https://www.coachlyman.com";

const pillars = [
  {
    letter: "I",
    name: "Intention",
    icon: Target,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    tagline: "Decide before you do.",
    body: "Every result starts with a chosen aim. Intention is the discipline of naming what you actually want before circumstances name it for you. Without it, urgency runs the calendar and other people's priorities become yours by default.",
    practice: "Write one sentence each morning: 'Today the win looks like ___.' Reread it before every decision.",
  },
  {
    letter: "W",
    name: "Worth",
    icon: Heart,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    tagline: "Price yourself by your calling, not your fear.",
    body: "Worth is the internal ceiling on what you'll accept: pay, treatment, opportunity, room. Most leaders don't have a skill problem. They have a worth problem. When worth is low, you undercharge, over-apologize, and shrink to fit rooms you were built to lead.",
    practice: "List three requests you've been avoiding because you feel you haven't 'earned' them yet. Make one this week.",
  },
  {
    letter: "I",
    name: "Integrity",
    icon: Shield,
    color: "text-teal-500",
    bg: "bg-teal-500/10",
    tagline: "Your word to yourself is the currency.",
    body: "Integrity is not just moral honesty with others. It's structural honesty with yourself: doing what you said you'd do when nobody is watching. Broken promises to yourself compound faster than broken promises to anyone else. That's where confidence goes to die.",
    practice: "Pick one commitment you keep breaking with yourself. Cut it in half. Keep the smaller version for 30 days.",
  },
  {
    letter: "L",
    name: "Learning",
    icon: BookOpen,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    tagline: "Stay a student of the thing you lead.",
    body: "The moment you stop learning your craft, your industry, and your own patterns, decay begins. Learning is not consumption. It's application: reading, reflecting, testing, adjusting. Leaders who plateau usually stopped studying the moment they got the title.",
    practice: "Pick one book, one mentor, and one metric per quarter. Report progress on all three to someone who won't flinch.",
  },
  {
    letter: "L",
    name: "Leverage",
    icon: TrendingUp,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    tagline: "Multiply, don't just work harder.",
    body: "Leverage is the difference between working in the business and building one that works without you. It shows up as systems, people, capital, media, and IP. Without leverage, every dollar you earn requires a fresh trade of your time. With it, past effort keeps producing.",
    practice: "Audit last week. Circle every task only you can do. Everything uncircled becomes a system, hire, or delete this quarter.",
  },
];

const faqs = [
  {
    q: "What is the I WILL framework?",
    a: "It's a five-part leadership and mindset system created by Dr. Lyman Montgomery: Intention, Worth, Integrity, Learning, and Leverage. It's the operating system behind the From I CAN'T to I WILL body of work: coaching, keynotes, books, and the podcast.",
  },
  {
    q: "Who is it for?",
    a: "CEOs, agency owners, mission-driven founders, and executives who are technically capable but stuck in patterns of over-work, under-pricing, or self-doubt. It also serves compliance leaders and coaches building their own practices.",
  },
  {
    q: "How is this different from generic mindset coaching?",
    a: "Most mindset work stops at affirmation. I WILL forces structural change: pricing, calendar, contracts, systems, and metrics. Belief without new behavior is a mood, not a framework.",
  },
  {
    q: "How do I start applying it?",
    a: "Pick one pillar where you're weakest this quarter. Run the practice listed under that pillar for 30 days. Then add the next. Trying to install all five at once is why most frameworks fail.",
  },
  {
    q: "Where can I go deeper?",
    a: "Subscribe to the I WILL Letter for the weekly application, listen to the From I CAN'T to I WILL podcast, or book a strategy call to map the framework to your business directly.",
  },
];

const IWillFramework = () => {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <Helmet>
        <title>The I WILL Framework: Intention, Worth, Integrity, Learning, Leverage</title>
        <meta
          name="description"
          content="Dr. Lyman Montgomery's I WILL framework: the five-pillar operating system for leaders moving from I CAN'T to I WILL. Intention, Worth, Integrity, Learning, Leverage."
        />
        <link rel="canonical" href={`${SITE_URL}/i-will-framework`} />
        <meta property="og:title" content="The I WILL Framework by Dr. Lyman Montgomery" />
        <meta property="og:description" content="Intention, Worth, Integrity, Learning, Leverage: the five pillars for moving from I CAN'T to I WILL." />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`${SITE_URL}/i-will-framework`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <section className="relative py-20 md:py-28 bg-gradient-to-br from-primary/10 via-background to-accent/10">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <p className="text-sm uppercase tracking-widest text-accent font-semibold mb-4">
              The Framework Behind Everything
            </p>
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-foreground mb-6 leading-tight">
              The I WILL Framework™
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Five pillars that move leaders from I CAN'T to I WILL: Intention, Worth, Integrity, Learning, and Leverage.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/strategy-call">
                <Button size="lg" className="text-base px-8">
                  Map It To Your Business <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/i-will-letter">
                <Button size="lg" variant="outline" className="text-base px-8">
                  Subscribe to the I WILL Letter
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-3xl py-16">
          <h2 className="text-3xl font-heading font-bold mb-6">Why This Exists</h2>
          <div className="prose prose-lg max-w-none text-muted-foreground">
            <p>
              Most leaders don't lack talent. They lack a system for turning intention into repeated action.
              After 35+ years coaching CEOs, agency owners, and compliance executives, one pattern kept
              surfacing: the gap between what people said they'd do and what they actually did was never
              about ability. It was about the five things below.
            </p>
            <p>
              I WILL is not a slogan. It's a checklist you can run against any decision, quarter, hire,
              price, or promise. When one pillar is weak, results wobble in a predictable way. When all
              five are aligned, execution stops feeling heroic and starts feeling ordinary.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-5xl py-8 space-y-6">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.name} className="border-border/60 overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row md:items-start gap-6">
                    <div className={`${p.bg} ${p.color} w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <span className={`text-5xl font-heading font-bold ${p.color}`}>{p.letter}</span>
                        <h3 className="text-2xl md:text-3xl font-heading font-bold">{p.name}</h3>
                      </div>
                      <p className={`text-lg font-medium ${p.color}`}>{p.tagline}</p>
                      <p className="text-muted-foreground leading-relaxed">{p.body}</p>
                      <div className="mt-4 p-4 rounded-lg bg-muted/40 border border-border/40">
                        <p className="text-sm font-semibold mb-1 uppercase tracking-wide text-foreground/80">
                          This week's practice
                        </p>
                        <p className="text-sm text-muted-foreground">{p.practice}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="container mx-auto px-4 max-w-3xl py-16">
          <h2 className="text-3xl font-heading font-bold mb-6">How To Install It</h2>
          <div className="space-y-4">
            {[
              "Pick the pillar where you're weakest this quarter. Not the flashiest. The weakest.",
              "Run its one practice for 30 days. No skipping, no substitutions.",
              "Track one metric that would move if the pillar strengthened (revenue, hours reclaimed, promises kept).",
              "At day 30, add the next weakest pillar. Keep running the first.",
              "By month five, all five pillars are running as habits, not projects.",
            ].map((step, i) => (
              <div key={i} className="flex gap-4 items-start">
                <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0 mt-1" />
                <p className="text-muted-foreground">{step}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 max-w-3xl py-16 border-t border-border/30">
          <h2 className="text-3xl font-heading font-bold mb-8 text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <details key={i} className="group rounded-lg border border-border/50 p-5 open:bg-muted/30">
                <summary className="cursor-pointer font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0" />
                  {f.q}
                </summary>
                <p className="mt-3 text-muted-foreground pl-6">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-primary/5 py-20 mt-8">
          <div className="container mx-auto px-4 max-w-3xl text-center">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              Ready to Run the Framework?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Get the I WILL Letter each week: one pillar, one practice, one story of a leader who moved from I CAN'T to I WILL.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/i-will-letter">
                <Button size="lg" className="px-8">
                  Subscribe Free <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/strategy-call">
                <Button size="lg" variant="outline" className="px-8">
                  Book a Strategy Call
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default IWillFramework;
