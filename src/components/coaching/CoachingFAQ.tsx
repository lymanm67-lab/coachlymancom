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
    question: "Is $500/month worth it for coaching?",
    answer:
      "Consider the cost of staying stuck — missed promotions, stalled businesses, strained relationships. Most clients report measurable breakthroughs within the first 30 days. This isn't an expense — it's an investment in the clarity that drives every other result in your life.",
  },
  {
    question: "How long before I see results?",
    answer:
      "Most clients experience a noticeable shift in mindset and productivity within the first 2–3 weeks. The 90-Day Clarity Sprint is designed for tangible transformation: new habits, clearer decision-making, and measurable progress toward your goals.",
  },
  {
    question: "Is coaching done virtually or in-person?",
    answer:
      "All coaching sessions are conducted virtually via Zoom, giving you 100% access from anywhere in the world. This flexibility means no commute time and sessions that fit your schedule, not the other way around.",
  },
  {
    question: "What makes this different from other coaching programs?",
    answer:
      "Three things: (1) The I WILL Framework is rooted in both behavioral science and biblical principles — not just motivational fluff. (2) Dr. Montgomery brings real-world leadership experience, not just certifications. (3) You get a personalized system, not a cookie-cutter curriculum.",
  },
  {
    question: "What if I'm not sure I need coaching?",
    answer:
      "That's exactly what the free Clarity Call is for. In 30 minutes, we'll explore where you are, where you want to be, and whether coaching is the right path. There's zero pressure — just honest conversation.",
  },
  {
    question: "Can my organization sponsor my coaching?",
    answer:
      "Absolutely. Many clients have their coaching sponsored by their employer as part of professional development. We can provide invoicing and documentation to support corporate sponsorship requests.",
  },
  {
    question: "What's included between sessions?",
    answer:
      "Coaching doesn't stop when the call ends. You'll have access to daily habit tracking, the Clarity App for goal management, and async check-ins with Dr. Montgomery throughout the week.",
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
          Everything you need to know before taking the first step.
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
