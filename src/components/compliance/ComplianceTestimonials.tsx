import { Quote, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  {
    quote: "We were drowning in compliance issues before working with Dr. Montgomery. Within 90 days, we had clear policies, trained staff, and passed our review with zero citations.",
    name: "Marcus W.",
    title: "DODD Agency Owner",
    result: "Zero citations",
  },
  {
    quote: "The Compliance Power Day was worth every penny. Our team left that session not just compliant — but confident. We know exactly what to do and when.",
    name: "LaShonda P.",
    title: "Operations Director",
    result: "100% audit pass",
  },
  {
    quote: "Dr. Lyman doesn't just fix compliance issues — he builds systems so they never come back. Our turnover dropped 40% after implementing his engagement framework.",
    name: "Ronald J.",
    title: "HCBS Provider, Columbus OH",
    result: "40% less turnover",
  },
  {
    quote: "I went from running my agency in crisis mode to running it with clarity and structure. His 5S framework changed everything about how I lead my team.",
    name: "Patricia A.",
    title: "Multi-Site Agency Owner",
    result: "Scaled to 3 locations",
  },
];

const stats = [
  { value: "0", label: "Citations for Clients" },
  { value: "90", label: "Days to Full Compliance" },
  { value: "40%", label: "Avg. Turnover Reduction" },
  { value: "50+", label: "Agencies Transformed" },
];

const ComplianceTestimonials = () => (
  <section className="py-24 bg-background relative overflow-hidden">
    <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-16">
          <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            Agency Owners Trust Us
          </h2>
          <p className="text-lg text-muted-foreground font-body max-w-2xl">
            Real results from real providers who needed compliance clarity
          </p>
        </div>

        {/* Social proof stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14"
        >
          {stats.map((s, i) => (
            <div
              key={i}
              className="rounded-xl border border-accent/20 bg-accent/5 p-5 text-center"
            >
              <p className="text-3xl font-bold text-accent font-heading">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Featured + grid */}
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Large featured */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 flex flex-col justify-center"
          >
            <Quote className="w-12 h-12 text-accent/20 mb-6" />
            <blockquote className="font-heading text-lg sm:text-2xl md:text-3xl font-bold leading-snug mb-6 text-foreground/90 break-words">
              "{testimonials[0].quote}"
            </blockquote>
            <div>
              <p className="font-bold">{testimonials[0].name}</p>
              <p className="text-sm text-muted-foreground">{testimonials[0].title}</p>
              <div className="flex items-center gap-2 mt-2">
                <ShieldCheck className="w-4 h-4 text-accent" />
                <span className="text-sm text-accent font-semibold">{testimonials[0].result}</span>
              </div>
            </div>
          </motion.div>

          {/* Cards */}
          <div className="lg:col-span-3 space-y-4">
            {testimonials.slice(1).map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 hover:border-accent/30 transition-all duration-300"
              >
                <div className="w-8 h-0.5 bg-accent mb-4" />
                <p className="text-muted-foreground italic text-sm leading-relaxed mb-4 font-body">
                  "{t.quote}"
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.title}</p>
                  </div>
                  <span className="text-xs font-semibold text-accent bg-accent/10 px-3 py-1 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    {t.result}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default ComplianceTestimonials;
