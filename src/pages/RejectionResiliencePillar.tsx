import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { ArrowRight, Compass, Brain, Zap, Trophy, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import PillarPageLinks from "@/components/PillarPageLinks";

const sections = [
  {
    title: "What Is Rejection Resilience?",
    content: "Rejection resilience is the trained ability to receive a 'no,' process it without emotional collapse, and convert the experience into strategic insight. It's not about being thick-skinned or ignoring pain — it's about building a neurological and psychological framework that transforms rejection from a threat into data.",
  },
  {
    title: "The Science Behind Fear of Rejection",
    content: "Neuroscience research from the University of Michigan shows that social rejection activates the same brain regions as physical pain. The anterior cingulate cortex and insula light up identically whether you stub your toe or get turned down for a promotion. This is why rejection 'hurts' — your brain literally processes it as physical injury. Understanding this science is the first step to rewiring your response.",
  },
  {
    title: "The CAN'T Framework™",
    content: "Dr. Lyman Montgomery's CAN'T Framework decodes every rejection into four root causes: Cost (the perceived risk is too high), Authority (the person can't make the decision), Need (they don't see the urgency), and Trust (the relationship isn't strong enough). When you decode rejection through this lens, you stop taking it personally and start responding strategically.",
  },
  {
    title: "Building Rejection Resilience: The F.I.S.T. Method",
    content: "The F.I.S.T. method is a real-time processing tool for handling rejection in the moment. Facts (what actually happened), Interpretation (the story you're telling yourself), Story (the deeper narrative driving that interpretation), and Truth (the objective reality once emotions settle). This four-step reframe takes less than 60 seconds and prevents reactive decision-making.",
  },
  {
    title: "Why Leaders Must Train for Rejection",
    content: "Every leadership function involves rejection risk: sales calls, pitch meetings, difficult conversations, performance reviews, board presentations, fundraising asks. Leaders who avoid rejection avoid leadership. Research shows that the most successful entrepreneurs hear 'no' an average of 44 times before a breakthrough yes. Rejection isn't the obstacle — the inability to process it is.",
  },
];

const RejectionResiliencePillar = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Rejection Resilience for Leaders: The Complete Guide | Coach Lyman</title>
      <meta name="description" content="Master rejection resilience with the CAN'T Framework™ and F.I.S.T. Method. Learn the science of rejection, build courage, and transform fear into leadership fuel." />
      <link rel="canonical" href="https://www.coachlyman.com/rejection-resilience" />
      <meta property="og:title" content="Rejection Resilience for Leaders: The Complete Guide" />
      <meta property="og:type" content="article" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: "Rejection Resilience for Leaders: The Complete Guide",
        author: { "@type": "Person", name: "Dr. Lyman Montgomery" },
        publisher: { "@type": "Organization", name: "CoachLyman.com" },
        datePublished: "2026-02-01",
        dateModified: "2026-03-16",
        mainEntityOfPage: "https://coachlyman.com/rejection-resilience",
      })}</script>
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          { "@type": "Question", name: "What is rejection resilience?", acceptedAnswer: { "@type": "Answer", text: "Rejection resilience is the trained ability to process a 'no' without emotional collapse and convert the experience into strategic insight for leadership growth." }},
          { "@type": "Question", name: "Can you train yourself to handle rejection better?", acceptedAnswer: { "@type": "Answer", text: "Yes. Research shows rejection resilience is a learnable skill. Tools like the CAN'T Framework and the 100 Rejections Challenge build measurable resilience over 30-90 days." }},
          { "@type": "Question", name: "What is the CAN'T Framework?", acceptedAnswer: { "@type": "Answer", text: "The CAN'T Framework decodes rejections into four root causes: Cost, Authority, Need, and Trust. It helps leaders respond strategically instead of emotionally." }},
        ],
      })}</script>
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How to Build Rejection Resilience",
        description: "A step-by-step method for building rejection resilience using the F.I.S.T. framework.",
        step: [
          { "@type": "HowToStep", name: "Facts", text: "Identify what actually happened — strip away assumptions and emotional overlay." },
          { "@type": "HowToStep", name: "Interpretation", text: "Notice the story you're telling yourself about what the rejection means." },
          { "@type": "HowToStep", name: "Story", text: "Trace the deeper narrative — often rooted in childhood or identity — driving that interpretation." },
          { "@type": "HowToStep", name: "Truth", text: "Arrive at the objective reality once emotions settle. Make decisions from this place." },
        ],
      })}</script>
    </Helmet>
    <Header />
    <main className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Rejection Resilience" }]} />
        
        <div className="mt-6 mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-2">Pillar Guide</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
            Rejection Resilience for Leaders: <span className="text-gradient">The Complete Guide</span>
          </h1>
          <p className="text-lg text-muted-foreground font-body max-w-2xl">
            The science, frameworks, and training systems that transform fear of rejection into your greatest leadership advantage.
          </p>
        </div>

        <div className="space-y-12">
          {sections.map((s, i) => (
            <section key={i}>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-4">{s.title}</h2>
              <p className="text-muted-foreground font-body leading-relaxed text-lg">{s.content}</p>
            </section>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: <Compass className="w-5 h-5" />, title: "Rejection Advantage™", link: "/rejection-advantage", desc: "Start the training platform" },
            { icon: <Brain className="w-5 h-5" />, title: "Take the Assessment", link: "/rejection-advantage/assessment", desc: "Measure your resilience" },
            { icon: <Trophy className="w-5 h-5" />, title: "100 Rejections Challenge", link: "/rejection-advantage/challenge", desc: "Build unstoppable courage" },
          ].map((card) => (
            <Link key={card.link} to={card.link} className="bg-card border border-border rounded-xl p-5 hover:border-accent transition-colors group">
              <div className="text-accent mb-2">{card.icon}</div>
              <h3 className="font-heading font-bold text-foreground group-hover:text-accent transition-colors">{card.title}</h3>
              <p className="text-sm text-muted-foreground font-body">{card.desc}</p>
            </Link>
          ))}
        </div>

        <div className="mt-16">
          <h3 className="font-heading text-xl font-bold text-foreground mb-4">Explore More Guides</h3>
          <PillarPageLinks exclude="/rejection-resilience" />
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

export default RejectionResiliencePillar;
