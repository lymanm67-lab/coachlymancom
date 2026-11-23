import EBNSeo from "@/components/ebn/EBNSeo";
import ebnVideo from "@/assets/ebn-newsletter-60s.mp4.asset.json";
import ebnVideoPoster from "@/assets/ebn-video-poster.jpg.asset.json";
import { HUB_DISCLOSURE } from "@/lib/ebnLinks";

const EBN_GREEN = "#00694e";

export default function EBNVideo() {
  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: "#04231b" }}>
      <EBNSeo page="video" />

      <header className="w-full py-6 text-center" style={{ backgroundColor: EBN_GREEN }}>
        <p className="text-2xl font-extrabold tracking-tight text-white">Akron-Canton Alumni Bulletin</p>
        <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-emerald-100">
          Independent alumni information site
        </p>
      </header>

      <main className="container mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-white text-center">
          Akron-Canton Bobcats
        </h1>
        <p className="mt-2 text-center text-sm text-emerald-100/80">
          A 60 second look at where we are and where we are going.
        </p>
        <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-black">
          <video
            src={ebnVideo.url}
            poster={ebnVideoPoster.url}
            controls
            autoPlay
            playsInline
            className="w-full h-auto"
          />
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/ebn/text-reminders"
            className="inline-block rounded-xl px-6 py-3 font-semibold text-white"
            style={{ backgroundColor: EBN_GREEN }}
          >
            Get meeting reminders
          </a>
          <a
            href="/ebn"
            className="inline-block rounded-xl border border-white/25 px-6 py-3 font-semibold text-white"
          >
            Visit the Akron-Canton Alumni Bulletin
          </a>
        </div>
        <p className="mt-8 text-center text-xs text-emerald-100/70">{HUB_DISCLOSURE}</p>
      </main>

      <footer className="pb-12 text-center text-xs text-emerald-100/60">
        <a
          href="https://www.facebook.com/EBN330"
          className="underline"
          target="_blank"
          rel="noopener"
        >
          facebook.com/EBN330
        </a>
      </footer>
    </div>
  );
}
