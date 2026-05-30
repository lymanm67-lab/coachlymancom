import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Briefcase, ShieldCheck, Flame, PlayCircle } from "lucide-react";
import { staggerContainer, fadeUp, lineGrow } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";
import coachingCover from "@/assets/pillar-coaching-cover.jpg";
import complianceCover from "@/assets/pillar-compliance-cover.jpg";
import faithCover from "@/assets/pillar-faith-cover.jpg";
import { useAudienceSegment, type AudienceSegment } from "@/hooks/useAudienceSegment";
import TrustBarHero from "@/components/homepage/TrustBarHero";

type Tile = {
  segment: AudienceSegment;
  label: string;
  sub: string;
  Icon: typeof Briefcase;
  ring: string;
  iconColor: string;
  link: string;
  video: string;
  cover: string;
};

const tiles: Tile[] = [
  {
    segment: "coaching",
    label: "Coaching",
    sub: "Clarity, strategy, and growth for founders",
    Icon: Briefcase,
    ring: "hover:border-[hsl(43,74%,55%)] focus-visible:border-[hsl(43,74%,55%)]",
    iconColor: "text-[hsl(43,74%,55%)]",
    link: "/focus-driven-coaching",
    video: "/coaching-reel.mp4",
    cover: coachingCover,
  },
  {
    segment: "agency",
    label: "Compliance",
    sub: "Structure and systems for agency owners",
    Icon: ShieldCheck,
    ring: "hover:border-[hsl(174,72%,45%)] focus-visible:border-[hsl(174,72%,45%)]",
    iconColor: "text-[hsl(174,72%,45%)]",
    link: "/focused-driven-compliance",
    video: "/compliance-reel.mp4",
    cover: complianceCover,
  },
  {
    segment: "greek",
    label: "Faith and Calling",
    sub: "Leadership at the intersection of faith and culture",
    Icon: Flame,
    ring: "hover:border-[hsl(35,92%,55%)] focus-visible:border-[hsl(35,92%,55%)]",
    iconColor: "text-[hsl(35,92%,55%)]",
    link: "/sacred-greeks",
    video: "/faith-reel.mp4",
    cover: faithCover,
  },
];

const TileVideo = ({ src, cover }: { src: string; cover: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  return (
    <div
      className="relative aspect-video w-full overflow-hidden rounded-lg bg-dark-section-foreground/10 mb-3"
      onMouseEnter={() => ref.current?.play().catch(() => {})}
      onMouseLeave={() => {
        if (ref.current) {
          ref.current.pause();
          ref.current.currentTime = 0;
        }
      }}
    >
      <img
        src={cover}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster={cover}
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src={src} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
      <PlayCircle
        className="absolute bottom-2 right-2 w-6 h-6 text-white/85 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)] opacity-90 group-hover:opacity-0 transition-opacity"
        aria-hidden="true"
      />
    </div>
  );
};

const PillarChooserHero = () => {
  const { setSegment } = useAudienceSegment();

  return (
    <section
      className="relative min-h-[90vh] md:min-h-screen flex items-center overflow-hidden"
      aria-label="Choose your path"
    >
      <Helmet>
        <link rel="preload" as="image" href={heroBackground} fetchPriority="high" />
      </Helmet>

      <div className="absolute inset-0">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={heroBackground}
          className="w-full h-full object-cover scale-110"
          aria-hidden="true"
        >
          <source src="/hero-reel.mp4" type="video/mp4" />
        </video>
        <img
          src={heroBackground}
          alt="Dr. Lyman Montgomery"
          className="w-full h-full object-cover scale-110 absolute inset-0"
          fetchPriority="high"
          decoding="sync"
          width={1920}
          height={1080}
          style={{ display: "var(--hero-img-display, none)" }}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[hsl(225,30%,10%,0.92)] via-[hsl(225,30%,12%,0.88)] to-[hsl(225,30%,10%,0.95)]" />

      <div className="container mx-auto px-4 relative z-10 py-20 md:py-0">
        <motion.div
          variants={staggerContainer(0.12)}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto text-center space-y-6"
        >
          <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full mx-auto" />

          <motion.p
            variants={fadeUp}
            className="text-accent font-bold uppercase tracking-[0.2em] text-xs md:text-sm font-body"
          >
            Clarity &middot; Compliance &middot; Calling
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="font-heading text-3xl md:text-5xl lg:text-display-lg font-bold leading-[1.08] text-dark-section-foreground drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
          >
            Three Paths, One Mission:{" "}
            <span className="text-accent">Help You Lead with Clarity</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="font-body text-sm md:text-lg leading-relaxed text-dark-section-foreground/75 max-w-2xl mx-auto"
            style={{ textWrap: "pretty" as any }}
          >
            Pick the path that fits where you are right now. Your selection personalizes the rest of the site so you only see what matters to you.
          </motion.p>

          <TrustBarHero />

          <motion.div
            variants={fadeUp}
            className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2"
          >
            {tiles.map(({ segment, label, sub, Icon, ring, iconColor, link, video, cover }) => (
              <Link
                key={segment}
                to={link}
                onClick={() => setSegment(segment)}
                className={`group block text-left bg-dark-section-foreground/5 hover:bg-dark-section-foreground/10 border border-dark-section-foreground/15 ${ring} rounded-xl p-3 transition-all duration-200 focus:outline-none`}
                aria-label={`Choose ${label} path`}
              >
                <TileVideo src={video} cover={cover} />
                <div className="flex items-start gap-3 px-1 pb-1">
                  <Icon className={`w-6 h-6 shrink-0 ${iconColor}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading font-bold text-base md:text-lg text-dark-section-foreground">
                        {label}
                      </span>
                      <ArrowRight className="w-4 h-4 text-dark-section-foreground/60 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="font-body text-xs md:text-sm text-dark-section-foreground/75 mt-1 leading-snug">
                      {sub}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="pt-2 flex flex-col sm:flex-row gap-3 items-center justify-center"
          >
            <Link
              to="/book"
              className="inline-flex items-center gap-2 text-sm md:text-base font-semibold text-accent hover:text-accent/80 underline-offset-4 hover:underline"
            >
              Not sure? Book a 15 minute call
              <ArrowRight className="w-4 h-4" />
            </Link>
            <span className="hidden sm:inline text-dark-section-foreground/30">&middot;</span>
            <Link
              to="/start"
              className="inline-flex items-center gap-2 text-sm md:text-base font-semibold text-dark-section-foreground/90 hover:text-accent underline-offset-4 hover:underline"
            >
              See the full path
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default PillarChooserHero;
