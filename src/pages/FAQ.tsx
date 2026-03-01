import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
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
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";
import heroBackground from "@/assets/hero-background.jpg";

const faqCategories = [
  {
    title: "General",
    faqs: [
      {
        q: "Who is Dr. Lyman Montgomery?",
        a: "Dr. Lyman Montgomery is a leadership coach, compliance consultant, author, and speaker. He helps faith driven leaders align their calling, build compliant organizations, and lead with clarity and purpose through the Focused Driven Leadership Ecosystem.",
      },
      {
        q: "What is the Focused Driven Leadership Ecosystem?",
        a: "The ecosystem is a unified platform of three interconnected pathways: Sacred Greeks (faith and identity integration), Focused Driven Coaching (personal clarity and leadership alignment via focusosapp.com), and FocusOS and Compliance (structure, compliance, and sustainable wealth for DODD/HCBS providers).",
      },
      {
        q: "How do I get started?",
        a: "The best first step is to book a free Clarity Call. During this call, Dr. Lyman will help you identify which pathway or combination of services fits your needs. You can also explore each pathway on this website to learn more.",
      },
    ],
  },
  {
    title: "Sacred Greeks",
    faqs: [
      {
        q: "What is Sacred Greeks?",
        a: "Sacred Greeks is a faith based initiative that helps members of Black Greek Letter Organizations (BGLOs) reconcile their Greek life experience with their Christian faith. It provides biblical teaching, community, and practical tools for identity integration.",
      },
      {
        q: "Do I have to be Greek to participate?",
        a: "While Sacred Greeks is designed specifically for BGLO members, anyone interested in exploring faith, identity, and cultural belonging is welcome to engage with the resources and community.",
      },
      {
        q: "Is there a book about Sacred Greeks?",
        a: "Yes! 'Sacred, Not Sinful' by Dr. Lyman Montgomery explores the intersection of faith and Greek life. You can learn more and find purchase links on our Books page.",
      },
    ],
  },
  {
    title: "Focused Driven Coaching",
    faqs: [
      {
        q: "What is Focused Driven Coaching?",
        a: "Focused Driven Coaching is a personalized coaching experience designed to help high capacity leaders gain mental clarity, discipline, and direction. It is delivered through the FocusOS App at focusosapp.com.",
      },
      {
        q: "How does coaching work?",
        a: "Coaching begins with a Clarity Call to understand your goals and challenges. From there, Dr. Lyman creates a personalized plan that includes one-on-one sessions, accountability frameworks, and access to the Focused Driven Clarity App.",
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
    title: "FocusOS and Compliance",
    faqs: [
      {
        q: "What is FocusOS?",
        a: "FocusOS is a structured operating system designed for DODD and HCBS agency owners. It provides the frameworks, tools, and consulting needed to stay audit ready, retain talent, and scale operations sustainably.",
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
        a: "Absolutely. FocusOS includes options for team training workshops covering compliance protocols, documentation best practices, and leadership development for agency managers and direct support professionals.",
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
        <link rel="canonical" href="https://coachlyman.com/faqs" />
        <meta property="og:title" content="FAQs | Dr. Lyman Montgomery" />
        <meta
          property="og:description"
          content="Answers to your questions about coaching, compliance consulting, Sacred Greeks, and the Focused Driven Leadership Ecosystem."
        />
        <meta property="og:url" content="https://coachlyman.com/faqs" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="FAQs | Dr. Lyman Montgomery" />
        <meta
          name="twitter:description"
          content="Common questions about coaching, compliance, Sacred Greeks, and the leadership ecosystem."
        />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqCategories.flatMap(cat => cat.faqs.map(faq => ({
            "@type": "Question",
            "name": faq.q,
            "acceptedAnswer": { "@type": "Answer", "text": faq.a }
          })))
        })}</script>
      </Helmet>
      <Header />

      {/* Hero — bold dark */}
      <section className="relative py-28 md:py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBackground} alt="" className="w-full h-full object-cover" fetchPriority="high" />
          <div className="absolute inset-0 bg-foreground/90" />
        </div>
        <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-energy/10 rounded-full blur-3xl -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-full h-24 bg-background clip-diagonal-top" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
              Got Questions?
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-background">
              Frequently Asked <span className="text-gradient">Questions</span>
            </h1>
            <p className="text-lg text-background/60 max-w-2xl mx-auto leading-relaxed">
              Everything you need to know about the Focused Driven Leadership
              Ecosystem, coaching, compliance consulting, and Sacred Greeks.
            </p>
          </motion.div>
        </div>
      </section>

      {/* FAQ Sections */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-4 gap-12">
            <div className="lg:col-span-3 space-y-14">
              {faqCategories.map((category, catIndex) => (
                <motion.div
                  key={category.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: catIndex * 0.1 }}
                >
                  <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gradient inline-block">
                    {category.title}
                  </h2>
                  <Accordion type="single" collapsible className="space-y-3">
                    {category.faqs.map((faq, index) => (
                      <AccordionItem
                        key={index}
                        value={`${category.title}-${index}`}
                        className="border-2 border-border rounded-xl px-5 hover:border-primary/30 transition-colors data-[state=open]:border-primary/40 data-[state=open]:shadow-[var(--shadow-elegant)]"
                      >
                        <AccordionTrigger className="text-left font-semibold hover:text-primary transition-colors py-5">
                          {faq.q}
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground leading-relaxed pb-5">
                          {faq.a}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </motion.div>
              ))}
            </div>
            <div className="hidden lg:block">
              <div className="sticky top-24 space-y-6">
                <div className="rounded-2xl overflow-hidden border-2 border-primary/20 shadow-[var(--shadow-dramatic)] border-gradient">
                  <img
                    src={drLymanHeadshot}
                    alt="Dr. Lyman A. Montgomery"
                    className="w-full h-auto object-cover"
                    loading="lazy"
                  />
                </div>
                <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
                  <Button className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-bold shadow-[var(--shadow-glow)]">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book a Clarity Call
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary" />
        <div className="absolute inset-0 noise-overlay" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-background/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-primary-foreground">
              Still Have Questions?
            </h2>
            <p className="text-primary-foreground/70 mb-10 max-w-xl mx-auto leading-relaxed text-lg">
              Book a free Clarity Call and Dr. Lyman will personally help you find
              the right path forward.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-background text-foreground hover:bg-background/90 text-lg px-8 py-6 font-bold shadow-[var(--shadow-dramatic)]">
                  <Calendar className="w-5 h-5 mr-2" />
                  Book a Clarity Call
                </Button>
              </a>
              <Link to="/#contact">
                <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-lg px-8 py-6 font-semibold">
                  Contact Us
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FAQ;
