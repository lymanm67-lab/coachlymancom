import { motion } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";

import agcLogo from "@/assets/clients/agc.png";
import allAmericanLogo from "@/assets/clients/all-american-speakers.png";
import ascdLogo from "@/assets/clients/ascd.png";
import assentLogo from "@/assets/clients/assent-global.png";
import astdLogo from "@/assets/clients/astd.png";
import bgsuLogo from "@/assets/clients/bgsu.png";
import boozAllenLogo from "@/assets/clients/booz-allen-hamilton.png";
import boysGirlsLogo from "@/assets/clients/boys-girls-clubs.png";
import butlerTechLogo from "@/assets/clients/butler-tech.jpg";
import butlerUniLogo from "@/assets/clients/butler-university.png";
import centralStateLogo from "@/assets/clients/central-state.jpg";
import cupaHrLogo from "@/assets/clients/cupa-hr.png";
import daytonPsLogo from "@/assets/clients/dayton-public-schools.gif";
import doubletreeLogo from "@/assets/clients/doubletree-hilton.png";
import shrmLogo from "@/assets/clients/shrm.png";

const clients = [
  { name: "AGC of America", logo: agcLogo },
  { name: "All American Speakers", logo: allAmericanLogo },
  { name: "ASCD", logo: ascdLogo },
  { name: "Assent Global", logo: assentLogo },
  { name: "ASTD", logo: astdLogo },
  { name: "Bowling Green State University", logo: bgsuLogo },
  { name: "Booz Allen Hamilton", logo: boozAllenLogo },
  { name: "Boys & Girls Clubs of America", logo: boysGirlsLogo },
  { name: "Butler Tech", logo: butlerTechLogo },
  { name: "Butler University", logo: butlerUniLogo },
  { name: "Central State University", logo: centralStateLogo },
  { name: "CUPA-HR", logo: cupaHrLogo },
  { name: "Dayton Public Schools", logo: daytonPsLogo },
  { name: "DoubleTree by Hilton", logo: doubletreeLogo },
  { name: "SHRM", logo: shrmLogo },
];

const ClientLogos = () => (
  <section className="py-14 md:py-20 bg-muted/20 border-y border-border/20">
    <div className="container mx-auto px-4">
      <ScrollReveal>
        <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground font-body font-semibold mb-10">
          Organizations We've Worked With
        </p>
      </ScrollReveal>

      <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 max-w-5xl mx-auto">
        {clients.map((client, i) => (
          <motion.div
            key={client.name}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.45 }}
            className="grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all duration-300"
          >
            <img
              src={client.logo}
              alt={client.name}
              className="h-10 md:h-14 w-auto object-contain"
              loading="lazy"
            />
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default ClientLogos;
