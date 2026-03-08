import { useState } from "react";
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

const mid = Math.ceil(clients.length / 2);
const row1 = clients.slice(0, mid);
const row2 = clients.slice(mid);

/* ── Accent colors that cycle per card ── */
const accentColors = [
  "hsl(var(--primary))",        // brand orange
  "hsl(200, 80%, 55%)",         // sky blue
  "hsl(280, 60%, 60%)",         // violet
  "hsl(160, 70%, 45%)",         // teal
  "hsl(340, 75%, 55%)",         // rose
  "hsl(45, 90%, 55%)",          // amber / gold
];

const LogoCard = ({ client, index }: { client: typeof clients[0]; index: number }) => {
  const [isHovered, setIsHovered] = useState(false);
  const accent = accentColors[index % accentColors.length];

  return (
    <motion.div
      className="relative flex-shrink-0 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.08, y: -4 }}
      transition={{ type: "spring", stiffness: 350, damping: 22 }}
    >
      <div
        className="relative flex items-center justify-center w-36 h-24 md:w-44 md:h-28 rounded-2xl border-2 transition-all duration-500 ease-out overflow-hidden"
        style={{
          background: isHovered ? "white" : "rgba(255,255,255,0.92)",
          borderColor: isHovered ? accent : "rgba(255,255,255,0.15)",
          boxShadow: isHovered
            ? `0 8px 30px -6px ${accent}44, 0 0 0 1px ${accent}22`
            : "0 2px 8px -2px rgba(0,0,0,0.1)",
        }}
      >
        {/* Colored top accent bar */}
        <div
          className="absolute top-0 left-0 right-0 h-1 transition-all duration-500"
          style={{
            background: isHovered
              ? `linear-gradient(90deg, transparent, ${accent}, transparent)`
              : "transparent",
          }}
        />
        {/* Corner glow on hover */}
        {isHovered && (
          <div
            className="absolute -top-4 -right-4 w-16 h-16 rounded-full blur-xl opacity-30"
            style={{ background: accent }}
          />
        )}
        <img
          src={client.logo}
          alt={client.name}
          className={`
            h-14 md:h-16 w-auto max-w-[85%] object-contain
            transition-all duration-500 relative z-[1]
            ${isHovered ? "grayscale-0 opacity-100" : "grayscale-[0.6] opacity-75"}
          `}
          loading="lazy"
        />
      </div>

      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap z-20"
          >
            <span
              className="px-3 py-1.5 rounded-lg text-xs font-body font-semibold text-white shadow-xl"
              style={{ background: accent }}
            >
              {client.name}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const MarqueeRow = ({
  items,
  reverse = false,
  durationSec = 80,
}: {
  items: typeof clients;
  reverse?: boolean;
  durationSec?: number;
}) => {
  const doubled = [...items, ...items];

  return (
    <div className="relative overflow-hidden group/marquee">
      {/* Edge fade masks — using a multi-color gradient */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 md:w-28 bg-gradient-to-r from-[hsl(225,35%,10%)] via-[hsl(225,35%,10%)/80%] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 md:w-28 bg-gradient-to-l from-[hsl(225,35%,10%)] via-[hsl(225,35%,10%)/80%] to-transparent" />

      <div
        className="flex items-center gap-5 md:gap-6 w-max group-hover/marquee:[animation-play-state:paused]"
        style={{
          animation: `${reverse ? "marquee-reverse" : "marquee"} ${durationSec}s linear infinite`,
        }}
      >
        {doubled.map((client, i) => (
          <LogoCard key={`${client.name}-${i}`} client={client} index={i} />
        ))}
      </div>
    </div>
  );
};

const StatCard = ({ value, label, color }: { value: string; label: string; color: string }) => (
  <motion.div
    className="text-center px-6 py-4 rounded-2xl border border-white/10 backdrop-blur-sm transition-all duration-300 hover:border-white/20"
    whileHover={{ scale: 1.05, y: -2 }}
    style={{
      background: `linear-gradient(135deg, ${color}11, transparent)`,
    }}
  >
    <p className="text-3xl md:text-4xl font-display font-bold" style={{ color }}>
      {value}
    </p>
    <p className="text-xs md:text-sm text-dark-section-foreground/60 font-body mt-1">
      {label}
    </p>
  </motion.div>
);

const ClientLogos = () => (
  <section className="relative py-16 md:py-24 overflow-hidden bg-dark-section text-dark-section-foreground">
    {/* Rich multi-color gradient background */}
    <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,40%,8%)] via-[hsl(240,30%,12%)] to-[hsl(200,35%,10%)]" />

    {/* Animated dot grid with subtle color */}
    <div className="absolute inset-0 opacity-[0.05]" style={{
      backgroundImage: `radial-gradient(circle at 1px 1px, hsl(200,80%,60%) 1px, transparent 0)`,
      backgroundSize: '32px 32px',
    }} />

    {/* Multi-color accent glows */}
    <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[500px] h-[250px] rounded-full bg-primary/12 blur-[100px]" />
    <div className="absolute bottom-0 right-1/4 w-[400px] h-[200px] rounded-full blur-[100px]" style={{ background: "hsl(200,80%,55%,0.08)" }} />
    <div className="absolute top-1/2 right-0 w-[300px] h-[300px] rounded-full blur-[120px]" style={{ background: "hsl(280,60%,55%,0.06)" }} />

    {/* CSS keyframes for marquee */}
    <style>{`
      @keyframes marquee {
        0% { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
      @keyframes marquee-reverse {
        0% { transform: translateX(-50%); }
        100% { transform: translateX(0); }
      }
    `}</style>

    <div className="container mx-auto px-4 relative z-[1]">
      {/* Header */}
      <ScrollReveal>
        <div className="text-center mb-14 md:mb-16">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mx-auto mb-5 h-[2px] w-20 origin-center"
            style={{ background: "linear-gradient(90deg, hsl(200,80%,55%), hsl(var(--primary)), hsl(280,60%,60%))" }}
          />
          <p className="text-xs uppercase tracking-[0.3em] text-primary font-body font-bold mb-3">
            Trusted Partners
          </p>
          <h2 className="font-display text-2xl md:text-3xl lg:text-4xl text-dark-section-foreground font-bold">
            Trusted by <span className="text-primary">Leading Organizations</span>
          </h2>
          <p className="mt-3 text-sm md:text-base text-dark-section-foreground/70 font-body max-w-lg mx-auto">
            Fortune 500 companies, universities, and nonprofits rely on our leadership ecosystem.
          </p>
        </div>
      </ScrollReveal>

      {/* Dual marquee rows — much slower */}
      <div className="space-y-6 md:space-y-8 pb-6">
        <MarqueeRow items={row1} durationSec={90} />
        <MarqueeRow items={row2} reverse durationSec={100} />
      </div>

      {/* Bottom stat bar with color accents */}
      <ScrollReveal>
        <div className="mt-10 md:mt-14 flex flex-wrap items-center justify-center gap-4 md:gap-8">
          <StatCard value="42+" label="Organizations" color="hsl(var(--primary))" />
          <StatCard value="15+" label="Industries" color="hsl(200,80%,55%)" />
          <StatCard value="30+" label="Years Experience" color="hsl(280,60%,60%)" />
        </div>
      </ScrollReveal>
    </div>
  </section>
);

export default ClientLogos;
