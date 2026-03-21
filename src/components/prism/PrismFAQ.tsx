import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Is Prism just a budgeting app?",
    a: "No. Prism is a financial control system. It combines budgeting, subscription detection, cash flow forecasting, net worth tracking, tax prep organization, and business financial tools so you can stop juggling multiple apps and start making confident decisions.",
  },
  {
    q: "What makes Prism different from other money apps?",
    a: "Most apps do one thing. Prism gives you complete visibility across personal and business finances in one place. It is designed for entrepreneurs who want control, not just data.",
  },
  {
    q: "Can I use Prism for both personal and business finances?",
    a: "Yes. The Business Pro plan includes dedicated personal and business dashboards, expense tracking, profit planning, and tax readiness tools for entrepreneurs and consultants.",
  },
  {
    q: "Which plan is best for entrepreneurs?",
    a: "Business Pro is designed specifically for entrepreneurs, consultants, and small business owners who need visibility into both personal and business finances in one place.",
  },
  {
    q: "How quickly will I see results?",
    a: "Most users see their full financial picture within 10 minutes of getting started. You will immediately understand where your money is going and where you can take action.",
  },
  {
    q: "Why should I choose annual billing?",
    a: "Annual plans save you between $56 and $130 per year depending on the plan. It is the best value and ensures uninterrupted access to all features.",
  },
  {
    q: "Is there a guarantee?",
    a: "Yes. See your full financial picture within 10 minutes or your money back. No complicated setup, no risk.",
  },
];

const PrismFAQ = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground">
            Frequently Asked Questions
          </h2>
        </motion.div>

        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map(({ q, a }, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="rounded-xl border border-border bg-card px-5">
                <AccordionTrigger className="text-sm font-semibold text-foreground text-left py-4 hover:no-underline">
                  {q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-4">
                  {a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismFAQ;
