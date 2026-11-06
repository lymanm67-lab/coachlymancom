import { useState } from "react";
import { EBN_THEME } from "@/lib/ebnLinks";

const { GREEN, DARK, GOLD } = EBN_THEME;

export default function YouTubeCard({
  id,
  poster,
  tag,
  title,
  sub,
}: {
  id: string;
  poster: string;
  tag: string;
  title: string;
  sub: string;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative rounded-3xl p-[3px]"
      style={{ background: `linear-gradient(135deg, ${GOLD}, ${GREEN} 50%, ${GOLD})` }}>
      <div className="relative aspect-video w-full overflow-hidden rounded-[calc(1.5rem-3px)] bg-black">
        {playing ? (
          <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen />
        ) : (
          <button onClick={() => setPlaying(true)} aria-label={`Play ${title}`} className="group absolute inset-0 h-full w-full">
            <img src={poster} alt="" loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1500ms] group-hover:scale-105" />
            <span className="absolute inset-0" style={{ background: `linear-gradient(to top, ${DARK}f2 0%, ${DARK}99 45%, ${DARK}26 100%)` }} />
            <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-3 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: GOLD }} />
              <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-white md:text-xs">{tag}</span>
            </span>
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <span className="absolute inset-0 animate-ping rounded-full opacity-40" style={{ backgroundColor: GOLD }} />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-full shadow-2xl transition-transform group-hover:scale-110 md:h-20 md:w-20" style={{ backgroundColor: GOLD }}>
                <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6 md:h-8 md:w-8" fill={DARK}><path d="M8 5v14l11-7z" /></svg>
              </span>
            </span>
            <span className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 text-left text-white">
              <span>
                <span className="block text-lg font-extrabold md:text-3xl">{title}</span>
                <span className="mt-1 block text-xs text-white/75 md:text-sm">{sub}</span>
              </span>
              <span className="hidden rounded-full border border-white/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white transition group-hover:bg-white/10 md:inline-block">Play</span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
