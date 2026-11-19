import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { WaitlistForm } from "./WaitlistForm";

export type PromoConfig = {
  path: string; seoTitle: string; seoDescription: string; eyebrow: string; h1: string; hook: string;
  videoUrl?: string; poster?: string; startDate?: string; endDate?: string; signupSlug: string; ctaLabel: string; schedule: string;
  sections: { title: string; items: { title: string; body: string }[] }[];
  whoFor: string[]; offer: { title: string; body: string; label: string; href: string };
};

/** Shared promo landing layout; sign-up goes to the WebinarOS registration page once the webinar is published. */
export function PromoLanding({ c }: { c: PromoConfig }) {
  const [live, setLive] = useState<boolean | null>(null);
  useEffect(() => { supabase.rpc("get_public_webinar", { _slug: c.signupSlug }).then(({ data }) => setLive(!!data)); }, [c.signupSlug]);
  const url = `https://www.coachlyman.com${c.path}`;
  const cta = (where: string) => live ? (
    <Button asChild size="lg" className="text-base px-8"><Link to={`/webinar/${c.signupSlug}`}>{c.ctaLabel}</Link></Button>
  ) : live === null ? (
    <Button size="lg" disabled className="text-base px-8">Loading...</Button>
  ) : <WaitlistForm slug={c.signupSlug} id={where} />;
  return (
    <main className="min-h-screen bg-dark-section text-dark-section-foreground">
      <Helmet>
        <title>{c.seoTitle}</title>
        <meta name="description" content={c.seoDescription} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={c.seoTitle} />
        <meta property="og:description" content={c.seoDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", "@type": "Event", name: c.h1, description: c.seoDescription,
          ...(c.startDate ? { startDate: c.startDate, endDate: c.endDate ?? c.startDate } : {}),
          eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled", isAccessibleForFree: true,
          location: { "@type": "VirtualLocation", url }, organizer: { "@type": "Organization", name: "Coach Lyman", url: "https://www.coachlyman.com" },
          offers: { "@type": "Offer", price: 0, priceCurrency: "USD", url } })}</script>
      </Helmet>
      <section className="mx-auto max-w-6xl px-6 py-14 grid gap-10 md:grid-cols-[1fr_340px] items-center">
        <div className="space-y-5">
          <p className="text-sm uppercase tracking-widest text-primary font-semibold">{c.eyebrow}</p>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">{c.h1}</h1>
          <p className="text-lg text-white/70">{c.hook}</p>
          <p className="font-medium text-white/90">{c.schedule}</p>
          {cta("top")}
        </div>
        {c.videoUrl ? (
          <video src={c.videoUrl} poster={c.poster} controls playsInline className="w-full rounded-2xl border border-white/10 shadow-2xl aspect-[9/16] bg-black/40" aria-label={`${c.h1} preview video`} />
        ) : c.poster ? <img src={c.poster} alt={`Presenter for ${c.h1}`} className="w-full rounded-2xl border border-white/10 shadow-2xl aspect-[9/16] object-cover" /> : null}
      </section>
      {c.sections.map((s) => (
        <section key={s.title} className="mx-auto max-w-6xl px-6 py-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">{s.title}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {s.items.map((i) => (
              <article key={i.title} className="rounded-xl border border-white/10 bg-white/5 p-5">
                <h3 className="font-semibold text-lg text-white">{i.title}</h3>
                <p className="mt-2 text-white/65">{i.body}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Who this is for</h2>
        <ul className="grid gap-2 md:grid-cols-2 text-white/70 list-disc pl-5">{c.whoFor.map((w) => <li key={w}>{w}</li>)}</ul>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 grid gap-4 md:grid-cols-[1fr_auto] items-center">
          <div><h2 className="text-2xl font-bold text-white">{c.offer.title}</h2><p className="mt-2 text-white/65">{c.offer.body}</p></div>
          <Button asChild variant="outline" size="lg" className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"><a href={c.offer.href}>{c.offer.label}</a></Button>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-14 text-center space-y-4">
        <h2 className="text-3xl font-bold">{live === false ? "Your seat will be free. Get on the list." : "Your seat is free. Save it now."}</h2>
        <div className="flex justify-center text-left">{cta("bottom")}</div>
      </section>
    </main>
  );
}
