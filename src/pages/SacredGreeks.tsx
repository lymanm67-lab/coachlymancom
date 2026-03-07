import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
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

const SacredGreeks = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Sacred Greeks | Training & Speaking for Pastors, Youth Leaders & Universities</title>
        <meta name="description" content="Book Dr. Lyman Montgomery for keynotes, workshops, and faith-and-Greek-life training. Equip pastors, youth leaders, and campus ministries with the P.R.O.O.F. framework and Sacred Greeks resources." />
        <link rel="canonical" href="https://www.coachlyman.com/sacred-greeks" />
        <meta property="og:title" content="Sacred Greeks | Training & Speaking for Faith Leaders" />
        <meta property="og:description" content="Equip your ministry with training, speaking, and resources to engage Greek life with biblical clarity. Book Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://coachlyman.com/sacred-greeks" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sacred Greeks | Training & Speaking for Pastors & Youth Leaders" />
        <meta name="twitter:description" content="Book Dr. Lyman Montgomery for keynotes, workshops, and faith-and-Greek-life curriculum for your church, campus, or conference." />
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
      <Breadcrumbs items={[{ label: "Sacred Greeks" }]} />
      <EcosystemBanner currentPage="sacred-greeks" />
      <SacredGreeksHero />
      <SacredGreeksFeatures />
      <SacredGreeksSteps />
      <SacredGreeksWhy />
      <SacredGreeksAudience />
      <SacredGreeksJourney />
      <SacredGreeksTestimonials />
      <SacredGreeksPodcast />
      <SacredGreeksCTA />
      <Footer />
    </div>
  );
};

export default SacredGreeks;
