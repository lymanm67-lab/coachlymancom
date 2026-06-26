import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import IWillLetterSignup from "@/components/IWillLetterSignup";
import { ArrowRight, Sparkles, BookOpen, Target, Mic } from "lucide-react";

const SECTIONS = [
  { icon: Sparkles, title: "I WILL Think", body: "A mindset shift or leadership lesson to challenge limiting beliefs, fear, or excuses." },
  { icon: Target,   title: "I WILL Act",   body: "A practical step, strategy, or business move you can apply this week." },
  { icon: BookOpen, title: "I WILL Lead",  body: "A purpose-driven reflection on faith, culture, integrity, and legacy." },
  { icon: Mic,      title: "The I WILL Challenge", body: "One clear action and one reflection question to move from intention to execution." },
];

const IWillLetter = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>The I WILL Letter — Weekly Newsletter | Dr. Lyman Montgomery</title>
        <meta name="description" content="A weekly Thursday letter from Dr. Lyman Montgomery. One mindset shift, one story, one move — from I CAN'T to I WILL." />
        <link rel="canonical" href="https://www.coachlyman.com/i-will-letter" />
        <meta property="og:title" content="The I WILL Letter — Weekly Newsletter" />
        <meta property="og:description" content="One mindset shift, every Thursday. From I CAN'T to I WILL." />
        <meta property="og:url" content="https://www.coachlyman.com/i-will-letter" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Periodical",
          "name": "The I WILL Letter",
          "publisher": { "@type": "Person", "name": "Dr. Lyman Montgomery" },
          "issn": undefined,
          "url": "https://www.coachlyman.com/i-will-letter",
          "description": "Weekly newsletter on moving from I CAN'T to I WILL — mindset, leadership, and one action per week.",
        })}</script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "The I WILL Letter" }]} />

      {/* Hero */}
      <section className="relative pt-16 lg:pt-24 pb-16 overflow-hidden bg-dark-section">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--accent)/0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-black/40" />
        <div className="container mx-auto px-4 relative z-10 max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs uppercase tracking-wider text-white/80">
            <Sparkles className="h-3 w-3" /> New — launches Thursday, August 7
          </span>
          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold text-white" style={{ textShadow: "0 2px 24px rgba(0,0,0,0.6)" }}>
            Move from I CAN'T to I WILL
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-white/85 max-w-2xl mx-auto">
            Weekly insight, practical action steps, and purpose-driven leadership lessons from Dr. Lyman Montgomery. One unified movement: coaching, leadership, compliance, and Sacred Greeks.
          </p>

          <div className="mt-8 mx-auto max-w-xl rounded-2xl border border-white/15 bg-white/5 backdrop-blur p-5 text-left">
            <div className="text-xs uppercase tracking-wider text-amber-300 font-semibold mb-3">Subscribe and get instant access to:</div>
            <ul className="space-y-2 text-white/90 text-sm sm:text-base">
              <li className="flex gap-3"><span className="text-amber-300 font-bold">✓</span><span><strong>Clarity Starter Kit</strong> — the I CAN'T to I WILL playbook (PDF, instant)</span></li>
              <li className="flex gap-3"><span className="text-amber-300 font-bold">✓</span><span><strong>30 days free</strong> in the FocusDriven coaching app (unique code, emailed)</span></li>
              <li className="flex gap-3"><span className="text-amber-300 font-bold">✓</span><span><strong>The weekly I WILL Letter</strong> — clarity, confidence, action</span></li>
            </ul>
            <div className="mt-5">
              <IWillLetterSignup source="i-will-letter-hero" expanded />
            </div>
            <p className="mt-3 text-xs text-white/60 text-center">Free. No spam. Unsubscribe anytime.</p>
          </div>
          <p className="mt-4 text-sm text-white/60">
            Pairs with the <Link to="/podcast/i-cant-to-i-will" className="underline underline-offset-4 hover:text-white">I Can't to I Will™ podcast</Link>.
          </p>
        </div>
      </section>

      {/* What you get */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-center">What lands in your inbox</h2>
          <p className="mt-3 text-center text-muted-foreground max-w-2xl mx-auto">
            Four short sections. Built to be read in three minutes and acted on the same day.
          </p>
          <div className="mt-12 grid sm:grid-cols-2 gap-6">
            {SECTIONS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border bg-card p-6">
                <div className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-primary/10 text-primary mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="py-16 bg-dark-section text-white">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-3xl sm:text-4xl font-bold">Written for founders who are done waiting</h2>
          <p className="mt-4 text-white/80">
            Entrepreneurs, coaches, faith leaders, and operators who want clarity, not another inbox lecture.
            If you've ever said "I can't right now" — this letter is for you.
          </p>
          <div className="mt-8 max-w-xl mx-auto">
            <IWillLetterSignup source="i-will-letter-mid" />
          </div>
        </div>
      </section>

      {/* Tie-in CTA */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="text-2xl sm:text-3xl font-bold">Want the audio version of the journey?</h2>
          <p className="mt-3 text-muted-foreground">
            The letter drops Thursday mornings. The podcast drops the same day — same theme, deeper conversation.
          </p>
          <Link to="/podcast/i-cant-to-i-will" className="inline-flex items-center gap-2 mt-6 text-primary font-medium hover:underline">
            Listen to the I Can't to I Will™ podcast <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default IWillLetter;
