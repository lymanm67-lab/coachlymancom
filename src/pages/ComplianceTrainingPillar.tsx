import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Scale, FileCheck, AlertTriangle, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import PillarPageLinks from "@/components/PillarPageLinks";
import PillarReel from "@/components/PillarReel";

const sections = [
  {
    title: "What Is DODD Compliance?",
    content: "The Department of Developmental Disabilities (DODD) sets regulations that govern how agencies serve individuals with intellectual and developmental disabilities. Compliance means meeting every standard — from staff training and incident reporting to rights protection and medication administration. Non-compliance can result in citations, funding loss, or closure.",
  },
  {
    title: "Why Compliance Training Matters",
    content: "Compliance isn't just about avoiding penalties. It's about ensuring the safety, dignity, and quality of life for every individual served. Well-trained staff reduce incidents, improve outcomes, and create a culture of accountability. Agencies with structured compliance programs report 60% fewer critical incidents and significantly higher retention rates.",
  },
  {
    title: "The FocusOS™ Compliance System",
    content: "FocusOS™ is a complete compliance operating system built by Dr. Lyman Montgomery for DODD service providers. It combines real-time tracking dashboards, automated training schedules, incident reporting workflows, and audit preparation tools into one unified platform. FocusOS™ has helped agencies achieve perfect audit scores and maintain continuous compliance.",
  },
  {
    title: "Common Compliance Gaps",
    content: "The most frequent compliance failures include: expired staff certifications, incomplete incident documentation, missing rights acknowledgments, inadequate medication administration records, and insufficient abuse/neglect training. FocusOS™ addresses each of these with automated alerts and pre-built checklists.",
  },
  {
    title: "Building a Culture of Compliance",
    content: "The best compliance programs go beyond checklists. They build a culture where every team member understands why compliance matters and takes personal ownership. This requires consistent training, transparent communication, and leadership that models accountability from the top down.",
  },
];

const ComplianceTrainingPillar = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>DODD Compliance Training Guide | FocusOS™ by Coach Lyman</title>
      <meta name="description" content="The definitive guide to DODD compliance training. Learn how to build audit-ready systems, train staff effectively, and maintain continuous compliance with FocusOS™." />
      <link rel="canonical" href="https://www.coachlyman.com/compliance-training" />
      <meta property="og:title" content="DODD Compliance Training: The Complete Guide" />
      <meta property="og:type" content="article" />
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: "DODD Compliance Training: The Complete Guide",
        author: { "@type": "Person", name: "Dr. Lyman Montgomery" },
        publisher: { "@type": "Organization", name: "CoachLyman.com" },
        datePublished: "2026-01-20",
        dateModified: "2026-03-16",
        mainEntityOfPage: "https://coachlyman.com/compliance-training",
      })}</script>
      <script type="application/ld+json">{JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          { "@type": "Question", name: "What is DODD compliance?", acceptedAnswer: { "@type": "Answer", text: "DODD compliance refers to meeting all regulations set by the Department of Developmental Disabilities for agencies serving individuals with intellectual and developmental disabilities." }},
          { "@type": "Question", name: "How often should compliance training happen?", acceptedAnswer: { "@type": "Answer", text: "Most DODD regulations require annual retraining, but best practices recommend quarterly refreshers and real-time tracking of certification expirations." }},
          { "@type": "Question", name: "What is FocusOS?", acceptedAnswer: { "@type": "Answer", text: "FocusOS is a compliance operating system by Dr. Lyman Montgomery that combines tracking dashboards, automated training schedules, and audit preparation tools for DODD agencies." }},
        ],
      })}</script>
    </Helmet>
    <Header />
    <main className="pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Compliance Training" }]} />
        
        <div className="mt-6 mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-2">Pillar Guide</p>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
            DODD Compliance Training: <span className="text-gradient">The Complete Guide</span>
          </h1>
          <p className="text-lg text-muted-foreground font-body max-w-2xl">
            Everything agencies need to know about DODD compliance — from training requirements to building audit-ready systems.
          </p>
        </div>

        <PillarReel src="https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/marketing-videos/compliance-reel.mp4" />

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
            { icon: <Shield className="w-5 h-5" />, title: "FocusOS™ Platform", link: "/focused-driven-compliance", desc: "See the compliance system" },
            { icon: <FileCheck className="w-5 h-5" />, title: "Compliance Scorecard", link: "/compliance-scorecard", desc: "Assess your readiness" },
            { icon: <Scale className="w-5 h-5" />, title: "Book a Consultation", link: "/strategy-call", desc: "Get expert guidance" },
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
          <PillarPageLinks exclude="/compliance-training" />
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

export default ComplianceTrainingPillar;
