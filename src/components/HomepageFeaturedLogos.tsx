import { motion } from "framer-motion";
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
  { name: "Booz Allen Hamilton", logo: boozAllen },
  { name: "KeyBank", logo: keybank },
  { name: "Georgetown University", logo: georgetown },
  { name: "Howard University", logo: howardUni },
  { name: "Butler University", logo: butlerUni },
  { name: "SHRM", logo: shrm },
  { name: "Boys & Girls Clubs", logo: boysGirls },
  { name: "LensCrafters", logo: lenscrafters },
  { name: "Monsanto", logo: monsanto },
];

const HomepageFeaturedLogos = () => (
  <section className="py-10 md:py-14 bg-muted/30 border-y border-border/30" aria-label="Featured clients">
    <div className="container mx-auto px-4">
      <ScrollReveal>
        <p className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground font-body font-semibold mb-6">
          Trusted by Leading Organizations
        </p>
      </ScrollReveal>
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 max-w-5xl mx-auto">
        {featuredClients.map((client, i) => (
          <motion.div
            key={client.name}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            className="flex items-center justify-center h-12 md:h-14 px-3 grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all duration-300"
          >
            <img
              src={client.logo}
              alt={client.name}
              className="max-h-full max-w-[120px] md:max-w-[140px] object-contain"
              loading="lazy"
            />
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default HomepageFeaturedLogos;
