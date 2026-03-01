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
      <SacredGreeksCTA />
      <Footer />
    </div>
  );
};

export default SacredGreeks;
