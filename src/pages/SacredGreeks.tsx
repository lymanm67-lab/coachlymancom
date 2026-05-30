import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import SacredGreeksHero from "@/components/sacred-greeks/SacredGreeksHero";
import SacredGreeksFeatures from "@/components/sacred-greeks/SacredGreeksFeatures";
import SacredGreeksWhy from "@/components/sacred-greeks/SacredGreeksWhy";
import SacredGreeksAudience from "@/components/sacred-greeks/SacredGreeksAudience";
import SacredGreeksTestimonials from "@/components/sacred-greeks/SacredGreeksTestimonials";
import SacredGreeksPodcast from "@/components/sacred-greeks/SacredGreeksPodcast";
import SacredGreeksJourney from "@/components/sacred-greeks/SacredGreeksJourney";
import SacredGreeksCTA from "@/components/sacred-greeks/SacredGreeksCTA";
import IWillFramework, { type Scenario } from "@/components/coaching/IWillFramework";
import PillarReel from "@/components/PillarReel";

const sacredGreeksScenarios: Scenario[] = [
  {
    title: "Pastor asked to counsel a Greek-letter member",
    situation: "A young woman in your congregation is being initiated into a sorority. Her parents are concerned it conflicts with their faith. She's asking you to help her decide.",
    iCant: "I need the denomination's official position first. I don't really need to understand Greek culture — it's all the same. I can't change what sororities do.",
    iWill: "I choose to learn the history of Black Greek-letter organizations before I counsel. I'm worthy of leading this conversation with biblical clarity. I'll stay in a learning posture and leverage Scripture that speaks to identity and covenant.",
  },
  {
    title: "Youth leader planning a Greek Life awareness event",
    situation: "Your campus ministry wants to host an event addressing faith and fraternity life. Some church leaders think it's endorsing Greek organizations, while students want honest dialogue.",
    iCant: "It costs too much political capital. I'll wait until the controversy dies down. I need permission from the senior pastor before I move.",
    iWill: "I choose to create a safe, faith-centered space for dialogue. I deserve to equip young leaders with truth. I'll leverage the PROOF™ framework and Sacred Greeks™ resources to guide the conversation.",
  },
  {
    title: "University chaplain navigating Greek Life on campus",
    situation: "Greek-letter organizations dominate your campus culture. Christian students in fraternities and sororities feel caught between chapter expectations and their faith commitments.",
    iCant: "Greek life and faith don't mix — I can't bridge that gap. I don't need to get involved. These students need to figure it out themselves.",
    iWill: "I choose to meet students where they are. I'm worthy of speaking into both worlds. I'll leverage Dr. Montgomery's training and the Sacred Greeks™ curriculum to build a bridge between identity, faith, and fraternity.",
  },
];

const SacredGreeks = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Sacred Greeks™ | Training & Speaking for Pastors, Youth Leaders & Universities</title>
        <meta name="description" content="Book Dr. Lyman Montgomery for keynotes, workshops, and faith-and-Greek-life training. Equip pastors, youth leaders, and campus ministries with the PROOF™ framework and Sacred Greeks™ resources." />
        <link rel="canonical" href="https://www.coachlyman.com/sacred-greeks" />
        <meta property="og:title" content="Sacred Greeks™ | Training & Speaking for Faith Leaders" />
        <meta property="og:description" content="Equip your ministry with training, speaking, and resources to engage Greek life with biblical clarity. Book Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://coachlyman.com/sacred-greeks" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Sacred Greeks™ | Training & Speaking for Pastors & Youth Leaders" />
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
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            { "@type": "Question", name: "What is Sacred Greeks?", acceptedAnswer: { "@type": "Answer", text: "Sacred Greeks is a training and speaking ministry by Dr. Lyman Montgomery that equips pastors, youth leaders, and campus ministries to engage Greek-letter life with biblical clarity using the P.R.O.O.F. framework — addressing 5 common objections: Pledging, Rituals, Oaths, Obscurity, and Founders." }},
            { "@type": "Question", name: "Is Greek life compatible with Christian faith?", acceptedAnswer: { "@type": "Answer", text: "Dr. Montgomery's book 'Sacred, Not Sinful' provides a biblical framework showing that Greek-letter membership and Christian faith can coexist. The Sacred Greeks program equips leaders to navigate this conversation with wisdom." }},
            { "@type": "Question", name: "Who is this program for?", acceptedAnswer: { "@type": "Answer", text: "Pastors, campus chaplains, youth leaders, BGLO members, and university administrators who want to create faith-centered dialogue around Greek-letter organizations." }},
          ]
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Sacred Greeks" }]} />
      <EcosystemBanner currentPage="sacred-greeks" />
      <SacredGreeksHero />
      <div className="container mx-auto px-4 max-w-4xl">
        <PillarReel src="https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/marketing-videos/faith-reel.mp4" />
      </div>
      <SacredGreeksAudience />
      <SacredGreeksFeatures />
      <SacredGreeksWhy />
      <IWillFramework scenarios={sacredGreeksScenarios} />
      <SacredGreeksTestimonials />
      <SacredGreeksJourney />
      <SacredGreeksPodcast />
      <SacredGreeksCTA />
      <Footer />
    </div>
  );
};

export default SacredGreeks;
