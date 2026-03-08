import ScrollReveal from "@/components/ScrollReveal";

const logos = [
  { name: "IMDB", url: "https://www.imdb.com/name/nm16698372/", initials: "IMDB", color: "bg-amber-500/10 text-amber-500 group-hover:bg-amber-500/20" },
  { name: "Amazon", url: "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443", initials: "A", color: "bg-orange-500/10 text-orange-500 group-hover:bg-orange-500/20" },
  { name: "TrainHR", url: "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850", initials: "THR", color: "bg-sky-500/10 text-sky-500 group-hover:bg-sky-500/20" },
  { name: "Greek University", url: "https://greekuniversity.org/lyman/", initials: "GU", color: "bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500/20" },
  { name: "Resolute Magazine", url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful", initials: "RM", color: "bg-rose-500/10 text-rose-500 group-hover:bg-rose-500/20" },
  { name: "Medium", url: "https://medium.com/@Lymanmontgomery", initials: "M", color: "bg-foreground/[0.06] text-foreground/60 group-hover:bg-foreground/10" },
  { name: "BBB", url: "https://www.bbb.org", initials: "BBB", color: "bg-blue-500/10 text-blue-500 group-hover:bg-blue-500/20" },
  { name: "Pipelineology", url: "https://www.pipelineology.com/e4/", initials: "P", color: "bg-violet-500/10 text-violet-500 group-hover:bg-violet-500/20" },
];

const AsSeenIn = () => (
  <section className="py-12 md:py-16 bg-muted/30 border-y border-border/30" aria-label="As seen in media logos">
    <div className="container mx-auto px-4">
      <ScrollReveal>
        <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground font-body font-semibold mb-8">
          As Featured In
        </p>
      </ScrollReveal>

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 max-w-5xl mx-auto">
        {logos.map((logo) => (
          <a
            key={logo.name}
            href={logo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2.5 px-4 py-2.5 rounded-xl hover:bg-accent/5 transition-all duration-300 min-h-[44px]"
          >
            <span className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-heading font-bold transition-colors ${logo.color}`}>
              {logo.initials}
            </span>
            <span className="text-sm md:text-base font-heading font-bold text-foreground/60 group-hover:text-foreground transition-colors duration-300">
              {logo.name}
            </span>
          </a>
        ))}
      </div>
    </div>
  </section>
);

export default AsSeenIn;
