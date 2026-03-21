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
    a: "No. Prism is a financial control system that combines budgeting, subscription detection, cash flow forecasting, tax organization, and business tools — all in one place.",
  },
  {
    q: "How quickly will I see results?",
    a: "Most users see their full financial picture within 10 minutes. You'll immediately know where your money goes and where you can take action.",
  },
  {
    q: "Can I use it for personal and business finances?",
    a: "Yes. The Business Pro plan includes dedicated dashboards for both personal and business finances.",
  },
  {
    q: "Is there a guarantee?",
    a: "Yes. See your full financial picture within 10 minutes or your money back. No complicated setup, no risk.",
  },
  {
    q: "Why annual billing?",
    a: "Annual plans save between $56 and $130/year. It's the best value for uninterrupted financial clarity.",
  },
];

const PrismFAQ = () => {
  return (
    <section className="py-16 md:py-22 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground">
            Questions? Answers.
          </h2>
        </motion.div>

        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <Accordion type="single" collapsible className="space-y-2.5">
            {faqs.map(({ q, a }, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="rounded-xl border border-border bg-card px-5">
                <AccordionTrigger className="text-sm font-semibold text-foreground text-left py-3.5 hover:no-underline">
                  {q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-3.5">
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
