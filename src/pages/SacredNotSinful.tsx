import { Helmet } from "react-helmet-async";
import BookHero from "@/components/sacred-not-sinful/BookHero";
import BookOfferCards from "@/components/sacred-not-sinful/BookOfferCards";
import BookAudience from "@/components/sacred-not-sinful/BookAudience";
import BookFinalCTA from "@/components/sacred-not-sinful/BookFinalCTA";

const SacredNotSinful = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a2e] via-[#16213e] to-[#0f3460]">
      <Helmet>
        <title>Sacred Not Sinful | Book by Dr. Lyman Montgomery</title>
        <meta name="description" content="Sacred Not Sinful by Dr. Lyman Montgomery explores faith, identity, and Greek life. A guide for believers navigating culture and conviction." />
        <link rel="canonical" href="https://coachlyman.com/sacred-not-sinful" />
        <meta property="og:title" content="Sacred Not Sinful | Book by Dr. Lyman Montgomery" />
        <meta property="og:description" content="A powerful book for believers navigating faith, identity, and Greek life with biblical clarity." />
        <meta property="og:url" content="https://coachlyman.com/sacred-not-sinful" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="book" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sacred Not Sinful | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Faith, identity, and Greek life explored with biblical clarity." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <BookHero />
      <BookOfferCards />
      <BookAudience />
      <BookFinalCTA />
    </div>
  );
};

export default SacredNotSinful;
