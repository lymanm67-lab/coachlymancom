import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { trackContent } from "@/lib/contentTracker";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import DOMPurify from "dompurify";

const SITE_URL = "https://www.coachlyman.com";

interface LandingPage {
  id: string;
  slug: string;
  title: string;
  meta_description: string;
  h1: string;
  hero_body: string;
  cta_text: string;
  cta_url: string;
  pillar: string;
  target_keyword: string;
  content_html: string;
  faqs: { q: string; a: string }[];
  image_url: string | null;
}

const SEOLandingPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<LandingPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data } = await supabase
        .from("seo_landing_pages" as any)
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .single();
      setPage(data as unknown as LandingPage | null);
      setLoading(false);

      if (data) {
        trackContent({
          contentType: "lead_magnet",
          contentId: (data as any).id,
          contentTitle: (data as any).title,
          contentCategory: (data as any).pillar,
          engagementType: "view",
        });
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-heading font-bold mb-2">Page Not Found</h1>
            <p className="text-muted-foreground mb-4">This page doesn't exist or isn't published yet.</p>
            <Link to="/"><Button>Go Home</Button></Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const trackCtaClick = (destination: string) => {
    try {
      let sid = sessionStorage.getItem("cl_sid");
      if (!sid) {
        sid = crypto.randomUUID();
        sessionStorage.setItem("cl_sid", sid);
      }
      supabase.from("landing_conversions" as any).insert({
        page_slug: page!.slug,
        destination_url: destination,
        event_type: "landing_cta_click",
        referrer: document.referrer || null,
        user_agent: navigator.userAgent,
        session_id: sid,
      }).then(() => {});
    } catch {}
  };

  const faqSchema = page.faqs?.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": page.faqs.map(faq => ({
      "@type": "Question",
      "name": faq.q,
      "acceptedAnswer": { "@type": "Answer", "text": faq.a },
    })),
  } : null;

  return (
    <>
      <Helmet>
        <title>{page.title}</title>
        <meta name="description" content={page.meta_description} />
        <link rel="canonical" href={`${SITE_URL}/l/${page.slug}`} />
        <meta property="og:title" content={page.title} />
        <meta property="og:description" content={page.meta_description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/l/${page.slug}`} />
        {page.image_url && <meta property="og:image" content={page.image_url} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.title} />
        <meta name="twitter:description" content={page.meta_description} />
        {faqSchema && (
          <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        )}
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        {/* Hero */}
        <section className="relative py-16 md:py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-6 leading-tight">
              {page.h1}
            </h1>
            {page.hero_body && (
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
                {page.hero_body}
              </p>
            )}
            <Link to={page.cta_url} onClick={() => trackCtaClick(page.cta_url)}>
              <Button size="lg" className="text-lg px-8 py-6 font-semibold">
                {page.cta_text} <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Image */}
        {page.image_url && (
          <section className="container mx-auto px-4 max-w-4xl -mt-8 mb-12">
            <img
              src={page.image_url}
              alt={page.h1}
              className="w-full rounded-xl shadow-lg"
              loading="lazy"
            />
          </section>
        )}

        {/* Content */}
        {page.content_html && (
          <section className="container mx-auto px-4 max-w-3xl py-12">
            <div
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(page.content_html, { FORBID_TAGS: ["style", "form", "iframe", "object", "embed"], FORBID_ATTR: ["style"] }) }}
            />
          </section>
        )}

        {/* FAQs */}
        {page.faqs?.length > 0 && (
          <section className="container mx-auto px-4 max-w-3xl py-12 border-t border-border/30">
            <h2 className="text-2xl font-heading font-bold mb-8 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {page.faqs.map((faq, i) => (
                <details key={i} className="group rounded-lg border border-border/50 p-4">
                  <summary className="cursor-pointer font-medium text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0" />
                    {faq.q}
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground pl-6">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* The I WILL Method + Related Services */}
        <section className="container mx-auto px-4 max-w-5xl py-12 border-t border-border/30">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-6">
              <h2 className="text-xl font-heading font-bold mb-3">The I WILL Method</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Every engagement runs through the proprietary framework: Intention, Worth, Integrity, Learning, Leverage. Five pillars that move leaders from stuck to shipping.
              </p>
              <Link to="/i-will-framework" className="text-sm font-medium text-primary inline-flex items-center gap-1 hover:underline">
                Explore the framework <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="rounded-xl border border-border/50 p-6">
              <h2 className="text-xl font-heading font-bold mb-3">Related Coaching Services</h2>
              <ul className="space-y-2 text-sm">
                <li><Link to="/l/executive-coach" className="hover:text-primary hover:underline">Executive Coach</Link></li>
                <li><Link to="/l/dodd-compliance-consultant" className="hover:text-primary hover:underline">DODD Compliance Consultant</Link></li>
                <li><Link to="/l/faith-based-leadership-coach" className="hover:text-primary hover:underline">Faith-Based Leadership Coach</Link></li>
                <li><Link to="/l/business-coach-for-entrepreneurs" className="hover:text-primary hover:underline">Business Coach for Entrepreneurs</Link></li>
                <li><Link to="/l/executive-coach-ohio" className="hover:text-primary hover:underline">Executive Coach in Ohio</Link></li>
                <li><Link to="/l/what-is-executive-coaching" className="hover:text-primary hover:underline">What is Executive Coaching?</Link></li>
              </ul>
            </div>
          </div>
        </section>


        {/* Bottom CTA */}
        <section className="bg-primary/5 py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl font-heading font-bold mb-4">Ready to Take the Next Step?</h2>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Join hundreds of leaders who have transformed their operations with proven frameworks.
            </p>
            <Link to={page.cta_url} onClick={() => trackCtaClick(page.cta_url)}>
              <Button size="lg" className="px-8">
                {page.cta_text} <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default SEOLandingPage;
