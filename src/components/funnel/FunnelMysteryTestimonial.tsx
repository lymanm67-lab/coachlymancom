import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { MessageSquareQuote } from "lucide-react";

interface FunnelMysteryTestimonialProps {
  pillar?: string | null;
}

const TESTIMONIALS: Record<string, { quote: string; name: string; role: string; result: string }[]> = {
  compliance: [
    { quote: "I was one citation away from losing everything. This system didn't just save my license — it gave me back my sleep.", name: "Agency Owner", role: "Ohio DODD Provider", result: "Zero citations in 18 months" },
    { quote: "I thought I was compliant. I was wrong about 3 critical areas I didn't even know existed.", name: "Program Director", role: "Multi-site agency", result: "Passed surprise audit with zero findings" },
  ],
  coaching: [
    { quote: "I'd been avoiding sales calls for 2 years. After Week 1, I booked 4 discovery calls — and closed 3.", name: "Life Coach", role: "Online coaching business", result: "3x revenue in 90 days" },
    { quote: "The mask I was wearing was 'The Achiever.' Removing it was terrifying — and the most profitable thing I've ever done.", name: "Business Consultant", role: "B2B services", result: "First $20K month" },
  ],
  faith: [
    { quote: "A young man in my congregation was about to leave the church over this issue. This resource gave me the words I didn't have.", name: "Senior Pastor", role: "Non-denominational church", result: "Retained 12 young leaders" },
    { quote: "I've preached for 30 years and never had a framework for this conversation. Now I do — and it's biblical.", name: "Youth Ministry Director", role: "Baptist congregation", result: "Started a monthly dialogue series" },
  ],
  agency: [
    { quote: "I was spending $3K/month on ads with no system. The simulator showed me I was wasting 40% on one targeting mistake.", name: "Agency Founder", role: "Digital marketing agency", result: "Cut ad waste by $1,200/mo" },
    { quote: "My first campaign after using this scored 3x the ROAS of everything I'd run before. I couldn't believe the difference.", name: "E-commerce Owner", role: "DTC brand", result: "41% higher ROAS" },
  ],
  business: [
    { quote: "We thought we needed to hire 2 more people. Turns out we needed to fix 1 process. Saved $80K.", name: "Operations Manager", role: "Healthcare services", result: "23% efficiency gain" },
    { quote: "FOCUS Six Sigma sounded intimidating. It's not. It's the most practical thing I've implemented in 10 years.", name: "Small Business Owner", role: "Service business", result: "Reduced waste by 31%" },
  ],
  finance: [
    { quote: "I found $217/month in subscriptions I forgot I had. Prism paid for itself in the first 10 minutes.", name: "Online Coach", role: "Coaching business", result: "Eliminated $2,600/yr in waste" },
    { quote: "I finally know what I can safely spend without checking three apps and guessing. The clarity is worth everything.", name: "Entrepreneur", role: "E-commerce founder", result: "Complete financial visibility" },
    { quote: "My business and personal finances were a mess. Prism separated everything and showed me exactly where I was bleeding money.", name: "Consultant", role: "B2B services", result: "Saved $4,100 in 90 days" },
    { quote: "Tax time used to be a nightmare. Now everything is organized and my accountant actually complimented me.", name: "Freelancer", role: "Creative agency owner", result: "Tax-ready in minutes" },
  ],
};

const FunnelMysteryTestimonial = ({ pillar }: FunnelMysteryTestimonialProps) => {
  const normalizedPillar = pillar?.toLowerCase() === "sacred greeks" ? "faith" : (pillar?.toLowerCase() ?? "coaching");
  const items = TESTIMONIALS[normalizedPillar] || TESTIMONIALS.coaching;

  return (
    <section className="py-12 px-4 bg-muted/20 border-y border-border">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Real Results — Names Withheld for Privacy
          </span>
          <h3 className="font-heading text-2xl font-bold mt-2">
            They Almost Didn't Sign Up Either…
          </h3>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-6">
          {items.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card border border-border rounded-xl p-6 relative"
            >
              <MessageSquareQuote className="w-8 h-8 text-accent/20 absolute top-4 right-4" />
              <p className="text-sm font-body text-foreground/90 italic mb-4">"{t.quote}"</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
                <span className="text-xs font-bold text-accent bg-accent/10 px-2.5 py-1 rounded-full">
                  {t.result}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FunnelMysteryTestimonial;
