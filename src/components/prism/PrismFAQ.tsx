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
    a: "No. Prism is an all-in-one financial control center. It combines budgeting, subscription awareness, cash flow forecasting, net worth tracking, tax prep organization, credit guidance, and business financial tools — so you do not need multiple apps.",
  },
  {
    q: "What makes Prism different from other money apps?",
    a: "Most apps do one thing. Prism brings budgeting, planning, financial organization, and business tools into a single ecosystem. It helps you take action — not just view numbers.",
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
    q: "Why should I choose annual billing?",
    a: "Annual plans save you between $56 and $130 per year depending on the plan. It is the best value and ensures uninterrupted access to all features.",
  },
  {
    q: "Does Prism help with planning and organization, not just tracking?",
    a: "Absolutely. Prism includes cash flow forecasting, bill planning, tax prep organization, savings goals, and upcoming expense visibility to help you plan ahead — not just look back.",
  },
  {
    q: "Is there a free trial?",
    a: "Yes. You can start a free trial on any plan to experience the full power of Prism before committing.",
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
