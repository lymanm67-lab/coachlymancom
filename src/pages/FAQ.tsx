import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";

const MotionButton = motion.create(Button);

const faqCategories = [
  {
    title: "General",
    faqs: [
      {
        q: "Who is Dr. Lyman Montgomery?",
        a: "Dr. Lyman Montgomery is a leadership coach, compliance consultant, author, and speaker. He helps faith driven leaders align their calling, build compliant organizations, and lead with clarity and purpose through the Focused Driven™ Leadership Ecosystem.",
      },
      {
        q: "What is the Focused Driven™ Leadership Ecosystem?",
        a: "The ecosystem is a unified platform of three interconnected pathways: Sacred Greeks™ (faith and identity integration), Focused Driven™ Coaching (personal clarity and leadership alignment via focusosapp.com), and FocusOS™ and Compliance (structure, compliance, and sustainable wealth for DODD/HCBS providers).",
      },
      {
        q: "How do I get started?",
        a: "The best first step is to book a free Clarity Call. During this call, Dr. Lyman will help you identify which pathway or combination of services fits your needs. You can also explore each pathway on this website to learn more.",
      },
    ],
  },
  {
    title: "Sacred Greeks™",
    faqs: [
      {
        q: "What is Sacred Greeks™?",
        a: "Sacred Greeks™ is a faith based initiative that helps members of Black Greek Letter Organizations (BGLOs) reconcile their Greek life experience with their Christian faith. It provides biblical teaching, community, and practical tools for identity integration.",
      },
      {
        q: "Do I have to be Greek to participate?",
        a: "While Sacred Greeks is designed specifically for BGLO members, anyone interested in exploring faith, identity, and cultural belonging is welcome to engage with the resources and community.",
      },
      {
        q: "Is there a book about Sacred Greeks™?",
        a: "Yes! 'Sacred, Not Sinful' by Dr. Lyman Montgomery explores the intersection of faith and Greek life. You can learn more and find purchase links on our Books page.",
      },
    ],
  },
  {
    title: "Focused Driven™ Coaching",
    faqs: [
      {
        q: "What is Focused Driven™ Coaching?",
        a: "Focused Driven™ Coaching is a personalized coaching experience designed to help high capacity leaders gain mental clarity, discipline, and direction. It is delivered through FocusOS™ HR at FocusOSHR.com.",
      },
      {
        q: "How does coaching work?",
        a: "Coaching begins with a Clarity Call to understand your goals and challenges. From there, Dr. Lyman creates a personalized plan that includes one-on-one sessions, accountability frameworks, and access to FocusOS™ HR.",
      },
      {
        q: "Is coaching done virtually or in person?",
        a: "Coaching is primarily delivered virtually, making it accessible to leaders anywhere. In-person sessions may be available for select engagements or retreats.",
      },
      {
        q: "How long is a typical coaching engagement?",
        a: "Engagements vary based on your needs. Some clients work with Dr. Lyman for a focused 90-day sprint, while others maintain an ongoing coaching relationship. The Clarity Call will help determine the best structure for you.",
      },
    ],
  },
  {
    title: "FocusOS™ and Compliance",
    faqs: [
      {
        q: "What is FocusOS™?",
        a: "FocusOS™ is a structured operating system designed for DODD and HCBS agency owners. It provides the frameworks, tools, and consulting needed to stay audit ready, retain talent, and scale operations sustainably.",
      },
      {
        q: "Who is compliance consulting for?",
        a: "Compliance consulting is specifically designed for owners and operators of DODD-certified agencies and HCBS (Home and Community-Based Services) providers who need to maintain compliance, pass audits, and build sustainable businesses.",
      },
      {
        q: "Can you help with an upcoming audit?",
        a: "Yes. Dr. Lyman provides audit preparation consulting including documentation review, staff training, policy development, and mock audit walkthroughs. Book a Clarity Call to discuss your timeline and needs.",
      },
      {
        q: "Do you offer group training for agency staff?",
        a: "Absolutely. FocusOS™ includes options for team training workshops covering compliance protocols, documentation best practices, and leadership development for agency managers and direct support professionals.",
      },
    ],
  },
  {
    title: "Speaking and Events",
    faqs: [
      {
        q: "Is Dr. Lyman available for speaking engagements?",
        a: "Yes! Dr. Lyman speaks at conferences, churches, Greek organizations, corporate events, and leadership summits. Topics include faith and identity, leadership clarity, compliance excellence, and building mission driven organizations.",
      },
      {
        q: "How do I book Dr. Lyman for an event?",
        a: "Use the Contact form on this website or book a Clarity Call to discuss your event needs, audience, and desired outcomes. Early booking is recommended as Dr. Lyman's calendar fills quickly.",
      },
    ],
  },
];

const FAQ = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>FAQs | Frequently Asked Questions | Dr. Lyman Montgomery</title>
        <meta
          name="description"
          content="Find answers to common questions about Sacred Greeks, Focused Driven Coaching, FocusOS Compliance consulting, and speaking engagements by Dr. Lyman Montgomery."
        />
        <link rel="canonical" href="https://www.coachlyman.com/faqs" />
        <meta property="og:title" content="FAQs | Dr. Lyman Montgomery" />
        <meta property="og:description" content="Answers to your questions about coaching, compliance consulting, Sacred Greeks, and the Focused Driven Leadership Ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/faqs" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="FAQs | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Common questions about coaching, compliance, Sacred Greeks, and the leadership ecosystem." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              ${faqCategories
                .flatMap((cat) =>
                  cat.faqs.map(
                    (faq) => `{
                "@type": "Question",
                "name": ${JSON.stringify(faq.q)},
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": ${JSON.stringify(faq.a)}
                }
              }`
                  )
                )
                .join(",")}
            ]
          }
        `}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "FAQs" }]} />

      {/* Hero — editorial style */}
      <section className="relative pt-24 lg:pt-8 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-muted/30" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--accent)/0.08),transparent_70%)]" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full mx-auto mb-6" />
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold mb-4">
              Frequently Asked Questions
            </motion.h1>
            <motion.p variants={fadeUp} className="font-body text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to know about the Focused Driven Leadership
              Ecosystem, coaching, compliance consulting, and Sacred Greeks.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="py-12 border-y border-accent/20 bg-gradient-to-r from-accent/10 via-secondary/5 to-accent/10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <AnimatedCounter target={3} suffix=" Pathways" label="In the Ecosystem" />
            <AnimatedCounter target={9} suffix="+" label="Greek Organizations" />
            <AnimatedCounter target={7} suffix=" Books" label="Published Works" />
            <AnimatedCounter target={100} suffix="%" label="Audit Pass Rate" />
          </div>
        </div>
      </section>

      {/* FAQ Sections */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-4 gap-12">
            <div className="lg:col-span-3 space-y-12">
              {faqCategories.map((category, catIdx) => (
                <ScrollReveal key={category.title} delay={catIdx * 0.05}>
                  <div>
                    <h2 className="font-heading text-2xl md:text-3xl font-bold mb-6 text-accent">
                      {category.title}
                    </h2>
                    <Accordion type="single" collapsible className="space-y-2">
                      {category.faqs.map((faq, index) => (
                        <AccordionItem
                          key={index}
                          value={`${category.title}-${index}`}
                          className="border rounded-lg px-4 card-elevated"
                        >
                          <AccordionTrigger className="text-left font-medium font-body hover:text-accent">
                            {faq.q}
                          </AccordionTrigger>
                          <AccordionContent className="text-muted-foreground leading-relaxed font-body">
                            {faq.a}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>
                </ScrollReveal>
              ))}
            </div>
            <div className="hidden lg:block">
              <div className="sticky top-24 space-y-6">
                <ScrollReveal direction="right">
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
                </ScrollReveal>
                <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                  <MotionButton {...buttonSpring} className="w-full btn-premium">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book a Clarity Call
                  </MotionButton>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-16 overflow-hidden section-glow">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(225,25%,16%)] to-[hsl(16,80%,22%)]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollReveal>
            <h2 className="font-heading text-3xl font-bold mb-4 text-dark-section-foreground">
              Still Have Questions?
            </h2>
            <p className="font-body text-dark-section-foreground/80 mb-8 max-w-xl mx-auto">
              Book a free Clarity Call and Dr. Lyman will personally help you find
              the right path forward.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                <MotionButton size="lg" {...buttonSpring} className="bg-secondary hover:bg-secondary/90 text-secondary-foreground w-full">
                  <Calendar className="w-5 h-5 mr-2" />
                  Book a Clarity Call
                </MotionButton>
              </a>
              <Link to="/#contact">
                <MotionButton size="lg" variant="outline" {...buttonSpring} className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 w-full">
                  Contact Us
                  <ArrowRight className="w-4 h-4 ml-2" />
                </MotionButton>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FAQ;
