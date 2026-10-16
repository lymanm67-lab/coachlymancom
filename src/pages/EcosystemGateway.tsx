import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import { Building2, GraduationCap, Compass, ChevronDown, HelpCircle, Play, ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAudienceSegment, type AudienceSegment } from "@/hooks/useAudienceSegment";
import gatewayPoster from "@/assets/gateway-intro-poster.jpg";

type SegmentId = "agency" | "coaching" | "greek";

const segments: Array<{
  id: SegmentId;
  icon: typeof Building2;
  title: string;
  description: string;
  cta: string;
  forYou: string[];
  signs: string[];
  youGet: string[];
}> = [
  {
    id: "agency",
    icon: Building2,
    title: "Agency Owner or Entrepreneur",
    description: "Build a compliant, structured business that protects your revenue, passes audits, and scales with confidence.",
    cta: "Start Building My Agency",
    forYou: [
      "You own or run a service business, agency, or consultancy",
      "You bill clients and need contracts, invoices, and audit-ready records",
      "You want systems that scale without breaking compliance",
    ],
    signs: [
      "You're worried about an audit, lawsuit, or losing revenue to a paperwork mistake",
      "You're scaling and your back office can't keep up",
      "You want one place to run proposals, invoicing, and client delivery",
    ],
    youGet: [
      "Compliance ERP and document automation",
      "Proposal, contract, and invoice workflow",
      "Operational coaching from Dr. Lyman Montgomery",
    ],
  },
  {
    id: "coaching",
    icon: Compass,
    title: "Leadership Development Seeker",
    description: "Gain clarity, confidence, and direction through coaching, so you can grow personally and lead effectively.",
    cta: "Start My Growth Journey",
    forYou: [
      "You're an executive, manager, or aspiring leader",
      "You want a coach, not another course",
      "You need clarity on direction, identity, or next move",
    ],
    signs: [
      "You feel stuck, plateaued, or unclear on your next step",
      "You lead people but were never taught how",
      "You want frameworks you can actually apply on Monday",
    ],
    youGet: [
      "1:1 and group coaching with proven frameworks",
      "The I WILL™ and F.I.S.T.™ leadership systems",
      "Audio library, ebooks, and live sessions",
    ],
  },
  {
    id: "greek",
    icon: GraduationCap,
    title: "Pastor, Ministry Leader, or Greek Life Member",
    description: "Explore faith, leadership, and identity with clarity, and learn how to align your beliefs, influence, and calling.",
    cta: "Explore My Faith Path",
    forYou: [
      "You're a pastor, ministry leader, or person of faith",
      "You're a current or former member of a Greek-letter organization",
      "You want to reconcile faith, leadership, and identity",
    ],
    signs: [
      "You're wrestling with whether faith and Greek life can coexist",
      "You lead a congregation and want a clearer leadership framework",
      "You want honest, biblical answers without judgment",
    ],
    youGet: [
      "The PROOF™ framework and Sacred Greeks resources",
      "Pastoral leadership coaching",
      "Faith-rooted clarity tools and community",
    ],
  },
];

// 3-question quiz logic — score per segment, highest wins
const quizQuestions: Array<{
  q: string;
  options: Array<{ label: string; weights: Record<SegmentId, number> }>;
}> = [
  {
    q: "Which best describes you right now?",
    options: [
      { label: "I run a business and have clients to deliver to", weights: { agency: 3, coaching: 0, greek: 0 } },
      { label: "I lead people inside an organization", weights: { agency: 1, coaching: 3, greek: 0 } },
      { label: "I lead in ministry, faith, or a Greek-letter org", weights: { agency: 0, coaching: 1, greek: 3 } },
      { label: "I'm exploring all three", weights: { agency: 1, coaching: 1, greek: 1 } },
    ],
  },
  {
    q: "What's your biggest pain right now?",
    options: [
      { label: "Compliance, contracts, or audit risk", weights: { agency: 3, coaching: 0, greek: 0 } },
      { label: "Feeling stuck, unclear, or plateaued", weights: { agency: 0, coaching: 3, greek: 1 } },
      { label: "Reconciling faith, identity, and leadership", weights: { agency: 0, coaching: 0, greek: 3 } },
      { label: "Scaling without breaking what works", weights: { agency: 2, coaching: 2, greek: 0 } },
    ],
  },
  {
    q: "What outcome would change the next 90 days?",
    options: [
      { label: "Audit-ready ops and predictable revenue", weights: { agency: 3, coaching: 0, greek: 0 } },
      { label: "A clear plan and a coach in my corner", weights: { agency: 0, coaching: 3, greek: 0 } },
      { label: "Honest answers about faith and calling", weights: { agency: 0, coaching: 0, greek: 3 } },
      { label: "Leading my team with more confidence", weights: { agency: 1, coaching: 3, greek: 1 } },
    ],
  },
];

const EcosystemGateway = () => {
  const navigate = useNavigate();
  const { setSegment } = useAudienceSegment();

  const [helpOpen, setHelpOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [scores, setScores] = useState<Record<SegmentId, number>>({ agency: 0, coaching: 0, greek: 0 });
  const [recommended, setRecommended] = useState<SegmentId | null>(null);

  const handleQuizAnswer = (weights: Record<SegmentId, number>) => {
    const next: Record<SegmentId, number> = {
      agency: scores.agency + weights.agency,
      coaching: scores.coaching + weights.coaching,
      greek: scores.greek + weights.greek,
    };
    setScores(next);
    if (quizStep + 1 < quizQuestions.length) {
      setQuizStep(quizStep + 1);
    } else {
      const winner = (Object.entries(next).sort((a, b) => b[1] - a[1])[0][0]) as SegmentId;
      setRecommended(winner);
    }
  };

  const resetQuiz = () => {
    setQuizStep(0);
    setScores({ agency: 0, coaching: 0, greek: 0 });
    setRecommended(null);
  };

  const choosePath = (id: SegmentId) => {
    setSegment(id as AudienceSegment);
    navigate("/");
  };

  const recommendedSeg = recommended ? segments.find((s) => s.id === recommended)! : null;

  return (
    <>
      <Helmet>
        <title>Find Your Path | Coach Lyman Ecosystem</title>
        <meta name="description" content="Watch a 23-second introduction and take the 3-question path finder. Discover the right program, platform, or coaching path for your leadership journey with Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/gateway" />
      </Helmet>

      <section className="relative min-h-screen flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-40" />
        <div className="container mx-auto px-4 py-16 md:py-20 relative z-10">
          {/* Header */}
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-4xl mx-auto text-center mb-10"
          >
            <motion.div variants={lineGrow} className="w-16 h-1 bg-accent mx-auto mb-6 rounded-full" />
            <motion.p variants={fadeUp} className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-4">
              Coach Lyman Ecosystem
            </motion.p>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Find Your Path to Clarity, Control, and Calling
            </motion.h1>
            <motion.p variants={fadeUp} className="text-base text-white/70 font-body max-w-2xl mx-auto">
              Watch the 23-second introduction below, then choose your path or take the quick path finder if you're not sure.
            </motion.p>
          </motion.div>

          {/* Intro video */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="max-w-3xl mx-auto mb-10"
          >
            <div className="relative rounded-2xl overflow-hidden border border-border/40 shadow-2xl bg-black aspect-video">
              <video
                className="w-full h-full object-cover"
                controls
                playsInline
                preload="metadata"
                poster={gatewayPoster}
              >
                <source src="/videos/coachlyman_loop_video.webm" type="video/webm" />
                <source src="/videos/coachlyman_loop_video.mp4" type="video/mp4" />
                Your browser does not support video playback.
              </video>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center gap-2 text-white/90 text-xs font-body">
                <Play className="w-3.5 h-3.5" />
                <span>Dr. Lyman Montgomery, Welcome and how to choose your path (23s)</span>
              </div>
            </div>
          </motion.div>

          {/* CTA row: choose path or quiz */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <p className="text-sm font-semibold text-accent uppercase tracking-wider font-body">Choose your path below</p>
            <ChevronDown className="w-5 h-5 text-accent animate-bounce sm:hidden" />
            <span className="hidden sm:inline text-white/30">|</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { resetQuiz(); setHelpOpen(true); }}
              className="border-accent/50 text-accent hover:bg-accent/10 hover:text-accent"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Not sure? Take the 30-second path finder
            </Button>
          </motion.div>
          <div className="max-w-4xl mx-auto text-center -mt-4 mb-8">
            <button
              type="button"
              onClick={() => { sessionStorage.setItem("gateway_shown", "1"); navigate("/"); }}
              className="text-sm text-white/60 underline underline-offset-4 hover:text-white"
            >
              Skip to the home page
            </button>
          </div>

          {/* Path cards */}
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            animate="visible"
            className="max-w-4xl mx-auto grid gap-4"
          >
            {segments.map((seg) => (
              <motion.div key={seg.id} variants={fadeUp}>
                <Card
                  className="cursor-pointer border-border/50 hover:border-accent/60 transition-all duration-300 bg-card/80 backdrop-blur-sm"
                  onClick={() => choosePath(seg.id)}
                >
                  <CardContent className="p-6 flex items-center gap-5">
                    <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <seg.icon className="w-7 h-7 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-heading text-lg font-bold mb-1">{seg.title}</h3>
                      <p className="text-sm text-muted-foreground font-body">{seg.description}</p>
                      <p className="text-xs font-semibold text-accent mt-2 uppercase tracking-wide flex items-center gap-1">
                        {seg.cta} <ArrowRight className="w-3 h-3" />
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="text-center text-sm text-white/50 font-body italic max-w-2xl mx-auto mt-8"
          >
            The longer you stay unclear, the harder it becomes to grow, lead, and stay in control.
          </motion.p>
        </div>
      </section>

      {/* Quiz + Comparison dialog */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Which path is right for you?</DialogTitle>
            <DialogDescription>
              Take the 3-question quiz, or compare all three paths side by side.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="quiz" className="mt-2">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="quiz">Path Finder Quiz</TabsTrigger>
              <TabsTrigger value="compare">Compare All Three</TabsTrigger>
            </TabsList>

            {/* Quiz tab */}
            <TabsContent value="quiz" className="mt-6">
              <AnimatePresence mode="wait">
                {!recommended ? (
                  <motion.div
                    key={`q-${quizStep}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      {quizQuestions.map((_, i) => (
                        <div
                          key={i}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            i <= quizStep ? "bg-accent" : "bg-muted"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                      Question {quizStep + 1} of {quizQuestions.length}
                    </p>
                    <h3 className="font-heading text-xl font-bold mb-4">{quizQuestions[quizStep].q}</h3>
                    <div className="grid gap-2">
                      {quizQuestions[quizStep].options.map((opt, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          className="justify-start text-left h-auto py-3 whitespace-normal"
                          onClick={() => handleQuizAnswer(opt.weights)}
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className="text-center"
                  >
                    <div className="w-14 h-14 rounded-full bg-accent/15 flex items-center justify-center mx-auto mb-3">
                      <CheckCircle2 className="w-7 h-7 text-accent" />
                    </div>
                    <p className="text-xs uppercase tracking-wider text-accent font-semibold mb-2">Your recommended path</p>
                    <h3 className="font-heading text-2xl font-bold mb-2">{recommendedSeg?.title}</h3>
                    <p className="text-sm text-muted-foreground mb-5 max-w-md mx-auto">{recommendedSeg?.description}</p>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center">
                      <Button onClick={() => recommended && choosePath(recommended)}>
                        {recommendedSeg?.cta} <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                      <Button variant="ghost" onClick={resetQuiz}>
                        <RotateCcw className="w-4 h-4 mr-1" /> Retake quiz
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </TabsContent>

            {/* Comparison tab */}
            <TabsContent value="compare" className="mt-6">
              <div className="grid gap-4">
                {segments.map((seg) => (
                  <Card key={seg.id} className="border-border/60">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <seg.icon className="w-5 h-5 text-accent" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-heading font-bold">{seg.title}</h4>
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <p className="font-semibold text-accent uppercase tracking-wider mb-1">Who it's for</p>
                          <ul className="space-y-1 text-muted-foreground">
                            {seg.forYou.map((x, i) => <li key={i}>• {x}</li>)}
                          </ul>
                        </div>
                        <div>
                          <p className="font-semibold text-accent uppercase tracking-wider mb-1">Signs you fit</p>
                          <ul className="space-y-1 text-muted-foreground">
                            {seg.signs.map((x, i) => <li key={i}>• {x}</li>)}
                          </ul>
                        </div>
                        <div>
                          <p className="font-semibold text-accent uppercase tracking-wider mb-1">What you get</p>
                          <ul className="space-y-1 text-muted-foreground">
                            {seg.youGet.map((x, i) => <li key={i}>• {x}</li>)}
                          </ul>
                        </div>
                      </div>
                      <div className="mt-3">
                        <Button size="sm" variant="outline" onClick={() => choosePath(seg.id)}>
                          {seg.cta} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EcosystemGateway;
