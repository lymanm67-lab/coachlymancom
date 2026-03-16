import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer, CheckCircle, Target, Compass, Shield, Users, Lightbulb } from "lucide-react";
import { useNavigate } from "react-router-dom";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";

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
    content: `The biggest mistake agency owners make isn't a missing form or a late filing. It's assuming compliance is just paperwork. Compliance is culture. When your team doesn't understand the \"why\" behind policies, no audit-prep checklist will save you.`,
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

const FreeGuide = () => {
  const navigate = useNavigate();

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
          body { font-size: 12pt; }
        }
      `}</style>

      {/* Top bar */}
      <div className="no-print sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Button>
          <Button variant="outline" onClick={() => window.print()} className="gap-2">
            <Printer className="w-4 h-4" /> Print / Save as PDF
          </Button>
        </div>
      </div>

      {/* Cover */}
      <header className="py-20 bg-gradient-to-br from-primary/15 via-secondary/8 to-accent/10">
        <div className="container mx-auto px-4 max-w-3xl text-center space-y-6">
          <p className="text-accent font-semibold uppercase tracking-widest text-sm">Free Leadership Guide</p>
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
        </div>
      </section>

      {/* Steps */}
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <section key={index} className={`py-16 ${index % 2 === 0 ? "bg-muted/30" : "bg-background"} print-break`}>
            <div className="container mx-auto px-4 max-w-3xl space-y-8">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20">
                  <Icon className="w-7 h-7 text-accent" />
                </div>
                <div>
                  <p className="text-accent font-bold text-sm tracking-widest">STEP {step.number}</p>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold">{step.title}</h2>
                </div>
              </div>

              <p className="text-lg text-muted-foreground leading-relaxed">{step.content}</p>

              <div className="bg-card border-2 border-accent/20 rounded-xl p-6 space-y-4">
                <h3 className="font-heading font-bold text-lg">Action Steps</h3>
                <ul className="space-y-3">
                  {step.action.map((a, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-foreground">{a}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <blockquote className="border-l-4 border-accent pl-6 py-2 italic text-muted-foreground text-lg">
                {step.insight}
              </blockquote>
            </div>
          </section>
        );
      })}

      {/* Closing / CTA */}
      <section className="py-20 bg-gradient-to-br from-secondary/10 via-accent/8 to-primary/5">
        <div className="container mx-auto px-4 max-w-3xl text-center space-y-8">
          <h2 className="font-heading text-3xl md:text-4xl font-bold">What's Your Next Step?</h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            This guide is just the beginning. If you're ready for deeper transformation — whether that means leadership coaching, compliance consulting, or reconciling your faith and identity — I'd love to connect.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center no-print">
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
              onClick={() => window.open("https://calendly.com/coachlyman", "_blank", "noopener,noreferrer")}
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
