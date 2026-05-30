import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, BookOpen, Users, Award, CheckCircle, Target } from "lucide-react";
import { Link } from "react-router-dom";
import PillarPageLinks from "@/components/PillarPageLinks";
import PillarReel from "@/components/PillarReel";

const sections = [
  {
    title: "What Is Leadership Coaching?",
    content: "Leadership coaching is a structured, one-on-one development process where a trained coach helps leaders identify blind spots, build critical skills, and achieve measurable results. Unlike consulting (which gives answers) or therapy (which processes the past), coaching unlocks what's already inside you — your potential, vision, and courage to act.",
  },
  {
    title: "Why Leaders Need Coaching Now More Than Ever",
    content: "In 2026, leaders face unprecedented complexity: remote teams, generational shifts, compliance demands, and constant change. Research from the International Coaching Federation shows that 86% of organizations see a positive ROI from coaching, with a median return of 7x the initial investment. The leaders who thrive aren't the ones with all the answers — they're the ones with the right support.",
  },
  {
    title: "The Focused Driven™ Coaching Method",
    content: "Dr. Lyman Montgomery's Focused Driven™ method combines rejection resilience training, identity-based leadership frameworks, and accountability systems into a unified coaching approach. The method is built on three pillars: Clarity (knowing your calling), Systems (building repeatable processes), and Impact (measuring real-world results).",
  },
  {
    title: "Who Is Leadership Coaching For?",
    content: "Leadership coaching serves executives, entrepreneurs, pastors, HR directors, agency owners, and emerging leaders who are ready to level up. Whether you're navigating a career transition, scaling a team, or building a ministry, coaching provides the strategic partnership that accelerates growth.",
  },
  {
    title: "How to Choose the Right Leadership Coach",
    content: "Look for credentials (ICF certification, advanced degrees), relevant experience (industry alignment), a clear methodology (not just 'accountability calls'), and proven results (testimonials, case studies). The best coaches challenge your thinking, not just validate it.",
  },
];

const LeadershipCoachingPillar = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Leadership Coaching: The Complete Guide | Coach Lyman Montgomery</title>
      <meta name="description" content="Everything you need to know about leadership coaching — what it is, why it works, how to choose the right coach, and how Focused Driven™ coaching transforms leaders." />
      <link rel="canonical" href="https://www.coachlyman.com/leadership-coaching" />
      <meta property="og:title" content="Leadership Coaching: The Complete Guide" />
      <meta property="og:description" content="The definitive guide to leadership coaching by Dr. Lyman Montgomery. Learn what makes coaching effective and how to find the right fit." />
      <meta property="og:type" content="article" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: "Leadership Coaching: The Complete Guide",
        author: { "@type": "Person", name: "Dr. Lyman Montgomery", url: "https://coachlyman.com" },
        publisher: { "@type": "Organization", name: "CoachLyman.com" },
        datePublished: "2026-01-15",
        dateModified: "2026-03-16",
        description: "Everything you need to know about leadership coaching — what it is, why it works, and how Focused Driven™ coaching transforms leaders.",
        mainEntityOfPage: "https://coachlyman.com/leadership-coaching",
      })}</script>
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          { "@type": "Question", name: "What is leadership coaching?", acceptedAnswer: { "@type": "Answer", text: "Leadership coaching is a structured development process where a trained coach helps leaders identify blind spots, build skills, and achieve measurable results." }},
          { "@type": "Question", name: "How much does leadership coaching cost?", acceptedAnswer: { "@type": "Answer", text: "Leadership coaching ranges from $97/month for self-paced programs to $5,000+/month for executive 1-on-1 coaching. Coach Lyman offers plans starting at $97/month." }},
          { "@type": "Question", name: "Is leadership coaching worth it?", acceptedAnswer: { "@type": "Answer", text: "Yes. The ICF reports a median ROI of 7x for coaching investments. Leaders who receive coaching report improved confidence, decision-making, and team performance." }},
        ],
      })}</script>
    </Helmet>
    <Header />
    <main className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Leadership Coaching" }]} />
        
        <div className="mt-6 mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-2">Pillar Guide</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
            Leadership Coaching: <span className="text-gradient">The Complete Guide</span>
          </h1>
          <p className="text-lg text-muted-foreground font-body max-w-2xl">
            Everything you need to know about leadership coaching — what it is, why it works, and how the right coach can transform your career, team, and impact.
          </p>
        </div>

        <PillarReel src="https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/marketing-videos/coaching-reel.mp4" />

        <div className="space-y-12">
          {sections.map((s, i) => (
            <section key={i}>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-4">{s.title}</h2>
              <p className="text-muted-foreground font-body leading-relaxed text-lg">{s.content}</p>
            </section>
          ))}
        </div>

        {/* Internal links */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: <Target className="w-5 h-5" />, title: "Focused Driven™ Coaching", link: "/focus-driven-coaching", desc: "Explore the coaching program" },
            { icon: <Award className="w-5 h-5" />, title: "Results & Testimonials", link: "/results", desc: "See real transformations" },
            { icon: <Users className="w-5 h-5" />, title: "Book a Strategy Call", link: "/strategy-call", desc: "Start your journey" },
          ].map((card) => (
            <Link key={card.link} to={card.link} className="bg-card border border-border rounded-xl p-5 hover:border-accent transition-colors group">
              <div className="text-accent mb-2">{card.icon}</div>
              <h3 className="font-heading font-bold text-foreground group-hover:text-accent transition-colors">{card.title}</h3>
              <p className="text-sm text-muted-foreground font-body">{card.desc}</p>
            </Link>
          ))}
        </div>

        {/* Cross-links to other pillar pages */}
        <div className="mt-16">
          <h3 className="font-heading text-xl font-bold text-foreground mb-4">Explore More Guides</h3>
          <PillarPageLinks exclude="/leadership-coaching" />
        </div>

        <div className="mt-12 text-center">
          <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Link to="/pricing">View Plans & Pricing <ArrowRight className="w-4 h-4 ml-1" /></Link>
          </Button>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default LeadershipCoachingPillar;
