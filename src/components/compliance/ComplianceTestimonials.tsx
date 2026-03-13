import { Quote, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import avatarMarcus from "@/assets/avatars/avatar-marcus.jpg";
import avatarLashonda from "@/assets/avatars/avatar-lashonda.jpg";
import avatarRonald from "@/assets/avatars/avatar-ronald.jpg";
import avatarPatricia from "@/assets/avatars/avatar-patricia.jpg";

const testimonials = [
  {
    quote: "We were drowning in compliance issues before working with Dr. Montgomery. Within 90 days, we had clear policies, trained staff, and passed our review with zero citations.",
    name: "Marcus W.",
    title: "DODD Agency Owner",
    result: "Zero citations",
    avatar: avatarMarcus,
  },
  {
    quote: "The Compliance Power Day was worth every penny. Our team left that session not just compliant — but confident.",
    name: "LaShonda P.",
    title: "Operations Director",
    result: "100% audit pass",
    avatar: avatarLashonda,
  },
  {
    quote: "Dr. Lyman doesn't just fix compliance issues — he builds systems so they never come back. Our turnover dropped 40%.",
    name: "Ronald J.",
    title: "HCBS Provider, Columbus OH",
    result: "40% less turnover",
    avatar: avatarRonald,
  },
  {
    quote: "I went from running my agency in crisis mode to running it with clarity and structure. His 5S™ framework changed everything.",
    name: "Patricia A.",
    title: "Multi-Site Agency Owner",
    result: "Scaled to 3 locations",
    avatar: avatarPatricia,
  },
];

const stats = [
  { value: "0", label: "Citations for Clients" },
  { value: "90", label: "Days to Full Compliance" },
  { value: "40%", label: "Avg. Turnover Reduction" },
  { value: "50+", label: "Agencies Transformed" },
];

const ComplianceTestimonials = () => (
  <section className="py-24 bg-dark-section relative overflow-hidden">
    <div className="absolute top-0 right-0 w-96 h-96 bg-accent/[0.05] rounded-full blur-3xl" />
    <div className="absolute bottom-10 left-10 w-72 h-72 bg-secondary/[0.04] rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-14"
        >
          <motion.div variants={fadeUp} className="w-12 h-1 bg-accent mb-6 rounded-full" />
          <motion.h2 variants={fadeUp} className="font-heading text-4xl md:text-5xl font-bold mb-4 text-dark-section-foreground">
            Agency Owners Trust Us
          </motion.h2>
          <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/60 font-body max-w-2xl">
            Real results from real providers who needed compliance clarity.
          </motion.p>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          variants={staggerContainer(0.06)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14"
        >
          {stats.map((s) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              className="rounded-xl border border-accent/20 bg-accent/[0.06] p-5 text-center"
            >
              <p className="text-3xl font-bold text-accent font-heading">{s.value}</p>
              <p className="text-xs text-dark-section-foreground/50 mt-1">{s.label}</p>
            </motion.div>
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
            <blockquote className="font-heading text-lg sm:text-2xl md:text-3xl font-bold leading-snug mb-6 text-dark-section-foreground/90 break-words">
              &ldquo;{testimonials[0].quote}&rdquo;
            </blockquote>
            <div className="flex items-center gap-3">
              <img src={testimonials[0].avatar} alt={testimonials[0].name} className="w-12 h-12 rounded-full object-cover border-2 border-accent/30" width={48} height={48} loading="lazy" />
              <div>
                <p className="font-bold text-dark-section-foreground">{testimonials[0].name}</p>
                <p className="text-sm text-dark-section-foreground/50">{testimonials[0].title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <ShieldCheck className="w-4 h-4 text-accent" />
                  <span className="text-sm text-accent font-semibold">{testimonials[0].result}</span>
                </div>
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
                className="rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-6 hover:border-accent/30 transition-all duration-300"
              >
                <div className="w-8 h-0.5 bg-accent mb-4" />
                <p className="text-dark-section-foreground/60 italic text-sm leading-relaxed mb-4 font-body">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={t.avatar} alt={t.name} className="w-9 h-9 rounded-full object-cover border border-accent/20" width={36} height={36} loading="lazy" />
                    <div>
                      <p className="font-bold text-sm text-dark-section-foreground">{t.name}</p>
                      <p className="text-xs text-dark-section-foreground/60">{t.title}</p>
                    </div>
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
