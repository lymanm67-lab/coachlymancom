import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";

import agcLogo from "@/assets/clients/agc.png";
import allAmericanLogo from "@/assets/clients/all-american-speakers.png";
import ascdLogo from "@/assets/clients/ascd.png";
import assentLogo from "@/assets/clients/assent-global.png";
import astdLogo from "@/assets/clients/astd.png";
import bgsuLogo from "@/assets/clients/bgsu.png";
import boozAllenLogo from "@/assets/clients/booz-allen-hamilton.jpg";
import boysGirlsLogo from "@/assets/clients/boys-girls-clubs.png";
import butlerTechLogo from "@/assets/clients/butler-tech.jpg";
import butlerUniLogo from "@/assets/clients/butler-university.png";
import centralStateLogo from "@/assets/clients/central-state.jpg";
import cupaHrLogo from "@/assets/clients/cupa-hr.png";
import daytonPsLogo from "@/assets/clients/dayton-public-schools.gif";
import doubletreeLogo from "@/assets/clients/doubletree-hilton.png";
import shrmLogo from "@/assets/clients/shrm.png";
import indianaChamberLogo from "@/assets/clients/indiana-chamber.png";
import drcOhioLogo from "@/assets/clients/drc-ohio.jpg";
import espeakersLogo from "@/assets/clients/espeakers.jpg";
import gcpLearningLogo from "@/assets/clients/gcp-learning.png";
import georgetownLogo from "@/assets/clients/georgetown.jpg";
import globalComplianceLogo from "@/assets/clients/global-compliance.png";
import gsfLogo from "@/assets/clients/global-speakers-federation.jpg";
import gsdcLogo from "@/assets/clients/gsdc.png";
import hightowersLogo from "@/assets/clients/hightowers-petroleum.jpg";
import hobartLogo from "@/assets/clients/hobart.png";
import hockingLogo from "@/assets/clients/hocking-college.jpg";
import howardLogo from "@/assets/clients/howard-university.png";
import hrtrainLogo from "@/assets/clients/hrtrainonline.png";
import inspiringSpeakersLogo from "@/assets/clients/inspiring-speakers.jpg";
import itwLogo from "@/assets/clients/itw.gif";
import jobsPlusLogo from "@/assets/clients/jobs-plus.jpg";
import kaplanLogo from "@/assets/clients/kaplan-college.png";
import intervarsityLogo from "@/assets/clients/intervarsity.png";
import keybankLogo from "@/assets/clients/keybank.jpg";
import wguLogo from "@/assets/clients/western-governors-university.jpg";
import lenscraftersLogo from "@/assets/clients/lenscrafters.png";
import lirmLogo from "@/assets/clients/lirm.jpg";
import markemLogo from "@/assets/clients/markem-imaje.jpg";
import mbdcLogo from "@/assets/clients/mbdc.jpg";
import monsantoLogo from "@/assets/clients/monsanto.png";
import greekUniversityLogo from "@/assets/clients/greek-university.png";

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
  { name: "Ohio DRC", logo: drcOhioLogo },
  { name: "eSpeakers", logo: espeakersLogo },
  { name: "GCP Learning", logo: gcpLearningLogo },
  { name: "Georgetown University", logo: georgetownLogo },
  { name: "Global Compliance Institute", logo: globalComplianceLogo },
  { name: "Global Speakers Federation", logo: gsfLogo },
  { name: "Greek University", logo: greekUniversityLogo },
  { name: "GSDC", logo: gsdcLogo },
  { name: "Hightowers Petroleum", logo: hightowersLogo },
  { name: "Hobart", logo: hobartLogo },
  { name: "Hocking College", logo: hockingLogo },
  { name: "Howard University", logo: howardLogo },
  { name: "HRTrainOnline", logo: hrtrainLogo },
  { name: "Inspiring Speakers", logo: inspiringSpeakersLogo },
  { name: "InterVarsity", logo: intervarsityLogo },
  { name: "ITW", logo: itwLogo },
  { name: "Jobs Plus", logo: jobsPlusLogo },
  { name: "Kaplan College", logo: kaplanLogo },
  { name: "KeyBank", logo: keybankLogo },
  { name: "LensCrafters", logo: lenscraftersLogo },
  { name: "LIRM", logo: lirmLogo },
  { name: "Markem-Imaje", logo: markemLogo },
  { name: "MBDC", logo: mbdcLogo },
  { name: "Monsanto", logo: monsantoLogo },
  { name: "Indiana Chamber", logo: indianaChamberLogo },
  { name: "SHRM", logo: shrmLogo },
  { name: "Western Governors University", logo: wguLogo },
];

// Split clients into two rows for dual-marquee effect
const mid = Math.ceil(clients.length / 2);
const row1 = clients.slice(0, mid);
const row2 = clients.slice(mid);

const MarqueeRow = ({
  items,
  reverse = false,
  speed = 35,
}: {
  items: typeof clients;
  reverse?: boolean;
  speed?: number;
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Duplicate for seamless loop
  const doubled = [...items, ...items];

  return (
    <div
      className="relative overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setHoveredIdx(null);
      }}
    >
      {/* Edge fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 md:w-24 bg-gradient-to-r from-dark-section to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 md:w-24 bg-gradient-to-l from-dark-section to-transparent" />

      <motion.div
        className="flex items-center gap-6 md:gap-8 w-max"
        animate={{
          x: reverse ? ["0%", "-50%"] : ["-50%", "0%"],
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: speed,
            ease: "linear",
          },
        }}
        style={{
          animationPlayState: isPaused ? "paused" : "running",
        }}
      >
        {doubled.map((client, i) => {
          const isHovered = hoveredIdx === i;
          return (
            <motion.div
              key={`${client.name}-${i}`}
              className="relative flex-shrink-0 group cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              animate={{
                scale: isHovered ? 1.12 : 1,
              }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              {/* Glass card */}
                <div
                className={`
                  relative flex items-center justify-center
                  w-28 h-20 md:w-36 md:h-24
                  rounded-xl border
                  transition-all duration-500 ease-out
                  ${
                    isHovered
                      ? "bg-white/15 border-primary/40 shadow-[0_8px_32px_-8px_hsl(var(--primary)/0.35)]"
                      : "bg-white/5 border-white/10 shadow-sm"
                  }
                  backdrop-blur-sm
                `}
              >
                <img
                  src={client.logo}
                  alt={client.name}
                  className={`
                    h-10 md:h-12 w-auto max-w-[80%] object-contain
                    transition-all duration-500 brightness-0 invert
                    ${isHovered ? "grayscale-0 opacity-100" : "grayscale opacity-40"}
                  `}
                  loading="lazy"
                />
              </div>

              {/* Tooltip */}
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.2 }}
                    className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap z-20"
                  >
                    <span className="px-2.5 py-1 rounded-md bg-foreground text-background text-xs font-body font-medium shadow-lg">
                      {client.name}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};

const ClientLogos = () => (
  <section className="relative py-16 md:py-24 overflow-hidden bg-dark-section text-dark-section-foreground">
    {/* Bold gradient background */}
    <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,35%,10%)] via-[hsl(225,30%,14%)] to-[hsl(260,25%,12%)]" />
    {/* Animated grid pattern */}
    <div className="absolute inset-0 opacity-[0.06]" style={{
      backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--primary)) 1px, transparent 0)`,
      backgroundSize: '28px 28px',
    }} />
    {/* Accent glow */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-primary/10 blur-[120px]" />

    <div className="container mx-auto px-4 relative z-[1]">
      {/* Header */}
      <ScrollReveal>
        <div className="text-center mb-14 md:mb-16">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mx-auto mb-5 h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent origin-center"
          />
          <p className="text-xs uppercase tracking-[0.25em] text-primary font-body font-bold mb-3">
            Trusted Partners
          </p>
          <h2 className="font-display text-2xl md:text-3xl lg:text-4xl text-dark-section-foreground font-bold">
            Organizations We've Worked With
          </h2>
          <p className="mt-3 text-sm md:text-base text-dark-section-foreground/60 font-body max-w-lg mx-auto">
            From Fortune 500 companies to leading universities — we deliver results across industries.
          </p>
        </div>
      </ScrollReveal>

      {/* Dual marquee rows */}
      <div className="space-y-6 md:space-y-8 pb-6">
        <MarqueeRow items={row1} speed={40} />
        <MarqueeRow items={row2} reverse speed={45} />
      </div>

      {/* Bottom stat bar */}
      <ScrollReveal>
        <div className="mt-10 md:mt-14 flex flex-wrap items-center justify-center gap-6 md:gap-12">
          {[
            { value: "41+", label: "Organizations" },
            { value: "15+", label: "Industries" },
            { value: "30+", label: "Years Experience" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl md:text-3xl font-display font-bold text-primary">
                {stat.value}
              </p>
              <p className="text-xs md:text-sm text-dark-section-foreground/60 font-body mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </div>
  </section>
);

export default ClientLogos;
