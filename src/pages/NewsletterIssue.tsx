import { Link, useParams, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import ReactMarkdown from "react-markdown";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import NewsletterEngagement from "@/components/NewsletterEngagement";
import {
  getNewsletterBySlug,
  getAdjacentInPillar,
  getRelatedNewsletters,
  getPreviousNewsletters,
  getNewsletterImage,
  getNewsletterFallbackImage,
  PILLAR_META,
  formatNewsletterDate,
} from "@/data/newsletters";
import { ArrowLeft, ArrowRight } from "lucide-react";


const NewsletterIssue = () => {
  const { slug } = useParams<{ slug: string }>();
  const issue = slug ? getNewsletterBySlug(slug) : undefined;

  if (!issue) {
    return <Navigate to="/newsletter" replace />;
  }

  const meta = PILLAR_META[issue.pillar];
  const { prev, next } = getAdjacentInPillar(issue);
  const related = getRelatedNewsletters(issue, 3);
  const url = `https://www.coachlyman.com/newsletter/${issue.slug}`;

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>{`${issue.title} | Coach Lyman Newsletter`}</title>
        <meta name="description" content={issue.excerpt.slice(0, 158)} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={issue.title} />
        <meta property="og:description" content={issue.excerpt.slice(0, 158)} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: issue.title,
            description: issue.excerpt,
            datePublished: issue.publishedAt,
            author: {
              "@type": "Person",
              name: "Dr. Lyman Montgomery",
            },
            publisher: {
              "@type": "Organization",
              name: "Coach Lyman",
            },
            mainEntityOfPage: url,
            articleSection: meta.label,
          })}
        </script>
      </Helmet>

      <Header />
      <Breadcrumbs
        items={[
          { label: "Newsletter", href: "/newsletter" },
          { label: issue.title },
        ]}
      />

      <article className="bg-dark-section">
        <header className="pt-12 pb-10">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-body border ${meta.chip}`}
                >
                  {meta.label}
                </span>
                <span className="text-xs text-muted-foreground font-body">
                  {formatNewsletterDate(issue.publishedAt)}
                </span>
              </div>
              <h1 className="font-heading text-3xl md:text-5xl font-bold mb-6 leading-tight">
                {issue.title}
              </h1>
              <p className="text-lg text-muted-foreground font-body">{issue.excerpt}</p>
            </div>
            <div className="max-w-5xl mx-auto mt-10">
              <div className={`rounded-2xl overflow-hidden border border-border ring-1 ${meta.ring} aspect-[2/1] bg-muted/30`}>
                <img
                  src={getNewsletterImage(issue)}
                  alt={issue.title}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = getNewsletterFallbackImage(issue); }}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </header>


        <div className="pb-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto prose prose-invert prose-headings:font-heading prose-p:font-body prose-li:font-body prose-p:text-foreground/90 prose-headings:text-foreground prose-strong:text-foreground prose-h2:mt-10 prose-h2:mb-3 prose-h2:text-2xl">
              <ReactMarkdown>{issue.bodyMarkdown}</ReactMarkdown>

              <div className="not-prose mt-12 p-6 rounded-2xl border border-border bg-card/60 text-center">
                <p className="font-body text-sm text-muted-foreground mb-3">
                  Next step from this issue
                </p>
                <Button asChild className="btn-premium font-body">
                  <Link to={issue.cta.href}>{issue.cta.label}</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </article>

      <NewsletterEngagement slug={issue.slug} />

      {(prev || next) && (
        <section className="py-10 border-t border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto grid sm:grid-cols-2 gap-4">
              {prev ? (
                <Link
                  to={`/newsletter/${prev.slug}`}
                  className="group p-4 rounded-xl border border-border hover:bg-card transition"
                >
                  <span className="flex items-center gap-1 text-xs text-muted-foreground font-body mb-1">
                    <ArrowLeft className="w-3 h-3" /> Previous in {meta.label}
                  </span>
                  <span className="font-heading font-semibold">{prev.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  to={`/newsletter/${next.slug}`}
                  className="group p-4 rounded-xl border border-border hover:bg-card transition sm:text-right"
                >
                  <span className="flex sm:justify-end items-center gap-1 text-xs text-muted-foreground font-body mb-1">
                    Next in {meta.label} <ArrowRight className="w-3 h-3" />
                  </span>
                  <span className="font-heading font-semibold">{next.title}</span>
                </Link>
              ) : (
                <span />
              )}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-7xl mx-auto">
              <h2 className="font-heading text-2xl font-bold mb-6 text-center">
                More from {meta.label}
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {related.map((n) => {
                  const rMeta = PILLAR_META[n.pillar];
                  return (
                    <Link
                      key={n.slug}
                      to={`/newsletter/${n.slug}`}
                      className={`rounded-2xl border border-border bg-card/60 hover:bg-card transition overflow-hidden ring-1 ${rMeta.ring} flex flex-col`}
                    >
                      <div className="aspect-[2/1] overflow-hidden bg-muted/30">
                        <img
                          src={getNewsletterImage(n)}
                          alt={n.title}
                          loading="lazy"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = getNewsletterFallbackImage(n); }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5">
                        <span className="text-xs text-muted-foreground font-body">
                          {formatNewsletterDate(n.publishedAt)}
                        </span>
                        <h3 className="font-heading text-lg font-semibold mt-2">{n.title}</h3>
                        <p className="text-sm text-muted-foreground font-body mt-2 line-clamp-3">
                          {n.excerpt}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {(() => {
        const previous = getPreviousNewsletters(issue, 6);
        if (previous.length === 0) return null;
        return (
          <section className="py-12 border-t border-border bg-dark-section/40">
            <div className="container mx-auto px-4">
              <div className="max-w-7xl mx-auto">
                <h2 className="font-heading text-2xl font-bold mb-6 text-center">
                  Previous Issues
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {previous.map((n) => {
                    const pMeta = PILLAR_META[n.pillar];
                    return (
                      <Link
                        key={n.slug}
                        to={`/newsletter/${n.slug}`}
                        className="group flex gap-3 p-3 rounded-xl border border-border bg-card/40 hover:bg-card transition"
                      >
                        <div className="w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-muted/30">
                          <img
                            src={getNewsletterImage(n)}
                            alt={n.title}
                            loading="lazy"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).src = getNewsletterFallbackImage(n); }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="min-w-0 flex flex-col">
                          <span className={`inline-block w-fit px-2 py-0.5 rounded-full text-[10px] font-body border ${pMeta.chip}`}>
                            {pMeta.label}
                          </span>
                          <h3 className="font-heading text-sm font-semibold mt-1 line-clamp-2">
                            {n.title}
                          </h3>
                          <span className="text-xs text-muted-foreground font-body mt-auto">
                            {formatNewsletterDate(n.publishedAt)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
                <div className="text-center mt-8">
                  <Link
                    to="/newsletter"
                    className="inline-flex items-center gap-1 text-sm font-body text-primary hover:underline"
                  >
                    Browse the full archive <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      })()}



      <Footer />
    </div>
  );
};

export default NewsletterIssue;
