import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  NEWSLETTERS,
  PILLAR_META,
  formatNewsletterDate,
  getNewsletterImage,
  getNewsletterFallbackImage,
  type NewsletterPillar,
} from "@/data/newsletters";

import { ArrowRight, Mail } from "lucide-react";

type Filter = "all" | NewsletterPillar;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All Issues" },
  { id: "faith", label: "Faith" },
  { id: "compliance", label: "Compliance" },
  { id: "coaching", label: "Coaching" },
];

const Newsletter = () => {
  const [filter, setFilter] = useState<Filter>("all");

  const issues = useMemo(
    () =>
      filter === "all" ? NEWSLETTERS : NEWSLETTERS.filter((n) => n.pillar === filter),
    [filter]
  );

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Monthly Newsletter Archive | Coach Lyman</title>
        <meta
          name="description"
          content="Read every monthly issue of the Coach Lyman newsletter across Faith, Compliance, and Coaching for entrepreneurs and founders."
        />
        <link rel="canonical" href="https://www.coachlyman.com/newsletter" />
        <meta property="og:title" content="Monthly Newsletter Archive | Coach Lyman" />
        <meta
          property="og:description"
          content="Twelve months of Faith, Compliance, and Coaching issues for founders who want clarity over hustle."
        />
        <meta property="og:url" content="https://www.coachlyman.com/newsletter" />
        <meta property="og:type" content="website" />
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Newsletter" }]} />

      <section className="relative pt-16 lg:pt-24 pb-12 overflow-hidden bg-dark-section">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--accent)/0.10),transparent_60%)]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-background/40 text-xs font-body text-muted-foreground mb-6">
              <Mail className="w-3.5 h-3.5" />
              Coach Lyman Monthly
            </div>
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Monthly Newsletter Archive
            </h1>
            <p className="text-lg text-muted-foreground font-body">
              One issue a month per pillar. Faith, Compliance, and Coaching. Written for
              entrepreneurs who want clarity over hustle.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-10">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-4 py-2 rounded-full text-sm font-body border transition ${
                  filter === f.id
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {issues.map((n) => {
              const meta = PILLAR_META[n.pillar];
              return (
                <Link
                  key={n.slug}
                  to={`/newsletter/${n.slug}`}
                  className={`group rounded-2xl border border-border bg-card/60 hover:bg-card transition flex flex-col overflow-hidden ring-1 ${meta.ring}`}
                >
                  <div className="aspect-[2/1] overflow-hidden bg-muted/30">
                    <img
                      src={getNewsletterImage(n)}
                      alt={n.title}
                      loading="lazy"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = getNewsletterFallbackImage(n); }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-body border ${meta.chip}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-xs text-muted-foreground font-body">
                        {formatNewsletterDate(n.publishedAt)}
                      </span>
                    </div>
                    <h2 className="font-heading text-xl font-semibold mb-3 leading-snug">
                      {n.title}
                    </h2>
                    <p className="text-sm text-muted-foreground font-body mb-6 flex-1">
                      {n.excerpt}
                    </p>
                    <span className={`inline-flex items-center gap-1 text-sm font-body ${meta.accent}`}>
                      Read issue
                      <ArrowRight className="w-4 h-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>

              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-secondary/8 via-accent/5 to-primary/8">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-heading text-3xl font-bold mb-4">Get the next issue first</h2>
            <p className="text-muted-foreground mb-6 font-body">
              One short, useful note per pillar per month. No filler.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-lg border border-border bg-background font-body"
              />
              <Button className="btn-premium font-body">Subscribe</Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Newsletter;
