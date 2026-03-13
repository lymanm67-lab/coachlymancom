import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Is the platform really free to start?",
    answer:
      "Yes — the Free plan is free forever with up to 5 clients, 3 sessions per month, the GROW framework, daily check-ins, and Clarity Guide™ AI access. No credit card required. Upgrade to Starter ($29/mo) or Professional ($79/mo) when you're ready for unlimited clients and all 15+ frameworks.",
  },
  {
    question: "What coaching frameworks are included?",
    answer:
      "The platform includes 15+ proven coaching frameworks: GROW, OSCAR, Wheel of Life, Appreciative Inquiry, CLEAR, FUEL, STEPPA, and several proprietary models including the I WILL™ Framework developed by Dr. Montgomery. The Clarity Guide™ AI helps you choose the right framework for each client situation.",
  },
  {
    question: "How does the Master Coach Mentorship work?",
    answer:
      "The mentorship program pairs you directly with Dr. Lyman Montgomery for weekly 1:1 sessions. He'll guide you on business strategy, framework mastery, client acquisition, positioning, and thought leadership. It's designed for coaches who are serious about building a scalable, impactful practice. Apply through the platform.",
  },
  {
    question: "I'm a new coach — is this for me?",
    answer:
      "Absolutely. Many of our most successful coaches started with zero clients. The platform gives you the frameworks, tools, and confidence to start coaching professionally from day one. The free plan lets you learn and practice with up to 5 clients before committing to a paid plan.",
  },
  {
    question: "How is this different from other coaching platforms?",
    answer:
      "Three things set us apart: (1) 15+ built-in frameworks you can use in sessions — not just CRM features. (2) Clarity Guide™ AI that acts as a 24/7 coaching companion. (3) Direct access to mentorship from Dr. Montgomery, who built the platform from 30+ years of coaching experience.",
  },
  {
    question: "Can I white-label the platform for my clients?",
    answer:
      "Yes — the Professional plan ($79/mo) includes custom branding and white-label options. Your clients will see your brand, not ours. Enterprise plans offer even deeper customization for coaching organizations.",
  },
  {
    question: "What if I already have my own coaching methodology?",
    answer:
      "Great — you can use the platform alongside your own frameworks. Many coaches use our 15+ frameworks as a complement, or work with Dr. Montgomery in the mentorship program to formalize and digitize their own proprietary methodology.",
  },
];

const CoachingFAQ = () => (
  <section className="py-24 bg-gradient-to-b from-secondary/[0.04] via-background to-accent/[0.04]">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="max-w-3xl mx-auto text-center mb-12"
      >
        <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
        <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
          Common Questions
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-muted-foreground">
          Everything coaches ask before joining the Focused Driven™ ecosystem.
        </motion.p>
      </motion.div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="max-w-3xl mx-auto"
      >
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div key={i} variants={fadeUp}>
              <AccordionItem
                value={`faq-${i}`}
                className="rounded-xl border border-border/40 bg-card px-6 card-elevated data-[state=open]:border-accent/30"
              >
                <AccordionTrigger className="font-heading text-left text-base md:text-lg font-semibold py-5 hover:no-underline hover:text-accent transition-colors">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="font-body text-muted-foreground leading-relaxed pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            </motion.div>
          ))}
        </Accordion>
      </motion.div>
    </div>
  </section>
);

export default CoachingFAQ;
