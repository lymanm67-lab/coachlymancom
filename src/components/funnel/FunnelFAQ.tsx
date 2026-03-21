import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const PILLAR_FAQS: Record<string, { q: string; a: string }[]> = {
  compliance: [
    { q: "Is this only for Ohio DODD agencies?", a: "The frameworks are built for Ohio DODD providers, but the compliance systems apply to any HCBS or waiver-based agency. If you operate in another state, the principles transfer — only the specific rule references differ." },
    { q: "I'm a new agency owner. Is this too advanced?", a: "Not at all. The 5 Systems Framework is designed to be implemented whether you're pre-certification or running 10 sites. New agencies benefit most because you build right from the start." },
    { q: "How quickly will I see results?", a: "Most agency owners report noticeable improvements within 30 days — clearer documentation, more confident staff, and a real plan for their next review. Full implementation typically takes 60-90 days." },
    { q: "Do I get support after purchase?", a: "Yes. You get access to our Focused Driven Agency community plus a complimentary strategy session to help map the framework to your specific operations." },
    { q: "Can I share this with my team?", a: "Absolutely. The materials are designed to be shared with your operations manager, compliance officer, and direct care staff. One purchase covers your entire team." },
  ],
  coaching: [
    { q: "I'm a solo entrepreneur. Is this for me?", a: "Yes — this is built specifically for founders, coaches, consultants, and service-based entrepreneurs who are growing without a big team or budget. The frameworks help you systemize so you can scale." },
    { q: "How is this different from other coaching programs?", a: "Most programs give you theory. This gives you operational frameworks — proven systems for revenue growth, time management, and leadership development, backed by Six Sigma methodology and 20+ years of real-world results." },
    { q: "How quickly will I see results?", a: "Clients typically see measurable progress within 30 days — clearer priorities, better time use, and early revenue wins. The full transformation unfolds over 90 days of consistent implementation." },
    { q: "What if it doesn't work for my situation?", a: "We offer a 30-day results guarantee. If you implement the frameworks and don't see progress, reach out for a full refund." },
    { q: "Is there ongoing support?", a: "Yes. Every purchase includes community access and extended coaching options. You're never left to figure it out alone." },
  ],
  faith: [
    { q: "Will this challenge my faith beliefs?", a: "No. Every framework is grounded in Scripture and designed to strengthen — not question — your faith. The goal is to show how faith and Greek life can coexist in a God-honoring way." },
    { q: "Can I use this for youth group discussions?", a: "Absolutely. The book comes with discussion prompts, Scripture references, and facilitation guides designed specifically for youth leaders and chapter advisors." },
    { q: "I'm not in a Greek organization. Is this still relevant?", a: "If you're a pastor or youth leader working with young people who are in Greek organizations, this gives you the framework to lead meaningful conversations instead of avoiding the topic." },
    { q: "Is this theologically sound?", a: "Yes. Dr. Montgomery is an ordained minister and the framework has been reviewed by seminary-trained leaders. All claims are backed by Scripture references." },
    { q: "What denomination is this for?", a: "The framework is non-denominational. It's been used across Baptist, Methodist, AME, non-denominational, and Pentecostal churches." },
  ],
  finance: [
    { q: "Is Prism just a budgeting app?", a: "No. Prism is a financial control system. It combines budgeting, subscription detection, cash flow forecasting, net worth tracking, and tax prep so you can stop juggling multiple apps and start making confident decisions." },
    { q: "Can I use Prism for both personal and business finances?", a: "Yes. The Business Pro plan includes dedicated personal and business dashboards, expense tracking, profit planning, and tax readiness tools for entrepreneurs and consultants." },
    { q: "How quickly will I see results?", a: "Most users see their full financial picture within 10 minutes of getting started. You will immediately understand where your money is going and where you can take action." },
    { q: "Why should I choose annual billing?", a: "Annual plans save you between $56 and $130 per year depending on the plan. It is the best value and ensures uninterrupted access to all features." },
    { q: "Is there a guarantee?", a: "Yes. See your full financial picture within 10 minutes or your money back. No complicated setup, no risk." },
  ],
};

interface Props {
  pillar?: string;
}

const FunnelFAQ = ({ pillar = "coaching" }: Props) => {
  const normalizedPillar = pillar?.toLowerCase() === "sacred greeks" ? "faith" : (pillar?.toLowerCase() ?? "coaching");
  const faqs = PILLAR_FAQS[normalizedPillar] || PILLAR_FAQS.coaching;

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <motion.div variants={fadeUp} className="text-center mb-10">
            <p className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
              Common Questions
            </p>
            <h2 className="font-heading text-3xl font-bold mb-2">
              Frequently Asked Questions
            </h2>
          </motion.div>

          <motion.div variants={fadeUp}>
            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded-lg px-4 bg-background">
                  <AccordionTrigger className="text-sm font-body font-semibold text-left hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground font-body">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelFAQ;
