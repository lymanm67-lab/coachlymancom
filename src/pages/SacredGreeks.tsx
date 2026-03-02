import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import SacredGreeksHero from "@/components/sacred-greeks/SacredGreeksHero";
import SacredGreeksFeatures from "@/components/sacred-greeks/SacredGreeksFeatures";
import SacredGreeksSteps from "@/components/sacred-greeks/SacredGreeksSteps";
import SacredGreeksWhy from "@/components/sacred-greeks/SacredGreeksWhy";
import SacredGreeksAudience from "@/components/sacred-greeks/SacredGreeksAudience";
import SacredGreeksJourney from "@/components/sacred-greeks/SacredGreeksJourney";
import SacredGreeksTestimonials from "@/components/sacred-greeks/SacredGreeksTestimonials";
import SacredGreeksPodcast from "@/components/sacred-greeks/SacredGreeksPodcast";
import SacredGreeksCTA from "@/components/sacred-greeks/SacredGreeksCTA";
import YouTubeVideoSection from "@/components/YouTubeVideoSection";

const sacredGreeksVideos = [
  { id: "dQw4w9WgXcQ", title: "Faith & Greek Life: Finding Your Identity" },
  { id: "dQw4w9WgXcQ", title: "The P.R.O.O.F. Framework Explained" },
  { id: "dQw4w9WgXcQ", title: "Sacred Greeks Podcast Highlights" },
];

const SacredGreeks = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Sacred Greeks | Faith and Greek Life Integration | Dr. Lyman Montgomery</title>
        <meta name="description" content="Sacred Greeks helps believers in Black Greek Letter Organizations reconcile faith, culture, and calling. Daily devotionals, P.R.O.O.F. framework, and practical tools by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/sacred-greeks" />
        <meta property="og:title" content="Sacred Greeks | Identity and Faith Integration" />
        <meta property="og:description" content="Clarity for Christian Greeks. Daily devotionals, guided reflection, and growth tools built for Greek life." />
        <meta property="og:url" content="https://coachlyman.com/sacred-greeks" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sacred Greeks | Faith and Greek Life Integration" />
        <meta name="twitter:description" content="Helping Greek Life members and faith driven leaders reconcile calling, culture, and conviction." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Sacred Greeks",
          founder: {
            "@type": "Person",
            name: "Dr. Lyman A. Montgomery",
            url: "https://coachlyman.com",
            sameAs: [
              "https://greekuniversity.org/lyman/",
              "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful",
              "https://www.imdb.com/name/nm16698372/",
              "https://www.religionpressreleases.com/article/859377270-new-book-sacred-not-sinful-challenges-debate-on-faith-and-greek-life-in-black-communities"
            ]
          },
          url: "https://coachlyman.com/sacred-greeks"
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "PodcastSeries",
          name: "The Sacred Greeks Podcast",
          description: "Real conversations about faith, fraternity, and finding your footing as a Christian Greek. Hosted by Dr. Lyman Montgomery.",
          url: "https://www.buzzsprout.com/2533260",
          webFeed: "https://feeds.buzzsprout.com/2533260.rss",
          author: {
            "@type": "Person",
            name: "Dr. Lyman A. Montgomery",
            url: "https://coachlyman.com"
          },
          genre: ["Religion & Spirituality", "Christianity", "Greek Life"],
          inLanguage: "en",
          sameAs: [
            "https://podcasts.apple.com/us/podcast/the-sacred-greeks-podcast/id1780377804",
            "https://open.spotify.com/show/6VTfgYuCZKkpbN1n4GxSaP",
            "https://sacredgreeks.jellypod.com"
          ]
        })}</script>
      </Helmet>
      <Header />
      <EcosystemBanner currentPage="sacred-greeks" />
      <SacredGreeksHero />
      <SacredGreeksFeatures />
      <SacredGreeksSteps />
      <SacredGreeksWhy />
      <SacredGreeksAudience />
      <SacredGreeksJourney />
      <SacredGreeksTestimonials />
      <SacredGreeksPodcast />
      <YouTubeVideoSection
        heading="Faith & Identity Videos"
        subtitle="Watch training videos on reconciling faith, culture, and calling."
        videos={sacredGreeksVideos}
      />
      <SacredGreeksCTA />
      <Footer />
    </div>
  );
};

export default SacredGreeks;
