import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Target, Sparkles, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const SITE_URL = "https://www.coachlyman.com";

type AnswerKey = "budget" | "capacity" | "goal";
type Answer = "low" | "mid" | "high";

interface Question {
  key: AnswerKey;
  q: string;
  options: { value: Answer; label: string; hint: string }[];
}

const QUESTIONS: Question[] = [
  {
    key: "budget",
    q: "What's your monthly budget for outside coaching, training, or consulting?",
    options: [
      { value: "low", label: "Under $500/mo", hint: "Bootstrapping or self-funded" },
      { value: "mid", label: "$500 – $3,000/mo", hint: "Growing operation" },
      { value: "high", label: "$3,000+/mo", hint: "Established business with payroll" },
    ],
  },
  {
    key: "capacity",
    q: "How big is your team or operation today?",
    options: [
      { value: "low", label: "Just me (solo)", hint: "Founder / independent operator" },
      { value: "mid", label: "2 – 25 people", hint: "Small team or small agency" },
      { value: "high", label: "25+ or multi-site", hint: "Mid-market or scaling enterprise" },
    ],
  },
  {
    key: "goal",
    q: "What's your #1 priority for the next 90 days?",
    options: [
      { value: "low", label: "Personal growth + clarity", hint: "Faith, leadership, mindset" },
      { value: "mid", label: "Lead generation + revenue", hint: "More clients, more sales" },
      { value: "high", label: "Compliance + operational scale", hint: "Audits, systems, hiring" },
    ],
  },
];

interface Segment {
  name: string;
  pillar: "Coaching" | "Compliance" | "Faith";
  fitReason: string;
  opportunity: number;
  nextMoves: string[];
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
}

const SEGMENT_MAP: Record<string, Segment> = {
  // budget-capacity-goal
  "high-high-high": {
    name: "Multi-Site DSP / DODD Operator",
    pillar: "Compliance",
    fitReason: "You're operating at scale with real payroll, real audits, and real risk. The cost of a single compliance miss dwarfs the cost of a system.",
    opportunity: 95,
    nextMoves: [
      "Enterprise FocusOSHR rollout for compliance + onboarding",
      "$5K/mo Full Agency Consulting retainer",
      "Quarterly DODD compliance audits",
    ],
    primaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
    secondaryCta: { label: "Take the Compliance Scorecard", href: "/compliance-scorecard" },
  },
  "high-mid-high": {
    name: "Ohio DODD Agency Owner",
    pillar: "Compliance",
    fitReason: "You're the highest-fit segment in our entire ecosystem. Compliance pressure + capacity to invest = perfect timing for FocusOSHR.",
    opportunity: 98,
    nextMoves: [
      "FocusOSHR + DODD compliance audit",
      "Geo-targeted lead generation in Columbus / Cincinnati / Cleveland",
      "1:1 agency owner coaching",
    ],
    primaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
    secondaryCta: { label: "Take the Compliance Scorecard", href: "/compliance-scorecard" },
  },
  "high-low-high": {
    name: "DODD New License Applicant",
    pillar: "Compliance",
    fitReason: "Highest urgency in the market. You can't operate without compliance, and you have the capital to set it up right the first time.",
    opportunity: 92,
    nextMoves: [
      "DODD startup launch package",
      "Compliance audit + policy library",
      "FocusOSHR setup from day one",
    ],
    primaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
    secondaryCta: { label: "Take the Compliance Scorecard", href: "/compliance-scorecard" },
  },
  "high-mid-mid": {
    name: "Healthcare / Professional Practice Owner",
    pillar: "Coaching",
    fitReason: "High income, high pain, ready to invest. You need a Coaching + Compliance bundle that protects revenue while growing it.",
    opportunity: 88,
    nextMoves: [
      "$5K/mo retainer combining coaching + compliance",
      "ROI calculator to model payback",
      "Workflow Office System rollout",
    ],
    primaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
    secondaryCta: { label: "Run the ROI Calculator", href: "/roi-calculator" },
  },
  "high-low-mid": {
    name: "Solo Founder ($250K – $1M revenue)",
    pillar: "Coaching",
    fitReason: "You've proven the model and you have margin. Now it's about clarity, systems, and not burning out before you scale.",
    opportunity: 90,
    nextMoves: [
      "1:1 Focused Driven Coaching",
      "Prism Budget for financial command",
      "Workflow Office System for operational sanity",
    ],
    primaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
    secondaryCta: { label: "Take the Compliance Scorecard", href: "/compliance-scorecard" },
  },
  "mid-mid-mid": {
    name: "Independent Coach or Consultant",
    pillar: "Coaching",
    fitReason: "You're past the hobby stage. Your bottleneck is leverage — too many tabs, not enough systems.",
    opportunity: 82,
    nextMoves: [
      "Clarity Suite AI workers ($97/mo)",
      "Focused Driven OS course",
      "Affiliate program for revenue diversification",
    ],
    primaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
    secondaryCta: { label: "Take the Compliance Scorecard", href: "/compliance-scorecard" },
  },
  "mid-low-mid": {
    name: "Solo Operator / Side-Hustle Founder",
    pillar: "Coaching",
    fitReason: "You're scrappy and still building. The right tool stack matters more than another expensive coach.",
    opportunity: 75,
    nextMoves: [
      "Clarity Suite starter tier",
      "Workflow Office System",
      "Free ROI Calculator to price your services",
    ],
    primaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
    secondaryCta: { label: "Run the ROI Calculator", href: "/roi-calculator" },
  },
  "mid-low-low": {
    name: "Faith Leader / Pastor / Ministry Operator",
    pillar: "Faith",
    fitReason: "Your work is high-calling, mid-budget, deeply mission-driven. You need leadership formation that respects your context.",
    opportunity: 80,
    nextMoves: [
      "Sacred Greeks™ membership",
      "Faith leadership coaching",
      "P.R.O.O.F.™ framework training",
    ],
    primaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
    secondaryCta: { label: "Take the Compliance Scorecard", href: "/compliance-scorecard" },
  },
  "low-low-low": {
    name: "Youth Pastor / Campus Minister",
    pillar: "Faith",
    fitReason: "High urgency, low budget. Audio-first, low-ticket entry that delivers real spiritual + leadership ROI.",
    opportunity: 78,
    nextMoves: [
      "$9 – $37 audio library subscription",
      "Rejection Advantage™ starter kit",
      "Sacred Greeks™ podcast (free)",
    ],
    primaryCta: { label: "Browse the Audio Library", href: "/audio-library" },
    secondaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
  },
  "low-low-mid": {
    name: "Bootstrapped Solo Founder",
    pillar: "Coaching",
    fitReason: "You're early-stage with revenue ambition. Free tools + low-ticket products are your fastest path forward.",
    opportunity: 72,
    nextMoves: [
      "Free ROI Calculator + Compliance Scorecard",
      "$37 Rejection Advantage™ starter kit",
      "Audio Library subscription",
    ],
    primaryCta: { label: "Run the ROI Calculator", href: "/roi-calculator" },
    secondaryCta: { label: "Book a Strategy Call", href: "/strategy-call" },
  },
};

function pickSegment(answers: Record<AnswerKey, Answer>): Segment {
  const key = `${answers.budget}-${answers.capacity}-${answers.goal}`;
  return (
    SEGMENT_MAP[key] ||
    SEGMENT_MAP[`${answers.budget}-${answers.capacity}-mid`] ||
    SEGMENT_MAP[`${answers.budget}-low-${answers.goal}`] ||
    SEGMENT_MAP["mid-mid-mid"]
  );
}

const PILLAR_COLORS: Record<Segment["pillar"], string> = {
  Coaching: "bg-blue-500/10 text-blue-300 border-blue-500/30",
  Compliance: "bg-teal-500/10 text-teal-300 border-teal-500/30",
  Faith: "bg-amber-500/10 text-amber-300 border-amber-500/30",
};

export default function FindYourMarket() {
  const [step, setStep] = useState<"intro" | "quiz" | "gate" | "result">("intro");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Partial<Record<AnswerKey, Answer>>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const segment = step === "result" ? pickSegment(answers as Record<AnswerKey, Answer>) : null;

  const handleAnswer = (value: Answer) => {
    const q = QUESTIONS[currentQ];
    const next = { ...answers, [q.key]: value };
    setAnswers(next);
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      setStep("gate");
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({ title: "Enter a valid email", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      await supabase.from("funnel_leads").insert({
        email,
        name: name || null,
        step: "find-your-market",
        source_page: "/find-your-market",
        audience_segment: pickSegment(answers as Record<AnswerKey, Answer>).pillar.toLowerCase(),
        tags: ["quiz-lead", "market-finder"],
      });
      await supabase.from("broadcast_contacts" as any).upsert(
        { email, name: name || null, source: "find-your-market", tags: ["quiz-lead"] },
        { onConflict: "email" }
      );
      setStep("result");
    } catch (err: any) {
      toast({ title: "Could not save", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const progress = step === "intro" ? 0 : step === "quiz" ? ((currentQ + 1) / QUESTIONS.length) * 60 : step === "gate" ? 80 : 100;

  return (
    <>
      <Helmet>
        <title>Find Your Best Market — Free 60-Second Quiz | Coach Lyman</title>
        <meta name="description" content="Answer 3 questions and see which of the 8 highest-opportunity markets fits your business. Get a personalized segment match and your next moves." />
        <link rel="canonical" href={`${SITE_URL}/find-your-market`} />
        <meta property="og:title" content="Find Your Best Market — 60-Second Quiz" />
        <meta property="og:description" content="3 questions. See your highest-fit market segment and what to do next." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/find-your-market`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Find Your Best Market",
          about: "Match an entrepreneur, agency owner, or faith leader to their highest-opportunity coaching, compliance, or faith-based market segment.",
          url: `${SITE_URL}/find-your-market`,
        })}</script>
      </Helmet>

      <div className="min-h-screen bg-background py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-3">
              <Sparkles className="w-3 h-3 mr-1" /> 60-second quiz
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
              Find Your Best Market
            </h1>
            <p className="text-muted-foreground">
              3 questions. We&apos;ll match you to one of the 8 highest-opportunity segments and tell you exactly what to do next.
            </p>
          </div>

          <Progress value={progress} className="mb-6" />

          {step === "intro" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" /> What you&apos;ll get
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2 text-sm">
                  <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /> Your highest-fit market segment</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /> Why it fits and your opportunity score</li>
                  <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /> 3 specific next moves to act on this week</li>
                </ul>
                <Button size="lg" className="w-full" onClick={() => setStep("quiz")}>
                  Start the quiz <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          )}

          {step === "quiz" && (
            <Card>
              <CardHeader>
                <p className="text-xs text-muted-foreground">Question {currentQ + 1} of {QUESTIONS.length}</p>
                <CardTitle className="text-xl">{QUESTIONS[currentQ].q}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {QUESTIONS[currentQ].options.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => handleAnswer(opt.value)}
                    className="w-full text-left p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
                  >
                    <div className="font-medium">{opt.label}</div>
                    <div className="text-xs text-muted-foreground mt-1">{opt.hint}</div>
                  </button>
                ))}
              </CardContent>
            </Card>
          )}

          {step === "gate" && (
            <Card>
              <CardHeader>
                <CardTitle>Where should we send your match?</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Enter your email to unlock your segment recommendation and next moves.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUnlock} className="space-y-3">
                  <Input placeholder="First name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
                  <Input type="email" required placeholder="you@yourbusiness.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                  <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                    {submitting ? "Unlocking…" : "Show my market match"} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    No spam. Unsubscribe anytime. We&apos;ll send occasional growth resources.
                  </p>
                </form>
              </CardContent>
            </Card>
          )}

          {step === "result" && segment && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <Badge className={`w-fit mb-2 ${PILLAR_COLORS[segment.pillar]}`}>
                    {segment.pillar} pillar
                  </Badge>
                  <CardTitle className="text-2xl">{segment.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">Opportunity score: <span className="text-primary font-semibold">{segment.opportunity}/100</span></p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Why this fits you</h3>
                    <p className="text-sm text-muted-foreground">{segment.fitReason}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-2">Your 3 next moves</h3>
                    <ul className="space-y-2">
                      {segment.nextMoves.map((m, i) => (
                        <li key={i} className="flex gap-2 text-sm">
                          <span className="text-primary font-bold">{i + 1}.</span> {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <Button asChild size="lg" className="flex-1">
                      <Link to={segment.primaryCta.href}>{segment.primaryCta.label} <ArrowRight className="w-4 h-4 ml-2" /></Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="flex-1">
                      <Link to={segment.secondaryCta.href}>{segment.secondaryCta.label}</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-muted/30">
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-2">Want the full breakdown?</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Get the 2026 DODD &amp; Growth Market Report — TAM/SAM/SOM, affordability quadrant, and pitch templates for all 8 segments.
                  </p>
                  <Button asChild variant="secondary">
                    <Link to="/market-report-2026">Download the full report</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
