import ScrollReveal from "@/components/ScrollReveal";

const logos = [
  {
    name: "IMDB",
    url: "https://www.imdb.com/name/nm16698372/",
    svg: (
      <svg viewBox="0 0 64 32" className="h-6 w-auto" fill="currentColor" aria-hidden="true">
        <rect x="0" y="0" width="64" height="32" rx="4" fill="currentColor" opacity="0.15" />
        <text x="32" y="22" textAnchor="middle" fontSize="14" fontWeight="bold" fill="currentColor" fontFamily="Arial, sans-serif">IMDb</text>
      </svg>
    ),
  },
  {
    name: "Amazon",
    url: "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443",
    svg: (
      <svg viewBox="0 0 120 36" className="h-6 w-auto" aria-hidden="true">
        <path d="M68.5 27.2c-7.5 5.5-18.3 8.4-27.6 8.4C27.1 35.6 14.7 31 5.3 23.2c-.9-.8-.1-1.8.9-1.2 9.8 5.7 21.9 9.1 34.4 9.1 8.4 0 17.7-1.7 26.3-5.3 1.3-.5 2.4.9 1.6 1.4z" fill="currentColor" opacity="0.7"/>
        <path d="M71.3 24c-1.2-1.5-7.8-.7-10.8-.4-.9.1-1-.7-.2-1.3 5.3-3.7 14-2.6 15-1.4 1 1.3-.3 10.3-5.3 14.6-.8.7-1.5.3-1.2-.5 1.1-2.8 3.7-9.5 2.5-11z" fill="currentColor" opacity="0.7"/>
        <text x="40" y="17" textAnchor="middle" fontSize="16" fontWeight="bold" fill="currentColor" fontFamily="Arial, sans-serif" opacity="0.85">amazon</text>
      </svg>
    ),
  },
  {
    name: "Resolute Magazine",
    url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful",
    svg: (
      <svg viewBox="0 0 140 32" className="h-5 w-auto" aria-hidden="true">
        <text x="70" y="22" textAnchor="middle" fontSize="16" fontWeight="700" fill="currentColor" fontFamily="Georgia, serif" letterSpacing="2">RESOLUTE</text>
      </svg>
    ),
  },
  {
    name: "Medium",
    url: "https://medium.com/@Lymanmontgomery",
    svg: (
      <svg viewBox="0 0 120 32" className="h-5 w-auto" fill="currentColor" aria-hidden="true">
        <ellipse cx="14" cy="16" rx="12" ry="12" opacity="0.85"/>
        <ellipse cx="38" cy="16" rx="7" ry="11" opacity="0.85"/>
        <ellipse cx="52" cy="16" rx="3" ry="10" opacity="0.85"/>
        <text x="88" y="22" textAnchor="middle" fontSize="15" fontWeight="400" fontFamily="Georgia, serif" opacity="0.85">Medium</text>
      </svg>
    ),
  },
  {
    name: "TrainHR",
    url: "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
    svg: (
      <svg viewBox="0 0 100 32" className="h-5 w-auto" aria-hidden="true">
        <text x="50" y="22" textAnchor="middle" fontSize="15" fontWeight="bold" fill="currentColor" fontFamily="Arial, sans-serif">TrainHR</text>
      </svg>
    ),
  },
  {
    name: "Greek University",
    url: "https://greekuniversity.org/lyman/",
    svg: (
      <svg viewBox="-8 0 196 32" className="h-5 w-auto" aria-hidden="true">
        <text x="90" y="22" textAnchor="middle" fontSize="14" fontWeight="bold" fill="currentColor" fontFamily="Georgia, serif" letterSpacing="1">GREEK UNIVERSITY</text>
      </svg>
    ),
  },
  {
    name: "BBB",
    url: "https://www.bbb.org",
    svg: (
      <svg viewBox="0 0 100 36" className="h-6 w-auto" aria-hidden="true">
        <rect x="4" y="2" width="92" height="32" rx="4" fill="currentColor" opacity="0.1"/>
        <text x="50" y="24" textAnchor="middle" fontSize="18" fontWeight="bold" fill="currentColor" fontFamily="Arial, sans-serif" opacity="0.85">BBB</text>
        <line x1="10" y1="30" x2="90" y2="30" stroke="currentColor" strokeWidth="2" opacity="0.4"/>
      </svg>
    ),
  },
  {
    name: "Pipelineology",
    url: "https://www.pipelineology.com/e4/",
    svg: (
      <svg viewBox="0 0 130 32" className="h-5 w-auto" aria-hidden="true">
        <circle cx="12" cy="16" r="6" fill="currentColor" opacity="0.6"/>
        <circle cx="12" cy="16" r="3" fill="currentColor" opacity="0.3"/>
        <text x="75" y="22" textAnchor="middle" fontSize="14" fontWeight="600" fill="currentColor" fontFamily="Arial, sans-serif">Pipelineology</text>
      </svg>
    ),
  },
];

const AsSeenIn = () => (
  <section className="py-12 md:py-16 bg-muted/30 border-y border-border/30" aria-label="As seen in media logos">
    <div className="container mx-auto px-4">
      <ScrollReveal>
        <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground font-body font-semibold mb-8">
          As Featured In
        </p>
      </ScrollReveal>

      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 max-w-5xl mx-auto">
        {logos.map((logo) => (
          <a
            key={logo.name}
            href={logo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2.5 px-4 py-2.5 rounded-xl hover:bg-accent/5 transition-all duration-300 min-h-[44px] text-foreground/40 hover:text-foreground/80"
            aria-label={logo.name}
          >
            {logo.svg}
          </a>
        ))}
      </div>
    </div>
  </section>
);

export default AsSeenIn;
