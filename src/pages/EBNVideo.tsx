import { Helmet } from "react-helmet-async";
import ebnVideo from "@/assets/ebn-newsletter-60s.mp4.asset.json";
import ebnVideoPoster from "@/assets/ebn-video-poster.jpg.asset.json";

export default function EBNVideo() {
  return (
    <div className="min-h-screen bg-dark-section py-12">
      <Helmet>
        <title>EBN Akron Canton Chapter Update Video | Coach Lyman</title>
        <meta
          name="description"
          content="Watch the 60 second Ebony Bobcat Network Akron Canton chapter update covering our momentum, goals, and what is ahead."
        />
      </Helmet>
      <div className="container mx-auto max-w-3xl px-4">
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-white text-center">
          Ebony Bobcat Network, Akron Canton Affiliate
        </h1>
        <p className="mt-2 text-center text-sm text-white/70">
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
        <div className="mt-8 text-center">
          <a
            href="https://www.ebonybobcatnetwork.org/connect"
            className="inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground"
          >
            Connect with EBN
          </a>
        </div>
      </div>
    </div>
  );
}
