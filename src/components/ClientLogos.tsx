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
import kaplanLogo from "@/assets/clients/kaplan-college.gif";
import intervarsityLogo from "@/assets/clients/intervarsity.png";
import keybankLogo from "@/assets/clients/keybank.jpg";
import wguLogo from "@/assets/clients/western-governors-university.jpg";
import lenscraftersLogo from "@/assets/clients/lenscrafters.png";
import lirmLogo from "@/assets/clients/lirm.jpg";
import markemLogo from "@/assets/clients/markem-imaje.jpg";
import mbdcLogo from "@/assets/clients/mbdc.jpg";
import monsantoLogo from "@/assets/clients/monsanto.png";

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
