import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";

import boozAllen from "@/assets/clients/booz-allen-hamilton.png";
import keybank from "@/assets/clients/keybank.png";
import georgetown from "@/assets/clients/georgetown.jpg";
import howardUni from "@/assets/clients/howard-university.png";
import butlerUni from "@/assets/clients/butler-university.png";
import shrm from "@/assets/clients/shrm.png";
import boysGirls from "@/assets/clients/boys-girls-clubs.png";
import lenscrafters from "@/assets/clients/lenscrafters.png";
import monsanto from "@/assets/clients/monsanto.png";

const featuredClients = [
  { name: "Booz Allen Hamilton", logo: boozAllen, accent: "from-blue-500/20 to-indigo-500/20", ring: "ring-blue-400/40", tag: "Consulting" },
  { name: "KeyBank", logo: keybank, accent: "from-emerald-500/20 to-teal-500/20", ring: "ring-emerald-400/40", tag: "Financial" },
  { name: "Georgetown University", logo: georgetown, accent: "from-slate-500/20 to-blue-500/20", ring: "ring-slate-400/40", tag: "Education" },
  { name: "Howard University", logo: howardUni, accent: "from-red-500/20 to-rose-500/20", ring: "ring-red-400/40", tag: "Education" },
  { name: "Butler University", logo: butlerUni, accent: "from-indigo-500/20 to-purple-500/20", ring: "ring-indigo-400/40", tag: "Education" },
  { name: "SHRM", logo: shrm, accent: "from-amber-500/20 to-orange-500/20", ring: "ring-amber-400/40", tag: "HR" },
  { name: "Boys & Girls Clubs", logo: boysGirls, accent: "from-sky-500/20 to-cyan-500/20", ring: "ring-sky-400/40", tag: "Nonprofit" },
  { name: "LensCrafters", logo: lenscrafters, accent: "from-violet-500/20 to-fuchsia-500/20", ring: "ring-violet-400/40", tag: "Retail" },
  { name: "Monsanto", logo: monsanto, accent: "from-green-500/20 to-lime-500/20", ring: "ring-green-400/40", tag: "Agriculture" },
];

const LogoCard = ({ client, index }: { client: typeof featuredClients[0]; index: number }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.07, duration: 0.5, type: "spring", stiffness: 120 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`
        group relative flex flex-col items-center justify-center
        w-[140px] h-[120px] md:w-[160px] md:h-[130px]
        rounded-2xl border border-border/40
        bg-gradient-to-br ${client.accent}
        backdrop-blur-sm
        cursor-pointer
        transition-all duration-300 ease-out
        hover:shadow-lg hover:shadow-accent/10
        hover:border-accent/30 hover:-translate-y-1
        hover:ring-2 ${client.ring}
      `}
    >
      {/* Glow effect on hover */}
      <div className={`
        absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100
        bg-gradient-to-br ${client.accent}
        blur-xl -z-10 transition-opacity duration-500
      `} />

      <motion.img
        src={client.logo}
        alt={client.name}
        className="max-h-[48px] md:max-h-[56px] max-w-[110px] md:max-w-[120px] object-contain transition-all duration-300 group-hover:scale-110"
        loading="lazy"
        animate={{ filter: hovered ? "grayscale(0%)" : "grayscale(60%)" }}
        transition={{ duration: 0.3 }}
      />

      {/* Tag badge */}
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className="absolute -bottom-2.5 text-[10px] font-body font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground shadow-md"
          >
            {client.tag}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const HomepageFeaturedLogos = () => (
  <section className="py-14 md:py-20 relative overflow-hidden" aria-label="Featured clients">
    {/* Background pattern */}
    <div className="absolute inset-0 opacity-[0.03]" style={{
      backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)`,
      backgroundSize: '32px 32px',
    }} />
    <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />

    <div className="container mx-auto px-4 relative z-10">
      <ScrollReveal>
        <div className="text-center mb-10 md:mb-14">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: 80 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="h-1 bg-gradient-to-r from-accent to-secondary rounded-full mx-auto mb-4"
          />
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-2">
            Trusted by <span className="text-gradient">Leading Organizations</span>
          </h2>
          <p className="text-sm text-muted-foreground font-body max-w-md mx-auto">
            Fortune 500 companies, universities, and nonprofits rely on our leadership ecosystem
          </p>
        </div>
      </ScrollReveal>

      <div className="flex flex-wrap items-center justify-center gap-5 md:gap-6 max-w-5xl mx-auto">
        {featuredClients.map((client, i) => (
          <LogoCard key={client.name} client={client} index={i} />
        ))}
      </div>

      {/* Bottom stat pills */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="flex flex-wrap items-center justify-center gap-3 mt-10"
      >
        {[
          { label: "200+ Organizations", icon: "🏢" },
          { label: "6 Industries", icon: "🌐" },
          { label: "15+ Years", icon: "⏳" },
        ].map((stat) => (
          <span
            key={stat.label}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-muted/50 border border-border/40 text-xs font-body font-semibold text-muted-foreground hover:text-foreground hover:border-accent/40 transition-colors duration-300"
          >
            <span>{stat.icon}</span>
            {stat.label}
          </span>
        ))}
      </motion.div>
    </div>
  </section>
);

export default HomepageFeaturedLogos;
