import { Helmet } from "react-helmet-async";
import ebnVideo from "@/assets/ebn-newsletter-60s.mp4.asset.json";
import ebnVideoPoster from "@/assets/ebn-video-poster.jpg.asset.json";
import ebnLogo from "@/assets/ebn-logo.png.asset.json";

const EBN_GREEN = "#00694e";

export default function EBNVideo() {
  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: "#04231b" }}>
      <Helmet>
        <title>EBN Akron Canton Chapter Update | Ebony Bobcat Network</title>
        <meta
          name="description"
          content="Watch the 60 second Ebony Bobcat Network Akron Canton chapter update covering our momentum, goals, and what is ahead."
        />
        <meta property="og:title" content="EBN Akron Canton Chapter Update" />
        <meta
          property="og:description"
          content="A 60 second look at where the Akron Canton Ebony Bobcat Network affiliate is and where we are going."
        />
        <meta property="og:type" content="video.other" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <header className="w-full py-6 text-center" style={{ backgroundColor: EBN_GREEN }}>
        <img
          src={ebnLogo.url}
          alt="Ebony Bobcat Network"
          className="mx-auto h-20 w-auto object-contain"
        />
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-100">
          Akron / Canton Affiliate
        </p>
        <p className="mt-1 text-xs text-emerald-200">
          An affiliate of the Ohio University Alumni Association
        </p>
      </header>

      <main className="container mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-white text-center">
          Ebony Bobcat Network, Akron Canton Affiliate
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
            href="https://www.ebonybobcatnetwork.org/connect"
            className="inline-block rounded-xl px-6 py-3 font-semibold text-white"
            style={{ backgroundColor: EBN_GREEN }}
          >
            Connect with EBN
          </a>
          <a
            href="https://www.ebonybobcatnetwork.org/ebnakroncanton"
            className="inline-block rounded-xl border border-white/25 px-6 py-3 font-semibold text-white"
          >
            Akron / Canton chapter page
          </a>
        </div>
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
