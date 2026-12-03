import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Calendar, Check, Star, Shield, Clock, Users, ArrowRight, Award, BookOpen } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProofNumbers from "@/components/ProofNumbers";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";

const SITE_URL = "https://coachlyman.com";

const TESTIMONIALS = [
  { name: "Patricia W.", role: "Agency Owner", quote: "The strategy call alone gave me more clarity than months of trying to figure things out on my own. Dr. Montgomery immediately identified our three biggest compliance gaps." },
  { name: "Marcus L.", role: "Executive Director", quote: "I went in thinking I had a training problem. Dr. Montgomery showed me it was a systems problem. That one insight saved us from a potential citation." },
  { name: "Angela D.", role: "Program Administrator", quote: "Professional, thorough, and genuinely helpful. No pressure — just expert guidance that made me feel confident about our next steps." },
];

const AGENDA = [
  { time: "5 min", title: "Agency Overview", desc: "Quick review of your current operations and service types" },
  { time: "10 min", title: "Compliance Gap Assessment", desc: "Identify your highest-risk areas based on current DODD standards" },
  { time: "10 min", title: "Operational Guidance", desc: "Actionable recommendations you can implement immediately" },
  { time: "5 min", title: "Next Steps", desc: "Custom roadmap and program fit discussion" },
];

const StrategyCall = () => {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>Book a Strategy Call — DODD Compliance Consulting | Coach Lyman</title>
        <meta name="description" content="Schedule a free 30-minute compliance strategy session with Dr. Lyman Montgomery. Assess your agency's challenges and get a custom operational roadmap." />
        <link rel="canonical" href={`${SITE_URL}/strategy-call`} />
        <meta property="og:title" content="Book a Free Strategy Call — DODD Compliance" />
        <meta property="og:description" content="30-minute complimentary consultation with Dr. Lyman Montgomery for DODD provider agency owners." />
        <meta property="og:url" content={`${SITE_URL}/strategy-call`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          "name": "Free DODD Compliance Strategy Call",
          "description": "30-minute complimentary compliance strategy session with Dr. Lyman Montgomery for DODD provider agency owners.",
          "provider": {
            "@type": "Person",
            "name": "Dr. Lyman A. Montgomery",
            "url": "https://www.coachlyman.com",
            "jobTitle": "Leadership Coach & Compliance Consultant"
          },
          "url": `${SITE_URL}/strategy-call`,
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock"
          },
          "areaServed": { "@type": "Country", "name": "US" }
        })}</script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Strategy Call" }]} />

      {/* Hero */}
      <section className="relative min-h-[70vh] flex items-center" style={{ background: "linear-gradient(135deg, hsl(215 40% 10%), hsl(215 50% 6%))" }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,hsl(45_80%_50%/0.06),transparent_70%)]" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-4xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.div variants={fadeUp}>
                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 mb-4">COMPLIMENTARY SESSION</Badge>
              </motion.div>
              <motion.div variants={lineGrow} className="w-12 h-1 bg-amber-500 mb-6 rounded-full" />
              <motion.h1 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
                Your Agency Deserves<br />
                <span className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">Expert Guidance</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-white/70 font-body text-lg mb-6">
                Schedule a complimentary 30-minute strategy session with Dr. Lyman Montgomery to assess your compliance challenges and receive a custom operational roadmap.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 mb-8">
                {[
                  { icon: Clock, text: "30 minutes" },
                  { icon: Shield, text: "No obligation" },
                  { icon: Calendar, text: "Virtual meeting" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2 text-white/60 text-sm font-body">
                    <Icon className="w-4 h-4 text-amber-400" /> {text}
                  </div>
                ))}
              </motion.div>
              <motion.div variants={fadeUp}>
                <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="h-14 px-10 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg">
                    <Calendar className="w-5 h-5 mr-2" />
                    Schedule Your Strategy Call
                  </Button>
                </a>
              </motion.div>
            </div>

            {/* Session Agenda */}
            <motion.div variants={fadeUp}>
              <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
                <CardContent className="p-6">
                  <h3 className="font-heading font-bold text-white mb-4">Session Agenda</h3>
                  <div className="space-y-4">
                    {AGENDA.map((item, i) => (
                      <div key={item.title} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-xs font-bold">{i + 1}</div>
                          {i < AGENDA.length - 1 && <div className="w-px flex-1 bg-white/10 mt-1" />}
                        </div>
                        <div className="pb-4">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-heading font-bold text-white text-sm">{item.title}</span>
                            <Badge variant="outline" className="text-white/40 border-white/10 text-[10px]">{item.time}</Badge>
                          </div>
                          <p className="text-white/50 text-xs font-body">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Proof Numbers — trust anchor before commitment */}
      <ProofNumbers
        eyebrow="Track record"
        heading="Why agency owners book this call"
        stats={[
          { target: 200, suffix: "+", label: "Provider agencies advised" },
          { target: 20, suffix: "+", label: "Years in DODD compliance" },
          { target: 30, label: "Minutes to a custom roadmap" },
          { target: 0, prefix: "$", label: "Cost — fully complimentary" },
        ]}
        variant="light"
        accent="gold"
      />

      {/* About Dr. Montgomery */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-3xl mx-auto text-center">
            <motion.h2 variants={textReveal} className="font-heading text-3xl font-bold mb-4">Who You'll Meet</motion.h2>
            <motion.div variants={fadeUp} className="mb-6">
              <h3 className="font-heading text-xl font-bold">Dr. Lyman A. Montgomery III</h3>
              <p className="text-accent font-body text-sm font-semibold">Master Six Sigma Black Belt • DODD Compliance Consultant</p>
            </motion.div>
            <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { icon: Award, label: "Six Sigma Black Belt" },
                { icon: BookOpen, label: "6 Published Books" },
                { icon: Users, label: "200+ Organizations" },
                { icon: Calendar, label: "20+ Years Experience" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-2 p-3 rounded-lg bg-muted">
                  <Icon className="w-6 h-6 text-accent" />
                  <span className="text-xs font-body text-muted-foreground text-center">{label}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16" style={{ background: "var(--gradient-subtle)" }}>
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
            <motion.h2 variants={textReveal} className="font-heading text-2xl font-bold text-center mb-8">What Agency Owners Say</motion.h2>
            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <motion.div key={t.name} variants={fadeUp}>
                  <Card className="h-full">
                    <CardContent className="p-5">
                      <div className="flex gap-0.5 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />)}
                      </div>
                      <p className="text-xs font-body text-muted-foreground italic mb-3">"{t.quote}"</p>
                      <p className="font-heading font-bold text-xs">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground font-body">{t.role}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16" style={{ background: "linear-gradient(135deg, hsl(215 40% 10%), hsl(215 50% 6%))" }}>
        <div className="container mx-auto px-4 text-center">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.h2 variants={textReveal} className="font-heading text-3xl font-bold text-white mb-4">Take the First Step</motion.h2>
            <motion.p variants={fadeUp} className="text-white/60 font-body mb-8 max-w-lg mx-auto">
              Limited availability — strategy sessions fill up quickly. Secure your spot today.
            </motion.p>
            <motion.div variants={fadeUp}>
              <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="h-14 px-10 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white">
                  <Calendar className="w-5 h-5 mr-2" /> Book Your Free Strategy Call
                </Button>
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default StrategyCall;
