import { useRef } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Printer, CheckCircle, Target, Compass, Shield, Users, Lightbulb, Save, Star, StickyNote } from "lucide-react";
import { useNavigate } from "react-router-dom";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useGuideProgress } from "@/hooks/useGuideProgress";

const steps = [
  {
    icon: Compass,
    number: "01",
    title: "Clarify Your Calling in Under 10 Minutes",
    content: `Before you can lead others, you must be clear about where you're going — and why. Most leaders operate from obligation, not calling. That's why burnout, misalignment, and mission drift are so common.`,
    action: [
      "Write down the one problem you were born to solve.",
      "Identify who you are called to serve — be specific (not \"everyone\").",
      "Ask yourself: \"If money weren't a factor, what would I still do?\"",
    ],
    insight: "Your calling is where your deepest passion meets the world's deepest need. When these align, you don't just lead — you lead with conviction.",
  },
  {
    icon: Target,
    number: "02",
    title: "Align Your Identity Before Your Strategy",
    content: `Strategy without identity is just noise. Many leaders build plans on borrowed visions — copying someone else's model instead of building from their own foundation. Whether you're a believer wrestling with Greek culture, an agency owner under compliance pressure, or an executive seeking purpose — identity comes first.`,
    action: [
      "List 3 non-negotiable values that define your leadership.",
      "Identify one area where you've been leading from someone else's playbook.",
      "Commit to one change this week that reflects who you truly are.",
    ],
    insight: "You cannot lead authentically until you've answered the question: \"Who am I when no one is watching?\"",
  },
  {
    icon: Shield,
    number: "03",
    title: "Avoid the #1 Compliance Mistake Agency Owners Make",
    content: `The biggest mistake agency owners make isn't a missing form or a late filing. It's assuming compliance is just paperwork. Compliance is culture. When your team doesn't understand the "why" behind policies, no audit-prep checklist will save you.`,
    action: [
      "Review your current compliance training — is it behavior-based or just policy-based?",
      "Schedule one team huddle this month focused on \"why we do what we do.\"",
      "Identify your biggest compliance vulnerability and create a 30-day fix plan.",
    ],
    insight: "DODD agencies that pass reviews consistently aren't just compliant — they've built a culture where quality care and documentation are inseparable.",
  },
  {
    icon: Users,
    number: "04",
    title: "Build Systems That Protect Your Mission",
    content: `Passion without systems leads to chaos. Systems without passion lead to bureaucracy. The leaders who make lasting impact are those who build structures around their mission — not the other way around. Your systems should serve your calling, not suffocate it.`,
    action: [
      "Map your top 3 recurring leadership bottlenecks.",
      "For each bottleneck, identify whether it's a people, process, or priority problem.",
      "Create one simple SOP (Standard Operating Procedure) for your most repeated task.",
    ],
    insight: "Freedom isn't the absence of structure — it's the result of the right structure. Focus is freedom.",
  },
  {
    icon: Lightbulb,
    number: "05",
    title: "Lead with Conviction, Not Compromise",
    content: `The world doesn't need more leaders who play it safe. It needs leaders who stand for something. Whether you're navigating Greek Life culture, leading a faith-based organization, or scaling an agency — the temptation to water down your message is real. Don't. The leaders who change the world are the ones who refuse to separate who they are from what they do.`,
    action: [
      "Identify one belief or value you've been minimizing in your leadership.",
      "Have one honest conversation this week that you've been avoiding.",
      "Write a one-sentence leadership declaration and post it where you'll see it daily.",
    ],
    insight: "Conviction doesn't make you rigid — it makes you reliable. People follow leaders they can trust, and trust begins with consistency.",
  },
];

const SCORE_LABELS = ["Not started", "Beginning", "Developing", "Confident", "Strong", "Mastered"];
const SCORE_COLORS = ["bg-muted", "bg-destructive/60", "bg-orange-400", "bg-yellow-400", "bg-accent/70", "bg-accent"];

const FreeGuide = () => {
  const navigate = useNavigate();
  const resultsRef = useRef<HTMLDivElement>(null);
  const actionsPerStep = steps.map(s => s.action.length);
  const {
    steps: progress,
    updateStep,
    toggleCheck,
    saveToAccount,
    saving,
    userId,
    progressPct,
    totalChecked,
    totalItems,
    totalScore,
    maxScore,
  } = useGuideProgress("free-guide", steps.length, actionsPerStep);

  const getGrade = () => {
    const pct = (totalScore / maxScore) * 100;
    if (pct >= 80) return { label: "Focused Leader", color: "text-accent", emoji: "🏆" };
    if (pct >= 60) return { label: "Emerging Leader", color: "text-primary", emoji: "🌟" };
    if (pct >= 40) return { label: "Growing Leader", color: "text-yellow-500", emoji: "📈" };
    return { label: "Starting Leader", color: "text-muted-foreground", emoji: "🌱" };
  };

  const grade = getGrade();

  const handlePrintResults = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>The Focused Leader's Starter Guide | Dr. Lyman Montgomery</title>
        <meta name="description" content="5 actionable steps to align your faith, sharpen your leadership, and build systems that protect your mission." />
        <link rel="canonical" href="https://www.coachlyman.com/free-guide" />
        <meta property="og:title" content="The Focused Leader's Starter Guide | Dr. Lyman Montgomery" />
        <meta property="og:description" content="5 actionable steps to align your faith, sharpen your leadership, and build systems that protect your mission." />
        <meta property="og:url" content="https://www.coachlyman.com/free-guide" />
        <meta property="og:type" content="article" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "The Focused Leader's Starter Guide",
          description: "5 actionable steps to align your faith, sharpen your leadership, and build systems that protect your mission.",
          author: { "@type": "Person", name: "Dr. Lyman A. Montgomery", url: "https://www.coachlyman.com" },
          publisher: { "@type": "Organization", name: "CoachLyman.com", url: "https://www.coachlyman.com" },
          url: "https://www.coachlyman.com/free-guide",
          isAccessibleForFree: true
        })}</script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Free Guide" }]} />

      {/* Print-friendly styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-break { page-break-before: always; }
          .print-only { display: block !important; }
          body { font-size: 12pt; }
          .print-results { break-inside: avoid; }
        }
        .print-only { display: none; }
      `}</style>

      {/* Top bar with progress */}
      <div className="no-print sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="container mx-auto px-4 py-3 space-y-2">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            <div className="flex items-center gap-2">
              {userId && (
                <Button variant="outline" size="sm" onClick={saveToAccount} disabled={saving} className="gap-2">
                  <Save className="w-4 h-4" />
                  {saving ? "Saving..." : "Save to Account"}
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handlePrintResults} className="gap-2">
                <Printer className="w-4 h-4" /> Print Results
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Progress value={progressPct} className="flex-1 h-2" />
            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
              {totalChecked}/{totalItems} actions · {progressPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Cover */}
      <header className="py-20 bg-gradient-to-br from-primary/15 via-secondary/8 to-accent/10">
        <div className="container mx-auto px-4 max-w-3xl text-center space-y-6">
          <p className="text-accent font-semibold uppercase tracking-widest text-sm">Interactive Leadership Guide</p>
          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            The Focused Leader's Starter Guide
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            5 actionable steps to align your faith, sharpen your leadership, and build systems that protect your mission.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <img src={drLymanHeadshot} alt="Dr. Lyman Montgomery" className="w-16 h-16 rounded-full object-cover object-top border-2 border-accent/30" loading="lazy" width={64} height={64} />
            <div className="text-left">
              <p className="font-bold">Dr. Lyman A. Montgomery</p>
              <p className="text-sm text-muted-foreground">Leadership Coach · Compliance Consultant · Author</p>
            </div>
          </div>
        </div>
      </header>

      {/* Introduction */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="prose prose-lg max-w-none">
            <h2 className="font-heading text-3xl font-bold mb-6 text-foreground">Why This Guide Exists</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-4">
              For over two decades, I've worked with leaders — agency owners, Greek Life members, pastors, executives, and mission-driven professionals — who share a common struggle: they know they were made for more, but they can't seem to get the pieces to align.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-4">
              Their faith says one thing. Their environment says another. Their business demands systems they haven't built. Their identity feels fractured between who they are and what they do.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              This guide gives you five concrete steps to start closing those gaps — not with theory, but with actions you can take today. Whether you lead an agency, a ministry, or a movement, these steps will help you lead with more clarity, conviction, and impact.
            </p>
          </div>

          {/* How to use callout */}
          <div className="mt-8 rounded-xl border-2 border-accent/20 bg-accent/5 p-6">
            <h3 className="font-heading font-bold text-lg flex items-center gap-2 mb-3">
              <StickyNote className="w-5 h-5 text-accent" />
              How to Use This Interactive Guide
            </h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✅ <strong>Check off</strong> each action step as you complete it</li>
              <li>📝 <strong>Add notes</strong> to capture your thoughts and reflections</li>
              <li>⭐ <strong>Rate yourself</strong> (1–5) on each step for a leadership score</li>
              <li>📊 Track your <strong>progress</strong> in the top bar</li>
              <li>🖨️ <strong>Print your results</strong> when complete</li>
              {!userId && <li>💾 <strong>Sign in</strong> to save progress to your account</li>}
            </ul>
          </div>
        </div>
      </section>

      {/* Steps */}
      {steps.map((step, index) => {
        const Icon = step.icon;
        const stepProgress = progress[index];
        const checkedCount = stepProgress.checkedItems.filter(Boolean).length;

        return (
          <section key={index} className={`py-16 ${index % 2 === 0 ? "bg-muted/30" : "bg-background"} print-break`}>
            <div className="container mx-auto px-4 max-w-3xl space-y-8">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20">
                  <Icon className="w-7 h-7 text-accent" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <p className="text-accent font-bold text-sm tracking-widest">STEP {step.number}</p>
                    <span className="text-xs text-muted-foreground">
                      {checkedCount}/{step.action.length} complete
                    </span>
                  </div>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold">{step.title}</h2>
                </div>
              </div>

              <p className="text-lg text-muted-foreground leading-relaxed">{step.content}</p>

              {/* Interactive action steps with checkboxes */}
              <div className="bg-card border-2 border-accent/20 rounded-xl p-6 space-y-4">
                <h3 className="font-heading font-bold text-lg">Action Steps</h3>
                <ul className="space-y-3">
                  {step.action.map((a, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <button
                        onClick={() => toggleCheck(index, i)}
                        className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                          stepProgress.checkedItems[i]
                            ? "bg-accent border-accent text-accent-foreground"
                            : "border-muted-foreground/30 hover:border-accent/50"
                        }`}
                        aria-label={`Mark "${a}" as ${stepProgress.checkedItems[i] ? "incomplete" : "complete"}`}
                      >
                        {stepProgress.checkedItems[i] && <CheckCircle className="w-4 h-4" />}
                      </button>
                      <span className={`text-foreground ${stepProgress.checkedItems[i] ? "line-through opacity-60" : ""}`}>
                        {a}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <blockquote className="border-l-4 border-accent pl-6 py-2 italic text-muted-foreground text-lg">
                {step.insight}
              </blockquote>

              {/* Self-assessment */}
              <div className="bg-card border rounded-xl p-6 space-y-3">
                <h3 className="font-heading font-bold text-sm flex items-center gap-2">
                  <Star className="w-4 h-4 text-accent" />
                  Self-Assessment: How confident are you in this area?
                </h3>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(score => (
                    <button
                      key={score}
                      onClick={() => updateStep(index, { selfScore: score })}
                      className={`w-10 h-10 rounded-lg font-bold text-sm transition-all ${
                        stepProgress.selfScore >= score
                          ? `${SCORE_COLORS[score]} text-white shadow-md scale-105`
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                  <span className="text-xs text-muted-foreground ml-2">
                    {SCORE_LABELS[stepProgress.selfScore]}
                  </span>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <StickyNote className="w-4 h-4 text-muted-foreground" />
                  My Notes & Reflections
                </label>
                <Textarea
                  value={stepProgress.notes}
                  onChange={e => updateStep(index, { notes: e.target.value })}
                  placeholder={`Your thoughts on "${step.title}"...`}
                  rows={3}
                  className="resize-none"
                />
              </div>
            </div>
          </section>
        );
      })}

      {/* Results Summary — always visible, printable */}
      <section ref={resultsRef} className="py-20 bg-gradient-to-br from-primary/10 via-accent/5 to-secondary/10 print-break print-results">
        <div className="container mx-auto px-4 max-w-3xl space-y-8">
          <div className="text-center space-y-4">
            <p className="text-5xl">{grade.emoji}</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold">Your Leadership Scorecard</h2>
            <p className={`text-2xl font-bold ${grade.color}`}>{grade.label}</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-card rounded-xl border p-6 text-center">
              <p className="text-3xl font-bold text-accent">{progressPct}%</p>
              <p className="text-sm text-muted-foreground">Actions Complete</p>
            </div>
            <div className="bg-card rounded-xl border p-6 text-center">
              <p className="text-3xl font-bold text-primary">{totalScore}/{maxScore}</p>
              <p className="text-sm text-muted-foreground">Confidence Score</p>
            </div>
            <div className="bg-card rounded-xl border p-6 text-center">
              <p className="text-3xl font-bold text-foreground">{totalChecked}/{totalItems}</p>
              <p className="text-sm text-muted-foreground">Steps Checked</p>
            </div>
          </div>

          {/* Per-step summary */}
          <div className="space-y-3">
            {steps.map((step, i) => {
              const sp = progress[i];
              const checked = sp.checkedItems.filter(Boolean).length;
              return (
                <div key={i} className="bg-card rounded-lg border p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm">Step {step.number}: {step.title}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{checked}/{step.action.length} ✅</span>
                      <span>Score: {sp.selfScore}/5 ⭐</span>
                    </div>
                  </div>
                  {sp.notes && (
                    <p className="text-sm text-muted-foreground italic border-l-2 border-accent/30 pl-3">
                      {sp.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Print header for print only */}
          <div className="print-only text-center border-t pt-6 mt-8">
            <p className="text-sm text-muted-foreground">The Focused Leader's Starter Guide — Results for ________________________</p>
            <p className="text-xs text-muted-foreground mt-1">Date: {new Date().toLocaleDateString()} · CoachLyman.com</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center no-print pt-4">
            <Button
              size="lg"
              onClick={handlePrintResults}
              variant="outline"
              className="gap-2"
            >
              <Printer className="w-4 h-4" /> Print / Save Results as PDF
            </Button>
            {userId && (
              <Button size="lg" onClick={saveToAccount} disabled={saving} className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground">
                <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save to Account"}
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-secondary/10 via-accent/8 to-primary/5 no-print">
        <div className="container mx-auto px-4 max-w-3xl text-center space-y-8">
          <h2 className="font-heading text-3xl md:text-4xl font-bold">What's Your Next Step?</h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            This guide is just the beginning. If you're ready for deeper transformation — whether that means leadership coaching, compliance consulting, or reconciling your faith and identity — I'd love to connect.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
              onClick={() => navigate("/funnel/free-guide")}
            >
              🚀 Accelerate Your Growth — Grab the Playbook
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => window.open("https://koalendar.com/e/meet-with-lyman-montgomery", "_blank", "noopener,noreferrer")}
            >
              Book a Free Clarity Call
            </Button>
          </div>
          <p className="text-accent font-semibold italic text-lg pt-4">"Focus is Freedom."</p>
          <p className="text-muted-foreground">— Dr. Lyman A. Montgomery</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 border-t py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} CoachLyman.com — Focused Driven™ Leadership Ecosystem</p>
          <div className="flex justify-center gap-6 mt-4">
            <a href="/privacy-policy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacy</a>
            <a href="/terms-of-service" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Terms</a>
            <a href="/#contact" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default FreeGuide;
