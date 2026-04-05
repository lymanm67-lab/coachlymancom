import { Helmet } from "react-helmet-async";
import BookHero from "@/components/sacred-not-sinful/BookHero";
import BookOfferCards from "@/components/sacred-not-sinful/BookOfferCards";
import BookAudience from "@/components/sacred-not-sinful/BookAudience";
import BookFinalCTA from "@/components/sacred-not-sinful/BookFinalCTA";
import BookPressMention from "@/components/sacred-not-sinful/BookPressMention";
import BookEndorsements from "@/components/sacred-not-sinful/BookEndorsements";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";

const SacredNotSinful = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a2e] via-[#16213e] to-[#0f3460]">
      <Helmet>
        <title>Sacred Not Sinful | Book by Dr. Lyman Montgomery</title>
        <meta name="description" content="Sacred Not Sinful by Dr. Lyman Montgomery explores faith, identity, and Greek life. Featured in Resolute Magazine. A guide for believers navigating culture and conviction." />
        <link rel="canonical" href="https://www.coachlyman.com/sacred-not-sinful" />
        <meta property="og:title" content="Sacred Not Sinful | Book by Dr. Lyman Montgomery" />
        <meta property="og:description" content="A powerful book for believers navigating faith, identity, and Greek life with biblical clarity. Featured in Resolute Magazine." />
        <meta property="og:url" content="https://www.coachlyman.com/sacred-not-sinful" />
        <meta property="og:image" content="https://www.coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="book" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sacred Not Sinful | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Faith, identity, and Greek life explored with biblical clarity. Featured in Resolute Magazine." />
        <meta name="twitter:image" content="https://www.coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Book",
          name: "Sacred, Not Sinful: A Biblical Response to the Black Greek Letter Organization Debate",
          author: { "@type": "Person", name: "Dr. Lyman A. Montgomery, III", url: "https://www.coachlyman.com" },
          url: "https://www.coachlyman.com/sacred-not-sinful",
          description: "A balanced, biblical response for believers navigating faith and Greek life.",
          genre: "Religion & Spirituality",
          subjectOf: {
            "@type": "Article",
            headline: "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery.",
            url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful",
            publisher: { "@type": "Organization", name: "Resolute Magazine" },
            datePublished: "2026-02-24"
          }
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Books", href: "/books" }, { label: "Sacred Not Sinful" }]} />
      <BookHero />
      <BookPressMention />
      <BookEndorsements />
      <BookOfferCards />
      <BookAudience />
      <BookFinalCTA />
    </div>
  );
};

export default SacredNotSinful;
