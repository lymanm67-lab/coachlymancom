import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Target, CheckCircle, Calendar, ArrowRight, Heart, Shield, Users, TrendingUp, BookOpen, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring, scaleIn } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import heroCoach from "@/assets/dr-lyman-coaching-hero.webp";
import drLymanHeadshot from "@/assets/dr-lyman-author.jpg";
import CoachingTestimonials from "@/components/coaching/CoachingTestimonials";
import IWillFramework, { type Scenario } from "@/components/coaching/IWillFramework";
import CoachingPillars from "@/components/coaching/CoachingPillars";
import CoachingServices from "@/components/coaching/CoachingServices";
import ClarityScoreQuiz from "@/components/coaching/ClarityScoreQuiz";
import CoachingJourney from "@/components/coaching/CoachingJourney";
import InteractiveChecklist from "@/components/coaching/InteractiveChecklist";
import CoachingFAQ from "@/components/coaching/CoachingFAQ";
import CoachingModelsLibrary from "@/components/coaching/CoachingModelsLibrary";
import CoachingFitAssessment from "@/components/coaching/CoachingFitAssessment";
import ScrollProgressBar from "@/components/coaching/ScrollProgressBar";

const MotionButton = motion.create(Button);

const platformHighlights = [
  "15+ proven coaching frameworks integrated into one platform (GROW, OSCAR, Wheel of Life & more)",
  "Client management, session tools & automated reminders",
  "Clarity Guide™ AI — your 24/7 coaching copilot",
  "Business analytics: revenue, retention & client outcomes",
  "Built-in video sessions and session recording",
  "White-label options for your brand",
];

const coachingScenarios: Scenario[] = [
  {
    title: "Coach struggling with client retention",
    situation: "Three of your coaching clients have cancelled in the past month. You're starting to doubt your effectiveness and questioning whether you should lower your rates.",
    iCant: "I'll wait and see if more clients leave. Maybe coaching isn't for me. I can't compete with cheaper coaches online.",
    iWill: "I choose to seek feedback and grow. I deserve to run a thriving practice. I'll leverage my frameworks to create more structured client journeys and track outcomes.",
  },
  {
    title: "New coach afraid to charge premium rates",
    situation: "You've completed your ICF certification and have strong results, but you keep discounting your sessions because you feel guilty charging what you're worth.",
    iCant: "I need more experience first. People won't pay premium rates. I'll wait until I feel more confident.",
    iWill: "I choose to own my value. I'm worthy of premium positioning. I'll maintain integrity in my pricing and leverage my results as proof of impact.",
  },
  {
    title: "Coach overwhelmed by business operations",
    situation: "You love coaching but hate the admin — scheduling, invoicing, session notes, and follow-ups are consuming half your week. You're burning out.",
    iCant: "I can't afford to hire help. Tools cost too much. I'll just push through and hope it gets better.",
    iWill: "I choose to work smarter, not harder. I deserve systems that support me. I'll leverage the Focused Driven™ platform to automate what's draining my energy.",
  },
];

const FocusDrivenCoaching = () => {
  return (
    <div className="min-h-screen">
      <ScrollProgressBar />
      <Helmet>
        <title>Focused Driven™ Coaching | Grow Your Coaching Practice | Dr. Lyman Montgomery</title>
        <meta name="description" content="The complete coaching ecosystem for professional coaches. 15+ integrated frameworks, client management, AI guidance, and master coach mentorship by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/focus-driven-coaching" />
        <meta property="og:title" content="Focused Driven™ Coaching | Build & Scale Your Coaching Practice" />
        <meta property="og:description" content="Stop juggling apps. Get 15+ integrated frameworks, client management, AI guidance & mentorship from Dr. Lyman Montgomery — all in one platform." />
        <meta property="og:url" content="https://www.coachlyman.com/focus-driven-coaching" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Focused Driven™ Coaching | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="The complete coaching ecosystem. Frameworks, AI, mentorship & business tools for coaches ready to scale." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Focused Driven™ Coaching",
          provider: {
            "@type": "Person",
            name: "Dr. Lyman A. Montgomery",
            url: "https://coachlyman.com",
            sameAs: [
              "https://journalofcyberpolicy.com/dr-lyman-montgomery-introduces-clear-framework-for-high-achieving-professionals/",
              "https://www.pipelineology.com/e4/",
              "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
              "https://gcplearning.com/control/speakerprofile?speaker_id=62344"
            ]
          },
          url: "https://www.coachlyman.com/focus-driven-coaching"
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            { "@type": "Question", name: "Is the platform really free to start?", acceptedAnswer: { "@type": "Answer", text: "Yes — the Free plan is free forever with up to 5 clients, 3 sessions per month, the GROW framework, daily check-ins, and Clarity Guide™ AI access." }},
            { "@type": "Question", name: "What coaching frameworks are included?", acceptedAnswer: { "@type": "Answer", text: "The platform includes 15+ proven coaching frameworks: GROW, OSCAR, Wheel of Life, Appreciative Inquiry, CLEAR, FUEL, STEPPA, and several proprietary models including the I WILL™ Framework." }},
            { "@type": "Question", name: "How does the Master Coach Mentorship work?", acceptedAnswer: { "@type": "Answer", text: "The mentorship program pairs you directly with Dr. Lyman Montgomery for weekly 1:1 sessions on business strategy, framework mastery, client acquisition, and thought leadership." }},
            { "@type": "Question", name: "I'm a new coach — is this for me?", acceptedAnswer: { "@type": "Answer", text: "Absolutely. Many of our most successful coaches started with zero clients. The free plan lets you learn and practice with up to 5 clients." }},
            { "@type": "Question", name: "How is this different from other coaching platforms?", acceptedAnswer: { "@type": "Answer", text: "Three things: 15+ built-in frameworks, Clarity Guide™ AI as a 24/7 companion, and direct mentorship from Dr. Montgomery." }},
          ]
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Focused Driven™ Coaching" }]} />
      <EcosystemBanner currentPage="coaching" />
      
      {/* Hero — split layout */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0d1321] via-[#131b2e] to-[#17203a]">
        <div className="absolute top-20 right-[20%] w-96 h-96 bg-accent/[0.06] rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-[10%] w-72 h-72 bg-secondary/[0.05] rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-[75vh] py-16 lg:py-8">
            {/* Text content */}
            <motion.div
              variants={staggerContainer(0.1)}
              initial="hidden"
              animate="visible"
              className="order-2 lg:order-1 text-center lg:text-left"
            >
              <motion.div variants={scaleIn} className="inline-flex items-center gap-2 rounded-full bg-accent/10 border border-accent/20 px-4 py-1.5 mb-6">
                <Users className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium text-accent">For Professional Coaches</span>
              </motion.div>
              <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold mb-5 text-dark-section-foreground leading-tight">
                Grow Your Coaching{" "}
                <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Practice</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-xl md:text-2xl text-accent font-medium mb-4 font-heading">
                15+ Frameworks. One Platform. Master Coach Mentorship.
              </motion.p>
              <motion.p variants={fadeUp} className="font-body text-lg text-dark-section-foreground/70 max-w-xl mx-auto lg:mx-0 mb-8">
                Stop juggling apps. The Focused Driven™ ecosystem gives you everything you need to 
                coach with confidence, manage your business, and scale your impact — with direct 
                mentorship from Dr. Lyman Montgomery.
              </motion.p>
              <motion.div variants={staggerContainer(0.08)} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <motion.div variants={fadeUp}>
                  <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" {...buttonSpring} className="btn-premium w-full">
                      <Target className="w-5 h-5 mr-2" />
                      Start Your Practice Free
                    </MotionButton>
                  </a>
                </motion.div>
                <motion.div variants={fadeUp}>
                  <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" variant="outline" {...buttonSpring} className="w-full border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                      Explore the Platform
                    </MotionButton>
                  </a>
                </motion.div>
              </motion.div>
              <motion.p variants={fadeUp} className="text-sm text-dark-section-foreground/40 mt-4">
                No credit card required · Free forever plan · 14-day pro trial
              </motion.p>
            </motion.div>

            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
              className="order-1 lg:order-2 flex justify-center"
            >
              <div className="relative">
                <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-accent/20 to-secondary/20 blur-2xl" />
                <img
                  src={heroCoach}
                  alt="Dr. Lyman A. Montgomery — Master Coach & Mentor"
                  className="relative rounded-2xl border-2 border-white/10 shadow-2xl w-full max-w-md lg:max-w-lg object-cover object-top aspect-[3/4]"
                  fetchPriority="high"
                  width={600}
                  height={800}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats — warm accent band */}
      <section className="py-12 border-y border-accent/30 bg-gradient-to-r from-accent/15 via-secondary/10 to-accent/15">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <AnimatedCounter target={15} suffix="+" label="Coaching Frameworks" />
            <AnimatedCounter target={1000} suffix="+" label="Coaches on Platform" />
            <AnimatedCounter target={30} suffix="+" label="Years of Experience" />
            <AnimatedCounter target={24} suffix="/7" label="AI Coaching Guide" />
          </div>
        </div>
      </section>

      {/* Meet Your Master Coach — warm light */}
      <section className="py-20 bg-gradient-to-b from-accent/[0.04] via-background to-accent/[0.06]">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              <div className="grid lg:grid-cols-3 gap-10 items-center">
                <div className="hidden lg:block">
                  <div className="rounded-2xl overflow-hidden border-2 border-accent/20 shadow-lg">
                    <img
                      src={drLymanHeadshot}
                      alt="Dr. Lyman A. Montgomery"
                      className="w-full h-auto object-cover"
                      loading="lazy"
                      width={600}
                      height={600}
                    />
                  </div>
                </div>
                <div className="lg:col-span-2 space-y-6">
                  <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary rounded-full" />
                  <h2 className="font-heading text-3xl md:text-4xl font-bold">
                    Your Master Coach &{" "}
                    <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Mentor</span>
                  </h2>
                  <p className="font-body text-muted-foreground text-lg leading-relaxed">
                    Dr. Lyman A. Montgomery isn't just a coach — he's the architect of the Focused Driven™ 
                    ecosystem. With 30+ years of leadership experience, published author of multiple books, 
                    and creator of the I WILL™ Framework, he's built the platform he wished existed when he 
                    started coaching.
                  </p>
                  <p className="font-body text-muted-foreground leading-relaxed">
                    As your mentor, Dr. Montgomery provides direct guidance on building your coaching practice, 
                    mastering frameworks, and growing your client base. Whether you're a new coach finding 
                    your footing or an experienced coach ready to scale, his mentorship accelerates your path.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      "Published author & thought leader",
                      "Curated 15+ coaching frameworks into one platform",
                      "Trained hundreds of coaches",
                      "Built the Focused Driven™ platform",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-accent flex-shrink-0" />
                        <span className="font-body text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 1. Interactive "Is This For You?" Checklist — warm light (qualify) */}
      <InteractiveChecklist />

      {/* 2. Coaching Pillars — dark navy (value prop) */}
      <CoachingPillars />

      {/* 3. 15 Coaching Models Library — warm light (proof of depth) */}
      <CoachingModelsLibrary />

      {/* 4. I WILL™ Framework — dark navy (differentiator) */}
      <IWillFramework scenarios={coachingScenarios} />

      {/* 5. Coaching Journey — warm light (path to success) */}
      <CoachingJourney />

      {/* 6. Testimonials — dark (social proof before investment options) */}
      <CoachingTestimonials />

      {/* 7. Coaching Services / Investment Tiers — warm light (transformation paths) */}
      <CoachingServices />

      {/* 8. Coach Readiness Quiz — dark navy (re-engage) */}
      <ClarityScoreQuiz />

      {/* 9. FAQ — warm light (objection handling before final CTA) */}
      <CoachingFAQ />

      {/* Ecosystem Cross-Reference — warm light */}
      <section className="py-16 bg-gradient-to-b from-accent/[0.04] via-background to-accent/[0.06]">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <h3 className="font-heading text-2xl md:text-3xl font-bold">
                Coaching is one part of a larger leadership ecosystem
              </h3>
              <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
                The Focused Driven™ platform connects coaching with faith-centered identity work and organizational compliance — giving your clients a complete transformation journey.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <Link to="/sacred-greeks">
                  <MotionButton variant="outline" size="lg" {...buttonSpring} className="w-full sm:w-auto">
                    <Heart className="w-5 h-5 mr-2" />
                    Explore Sacred Greeks™
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </Link>
                <Link to="/focused-driven-compliance">
                  <MotionButton variant="outline" size="lg" {...buttonSpring} className="w-full sm:w-auto">
                    <Shield className="w-5 h-5 mr-2" />
                    Explore FocusOS™ and Compliance
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </Link>
              </div>
              <Link to="/">
                <Button variant="ghost" size="lg" className="text-accent">
                  View the Full Ecosystem
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* AI Coaching Fit Assessment */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,12%)] to-[hsl(225,25%,16%)]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-xl mx-auto">
            <ScrollReveal>
              <CoachingFitAssessment />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 overflow-hidden section-glow">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(225,25%,16%)] to-[hsl(26,65%,20%)]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollReveal>
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">
              Ready to Build a Coaching Practice That Scales?
            </h2>
            <p className="font-body text-xl text-dark-section-foreground/80 mb-8 max-w-2xl mx-auto">
              Join 1,000+ coaches who stopped juggling apps and started focusing on what matters: their clients.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                <MotionButton size="lg" {...buttonSpring} className="btn-premium">
                  <Target className="w-5 h-5 mr-2" />
                  Start Your Practice Free
                </MotionButton>
              </a>
              <a href="https://www.focuseddriven.com/packages" target="_blank" rel="noopener noreferrer">
                <MotionButton size="lg" variant="outline" {...buttonSpring} className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                  <Calendar className="w-5 h-5 mr-2" />
                  Book a Mentorship Call
                </MotionButton>
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FocusDrivenCoaching;
