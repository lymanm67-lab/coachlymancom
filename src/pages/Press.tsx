import { Helmet } from "react-helmet-async";
import { ExternalLink, Newspaper, Mic, Award, Film, GraduationCap, BookOpen, Calendar, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import pressHeroBg from "@/assets/press-hero-bg.jpg";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";
import drLymanSpeaking from "@/assets/dr-lyman-speaking.jpg";
import pressPodcastScene from "@/assets/press-podcast-scene.jpg";
import pressBooksScene from "@/assets/press-books-scene.jpg";

// Category accent colors for visual variety
const CATEGORY_ACCENTS: Record<string, { border: string; bg: string; text: string; badge: string }> = {
  interviews: { border: "border-amber-500/30", bg: "hover:bg-amber-500/10", text: "text-amber-400", badge: "bg-amber-500/15 text-amber-400" },
  podcasts: { border: "border-emerald-500/30", bg: "hover:bg-emerald-500/10", text: "text-emerald-400", badge: "bg-emerald-500/15 text-emerald-400" },
  film: { border: "border-rose-500/30", bg: "hover:bg-rose-500/10", text: "text-rose-400", badge: "bg-rose-500/15 text-rose-400" },
  speaking: { border: "border-sky-500/30", bg: "hover:bg-sky-500/10", text: "text-sky-400", badge: "bg-sky-500/15 text-sky-400" },
  medium: { border: "border-violet-500/30", bg: "hover:bg-violet-500/10", text: "text-violet-400", badge: "bg-violet-500/15 text-violet-400" },
  books: { border: "border-orange-500/30", bg: "hover:bg-orange-500/10", text: "text-orange-400", badge: "bg-orange-500/15 text-orange-400" },
};

const MotionButton = motion.create(Button);

const MEDIA_CATEGORIES = {
  interviews: {
    label: "Interviews & Articles",
    items: [
      {
        icon: Newspaper,
        outlet: "VoyageOhio",
        title: "Inspiring Conversations with Dr. Lyman Montgomery of Focused Driven Lifestyle Coaching LLC",
        description: "A feature interview on Dr. Montgomery's journey, coaching philosophy, and the founding of Focused Driven Lifestyle Coaching.",
        type: "Interview",
        url: "https://voyageohio.com/interview/inspiring-conversations-with-dr-lyman-montgomery-of-focused-driven-lifestyle-coaching-llc",
      },
      {
        icon: Newspaper,
        outlet: "The Coach Space",
        title: "When 'I Can't' Is Really a Sign You're Ready for Change",
        description: "An article unpacking how the phrase 'I can't' often signals readiness for transformation, and how to move from resistance to growth.",
        type: "Article",
        url: "https://thecoachspace.com/blog/when-i-cant-is-really-a-sign-youre-ready-for-change/",
      },
      {
        icon: Newspaper,
        outlet: "Resolute Magazine",
        title: "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery.",
        description: "An in-depth interview exploring the intersection of Greek-letter organizations and Christian faith, featuring insights from Sacred, Not Sinful.",
        type: "Interview",
        url: "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful",
      },

      {
        icon: Newspaper,
        outlet: "Journal of Cyber Policy",
        title: "Dr. Lyman Montgomery Introduces CLEAR Framework for High-Achieving Professionals",
        description: "Coverage of the CLEAR Framework methodology designed to help leaders achieve sustainable clarity and performance.",
        type: "Press Release",
        url: "https://journalofcyberpolicy.com/dr-lyman-montgomery-introduces-clear-framework-for-high-achieving-professionals/",
      },
      {
        icon: Newspaper,
        outlet: "EINPresswire / Religion Press Releases",
        title: "New Book Sacred, Not Sinful Challenges Debate on Faith and Greek Life in Black Communities",
        description: "National press coverage of Sacred, Not Sinful and its groundbreaking perspective on faith integration within historically Black Greek-letter organizations.",
        type: "Press Release",
        url: "https://www.religionpressreleases.com/article/859375270-new-book-sacred-not-sinful-challenges-debate-on-faith-and-greek-life-in-black-communities",
      },
      {
        icon: Newspaper,
        outlet: "Noomii",
        title: "6 Ways to Focus Your Mind at Work",
        description: "Practical strategies for maintaining mental clarity and peak focus in the workplace, published on the world's largest directory of life coaches.",
        type: "Article",
        url: "https://www.noomii.com/articles/7224-6-ways-to-focus-your-mind-at-work",
      },
      {
        icon: Newspaper,
        outlet: "Vocal Media",
        title: "Why We Should Be Thankful as Black Greek Members",
        description: "A reflective piece on gratitude, legacy, and the enduring value of Black Greek-letter organization membership.",
        type: "Article",
        url: "https://vocal.media/humans/why-we-should-be-thankful-as-black-greek-members",
      },
      {
        icon: Newspaper,
        outlet: "Time Business News",
        title: "From Crisis to Clarity: Dr. Lyman Montgomery's Blueprint for Scaling DODD Agencies",
        description: "An in-depth feature on Dr. Montgomery's strategic blueprint for scaling Ohio DODD agencies from crisis management to sustainable clarity and growth.",
        type: "Article",
        url: "https://timebusinessnews.com/from-crisis-to-clarity-dr-lyman-montgomerys-blueprint-for-scaling-dodd-agencies/",
      },
      {
        icon: Newspaper,
        outlet: "Influencer Daily",
        title: "Navigating the Compliance Maze: How Dr. Lyman Montgomery and FDCA Empower DODD Agencies to Thrive",
        description: "Coverage of how Dr. Montgomery and Focused-Driven Compliance & Assurance help DODD agencies navigate complex regulatory landscapes and achieve operational excellence.",
        type: "Article",
        url: "https://influencerdaily.com/navigating-the-compliance-maze-how-dr-lyman-montgomery-and-fdca-empower-dodd-agencies-to-thrive/",
      },
      {
        icon: Newspaper,
        outlet: "USA News",
        title: "From Compliance to Clarity: Strategies for Scaling with Purpose and Precision",
        description: "National coverage of Dr. Montgomery's compliance-to-clarity methodology for scaling organizations with purpose-driven precision.",
        type: "Article",
        url: "https://usanews.com/newsroom/From_Compliance_To_Clarity_Strategies_For_Scaling_With_Purpose_And_Precision",
      },
      {
        icon: Newspaper,
        outlet: "The Insider Weekly",
        title: "Faith-Based Approach to Clarity and Purpose Transforms Lives of High Achievers",
        description: "A feature on how Dr. Montgomery's faith-based coaching approach helps high-achieving professionals find clarity, purpose, and sustainable success.",
        type: "Article",
        url: "https://theinsiderweekly.com/faith-based-approach-to-clarity-and-purpose-transforms-lives-of-high-achievers/",
      },
      {
        icon: Newspaper,
        outlet: "The NY Telegraph",
        title: "Finding Clarity in Chaos: How One Coach Helps High Achievers Reclaim Purpose",
        description: "An editorial profile on Dr. Montgomery's coaching methodology for helping high achievers cut through chaos and reclaim their sense of purpose.",
        type: "Article",
        url: "https://thenytelegraph.com/finding-clarity-in-chaos-how-one-coach-helps-high-achievers-reclaim-purpose/",
      },
      {
        icon: Newspaper,
        outlet: "TechBullion",
        title: "How to Pass a DODD Site Visit Audit: A Step-by-Step Compliance Guide for Ohio Providers",
        description: "A comprehensive compliance guide authored by Dr. Montgomery, providing Ohio DODD providers with actionable steps to pass site visit audits with confidence.",
        type: "Article",
        url: "https://techbullion.com/how-to-pass-a-dodd-site-visit-audit-a-step-by-step-compliance-guide-for-ohio-providers/",
      },
      {
        icon: Newspaper,
        outlet: "Presentainer Magazine",
        title: "Featured in Presentainer — Public Speaking & Presentation Excellence",
        description: "Dr. Montgomery featured in Presentainer magazine for his expertise in public speaking, leadership communication, and presentation mastery.",
        type: "Magazine Feature",
        url: "https://heyzine.com/flip-book/c989238e72.html#page/18",
      },
    ],
  },
  podcasts: {
    label: "Podcast Appearances",
    items: [
      {
        icon: Mic,
        outlet: "Pipelineology Podcast",
        title: "AI Partners: Harnessing Technology Without Losing the Human Touch",
        description: "A conversation about leveraging AI in leadership coaching while maintaining authentic human connection and ethical standards.",
        type: "Podcast",
        url: "https://www.pipelineology.com/e4/",
      },
      {
        icon: Mic,
        outlet: "Refine & Shine Podcast",
        title: "The 5S Framework Nobody Tells You About — Until Now",
        description: "Dr. Montgomery shares the 5S Framework for sustainable leadership, covering strategy, structure, systems, staffing, and soul alignment.",
        type: "Podcast",
        url: "https://refineandshinepodcast.com/episodes/the-5s-framework-nobody-tells-you-about-until-now",
      },
      {
        icon: Mic,
        outlet: "The Sacred Greeks Podcast",
        title: "Hosted by Dr. Lyman Montgomery — Faith, Fraternity, and Finding Your Footing",
        description: "Dr. Montgomery's own podcast exploring real conversations about Christian identity within Greek-letter life. Available on Apple Podcasts, Spotify, and more.",
        type: "Podcast (Host)",
        url: "https://sacredgreeks.jellypod.com",
      },
      {
        icon: Mic,
        outlet: "Scale 2 The Top with Dr. Lyman Montgomery",
        title: "Why Core Values Matter",
        description: "Dr. Montgomery hosts a deep dive into why core values are the foundation of sustainable leadership, organizational culture, and personal growth.",
        type: "Podcast (Host)",
        url: "https://www.podchaser.com/podcasts/scale-2-the-top-with-dr-lyman-608966/episodes/why-core-values-matter-40227843",
      },
      {
        icon: Mic,
        outlet: "Career Coaching Secrets",
        title: "From Chaos to Clarity: Lyman Montgomery on Focus-Driven Success",
        description: "Dr. Montgomery shares how to move from overwhelm to clarity using focused-driven strategies for career and personal breakthroughs.",
        type: "Podcast",
        url: "https://podscan.fm/podcasts/career-coaching-secrets/episodes/from-chaos-to-clarity-lyman-montgomery-on-focus-driven-success",
      },
      {
        icon: Mic,
        outlet: "Apple Podcasts",
        title: "Ep 16: Sacred Not Sinful — Can You Be Greek & Still Follow Christ?",
        description: "A compelling episode exploring whether Greek-letter membership and Christian faith can coexist, featuring Dr. Montgomery's biblical perspective.",
        type: "Podcast",
        url: "https://podcasts.apple.com/us/podcast/ep-16-sacred-not-sinful-can-you-be-greek-still-follow/id1851549420?i=1000743407223",
      },
    ],
  },
  film: {
    label: "Film & Documentary",
    items: [
      {
        icon: Film,
        outlet: "IMDB",
        title: "Featured in the Award-Winning Documentary 'UnMASKing Hope'",
        description: "Dr. Montgomery appears in the critically acclaimed documentary exploring resilience, faith, and community impact.",
        type: "Documentary",
        url: "https://www.imdb.com/name/nm16698372/",
      },
    ],
  },
  speaking: {
    label: "Speaker Profiles & Affiliations",
    items: [
      {
        icon: GraduationCap,
        outlet: "Greek University",
        title: "Faculty Speaker & Leadership Coach",
        description: "Official faculty profile at Greek University, where Dr. Montgomery provides leadership development and mentoring for Greek-letter organizations.",
        type: "Profile",
        url: "https://greekuniversity.org/lyman/",
      },
      {
        icon: Award,
        outlet: "TrainHR",
        title: "Compliance Expert & Featured Speaker",
        description: "Speaker profile showcasing Dr. Montgomery's expertise in HR compliance, DODD regulations, and organizational leadership.",
        type: "Speaker Profile",
        url: "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
      },
      {
        icon: Award,
        outlet: "GlobalCompliancePanel",
        title: "Compliance Expert & Featured Speaker",
        description: "Featured speaker on compliance strategy, risk mitigation, and leadership development for healthcare and human services organizations.",
        type: "Speaker Profile",
        url: "https://gcplearning.com/control/speakerprofile?speaker_id=62344",
      },
      {
        icon: Award,
        outlet: "WealthFit",
        title: "Expert Profile — Lyman Montgomery",
        description: "Featured expert on WealthFit's platform, sharing insights on entrepreneurship, personal development, and building a focused-driven lifestyle.",
        type: "Expert Profile",
        url: "https://wealthfit.com/expert/lyman-montgomery/",
      },
    ],
  },
  medium: {
    label: "Medium Articles",
    items: [
      {
        icon: PenLine,
        outlet: "Medium",
        title: "The P.R.O.O.F. Framework: A Biblical Approach to Greek Life",
        description: "A pinned article introducing the P.R.O.O.F. Framework — addressing the 5 most common objections to Greek life (Pledging, Rituals, Oaths, Obscurity, Founders) with biblical methodology.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/the-p-r-o-o-f-framework-a-biblical-approach-to-greek-life-8621a430192c",
      },
      {
        icon: PenLine,
        outlet: "Medium",
        title: "Welcome to Sacred Greeks: A New Conversation on Faith and Fraternity",
        description: "The founding article of the Sacred Greeks movement — opening a new dialogue on faith, identity, and Greek-letter life.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/welcome-to-sacred-greeks-a-new-conversation-on-faith-and-fraternity-948208d2fca3",
      },
      {
        icon: PenLine,
        outlet: "Medium",
        title: "Are Black Greek Letter Organizations Sinful? The Question Nobody Can Escape",
        description: "A bold examination of the most controversial question in BGLO culture — answered with scripture, history, and intellectual honesty.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/are-black-greek-letter-organizations-sinful-the-question-nobody-can-escape-cc6fe1d9e77d",
      },
      {
        icon: PenLine,
        outlet: "Medium",
        title: "Black Greek Life and Christian Faith: What Every Divine Nine Member Should Know",
        description: "Essential reading for Divine Nine members navigating the intersection of Greek-letter traditions and Christian conviction.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/black-greek-life-and-christian-faith-what-every-divine-nine-member-should-know-10753cbb3a3c",
      },
      {
        icon: PenLine,
        outlet: "Medium",
        title: "Standing Up for Jesus in My Letters",
        description: "A personal testimony on living out Christian faith boldly while wearing Greek letters with pride and purpose.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/standing-up-for-jesus-in-my-letters-098e13f24056",
      },
      {
        icon: PenLine,
        outlet: "Medium",
        title: "Redeeming the Letters: How Faith and Fraternity Can Heal the Divide",
        description: "A vision for how faith-driven Greeks can bridge the gap between church critics and Greek-letter communities.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/redeeming-the-letters-how-faith-and-fraternity-can-heal-the-divide-by-dr-lyman-a-montgomery-1357f58157d2",
      },
      {
        icon: PenLine,
        outlet: "Medium",
        title: "Revival on the Yard: When a Frat House Becomes Holy Ground",
        description: "Reimagining Greek spaces as places of spiritual revival, service, and authentic Christian community.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/revival-on-the-yard-when-a-frat-house-becomes-holy-ground-5bf5fa6fdd77",
      },
      {
        icon: PenLine,
        outlet: "Medium",
        title: "What Is the FOCUS Decluttering Method and How Can It Help You Create Calm from Chaos?",
        description: "A practical framework for decluttering your life, mind, and environment to achieve sustainable focus and productivity.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/what-is-the-focus-decluttering-method-and-how-can-it-help-you-create-calm-from-chaos-80aa50ebcb4e",
      },
      {
        icon: PenLine,
        outlet: "Medium",
        title: "7 Focused Habits That Make You Magnetic and More Productive",
        description: "Actionable habits that build personal magnetism and peak productivity — rooted in the Focused-Driven lifestyle philosophy.",
        type: "Article",
        url: "https://medium.com/@Lymanmontgomery/7-focused-habits-that-make-you-magnetic-and-more-productive-2ea0e14a1c3",
      },
    ],
  },
  books: {
    label: "Published Works",
    items: [
      {
        icon: BookOpen,
        outlet: "Dr. Lyman Montgomery",
        title: "From I CAN'T to I WILL™",
        description: "Coming December 8, 2026. Dr. Lyman A. Montgomery combines personal storytelling with practical coaching tools to help you examine recurring delay, own your decisions, and take one responsible step forward. Reflection exercises and a thirty-day action plan turn insight into action while respecting real limits.",
        type: "Book",
        url: "https://www.coachlyman.com/preorder-i-will",
      },
      {
        icon: BookOpen,
        outlet: "Amazon",
        title: "Sacred, Not Sinful: A Biblical Response to the Black Greek Letter Organizations Debate (2025)",
        description: "The groundbreaking book that challenges the false choice between Greek-letter membership and Christian faith, offering a biblical framework for integration.",
        type: "Book",
        url: "https://www.amazon.com/dp/B0DRX93G6Y",
      },
      {
        icon: BookOpen,
        outlet: "Amazon",
        title: "SHATTERED MASKS: From Tragedies to Strategies, 7 Keys to Unlock a Focused Driven Lifestyle (2025)",
        description: "A powerful second edition exploring how personal tragedies can be transformed into actionable strategies for living a focused, purpose-driven life.",
        type: "Book",
        url: "https://a.co/d/07KTAs26",
      },
      {
        icon: BookOpen,
        outlet: "Amazon",
        title: "Harmony in the Hustle: Reimagining Employee Relations for a Modern Workforce (2024)",
        description: "A forward-thinking exploration of employee relations, advocating for strategies that foster harmony, inclusivity, and productivity in the modern workplace.",
        type: "Book",
        url: "https://a.co/d/0eCSieIz",
      },
      {
        icon: BookOpen,
        outlet: "Amazon",
        title: "Focused-Driven Lifestyle Strategies: 7 Strategies to Get Focused, Refocus, and Stay Focused in a Distracted World (2017)",
        description: "Practical strategies for achieving laser focus in an increasingly distracted world, with actionable tools for personal and professional growth.",
        type: "Book",
        url: "https://a.co/d/0785z4r5",
      },
      {
        icon: BookOpen,
        outlet: "Amazon",
        title: "72 Questions… To Ask: When Starting, Growing or Sustaining Your Business (2017)",
        description: "Your essential guide with the right questions to ask when starting, growing, or sustaining your business. Part of the 7 Minutes 2 Success series.",
        type: "Book",
        url: "https://a.co/d/06VQPNo7",
      },
      {
        icon: BookOpen,
        outlet: "Amazon",
        title: "7 Minutes 2 Success: Creating Your Legacy Through Entrepreneurship (2016)",
        description: "All about starting, running, and sustaining your business — creating a lasting legacy through entrepreneurship.",
        type: "Book",
        url: "https://a.co/d/07MPuV0V",
      },
      {
        icon: BookOpen,
        outlet: "Amazon",
        title: "Shattered Masks: 7 Masks We Wear (2011)",
        description: "The original exploration of the masks people wear and the transformative power of authenticity, vulnerability, and self-awareness.",
        type: "Book",
        url: "https://a.co/d/0bgxbmQ6",
      },
    ],
  },
};

const Press = () => {
  return (
    <>
      <Helmet>
        <title>Press & Media | Dr. Lyman Montgomery Interviews</title>
        <meta name="description" content="Explore Dr. Lyman Montgomery's media features: interviews in Resolute Magazine, podcast appearances, Medium articles on faith & Greek life, compliance leadership, and published books." />
        <meta name="keywords" content="Dr. Lyman Montgomery, press, media, interviews, podcasts, Sacred Greeks, BGLO, Black Greek letter organizations, faith and fraternity, compliance, leadership coaching, Medium articles, DODD compliance, Ohio DODD, FDCA, Focused-Driven Compliance, TechBullion, Time Business News" />
        <link rel="canonical" href="https://www.coachlyman.com/press" />
        <meta property="og:title" content="Press & Media | Dr. Lyman Montgomery — Interviews, Podcasts & Articles" />
        <meta property="og:description" content="Media appearances, interviews, podcasts, and published articles by Dr. Lyman Montgomery on faith-driven leadership, Greek life, and compliance." />
        <meta property="og:url" content="https://www.coachlyman.com/press" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Press & Media | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Interviews, podcasts, Medium articles, and published works by Dr. Lyman Montgomery." />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Press & Media — Dr. Lyman Montgomery",
            description: "A comprehensive collection of media appearances, interviews, podcasts, Medium articles, and press coverage featuring Dr. Lyman Montgomery.",
            url: "https://www.coachlyman.com/press",
            mainEntity: {
              "@type": "Person",
              name: "Dr. Lyman A. Montgomery III",
              jobTitle: "Leadership Coach, Author, and Compliance Consultant",
              url: "https://www.coachlyman.com",
              sameAs: [
                "https://medium.com/@Lymanmontgomery",
                "https://www.linkedin.com/in/coachlyman",
                "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443",
                "https://www.sacredgreekslife.com",
                "https://www.focusosapp.com",
                "https://www.imdb.com/name/nm16698372/",
                "https://greekuniversity.org/lyman/",
                "https://wealthfit.com/expert/lyman-montgomery/",
                "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
                "https://vocal.media/humans/why-we-should-be-thankful-as-black-greek-members",
                "https://timebusinessnews.com/from-crisis-to-clarity-dr-lyman-montgomerys-blueprint-for-scaling-dodd-agencies/",
                "https://influencerdaily.com/navigating-the-compliance-maze-how-dr-lyman-montgomery-and-fdca-empower-dodd-agencies-to-thrive/",
                "https://usanews.com/newsroom/From_Compliance_To_Clarity_Strategies_For_Scaling_With_Purpose_And_Precision",
                "https://theinsiderweekly.com/faith-based-approach-to-clarity-and-purpose-transforms-lives-of-high-achievers/",
                "https://thenytelegraph.com/finding-clarity-in-chaos-how-one-coach-helps-high-achievers-reclaim-purpose/",
                "https://techbullion.com/how-to-pass-a-dodd-site-visit-audit-a-step-by-step-compliance-guide-for-ohio-providers/"
              ],
            },
            hasPart: [
              ...Object.values(MEDIA_CATEGORIES).flatMap(cat =>
                cat.items.map(item => ({
                  "@type": item.type === "Podcast" || item.type === "Podcast (Host)" ? "PodcastEpisode" : item.type === "Book" ? "Book" : "Article",
                  name: item.title,
                  url: item.url,
                  publisher: { "@type": "Organization", name: item.outlet },
                }))
              ),
            ],
          })}
        </script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Press & Media" }]} />

      {/* Hero — with background image */}
      <section className="relative pt-2 md:pt-4 pb-20 md:pb-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={pressHeroBg} alt="" className="w-full h-full object-cover" aria-hidden="true" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(220,60%,10%,0.88)] via-[hsl(220,60%,12%,0.92)] to-[hsl(220,60%,15%)]" />
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-emerald-500/8 rounded-full blur-3xl" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16 max-w-5xl mx-auto"
          >
            {/* Headshot */}
            <motion.div variants={fadeUp} className="flex-shrink-0">
              <div className="w-40 h-40 md:w-52 md:h-52 rounded-full overflow-hidden border-4 border-accent/30 shadow-2xl ring-4 ring-white/10">
                <img src={drLymanHeadshot} alt="Dr. Lyman Montgomery" className="w-full h-full object-cover object-top" width={208} height={208} />
              </div>
            </motion.div>

            {/* Text */}
            <div className="text-center lg:text-left">
              <motion.div variants={lineGrow} className="w-16 h-1 bg-gradient-to-r from-accent to-secondary rounded-full mx-auto lg:mx-0 mb-4" />
              <motion.span variants={fadeUp} className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-accent mb-4">
                Press & Media
              </motion.span>
              <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold mb-6 text-white">
                In the News
              </motion.h1>
              <motion.p variants={fadeUp} className="font-body text-lg md:text-xl text-white/70 max-w-2xl mb-8">
                Dr. Lyman Montgomery has been featured across national publications, podcasts, documentaries, and speaking platforms — sharing insights on faith-driven leadership, compliance, and organizational excellence.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap justify-center lg:justify-start gap-3">
                {[
                  { label: "Interviews", key: "interviews" },
                  { label: "Podcasts", key: "podcasts" },
                  { label: "Film", key: "film" },
                  { label: "Speaker", key: "speaking" },
                  { label: "Medium", key: "medium" },
                  { label: "Books", key: "books" },
                ].map((tag, i) => {
                  const colors = ["text-amber-400 border-amber-500/30 hover:bg-amber-500/20", "text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20", "text-rose-400 border-rose-500/30 hover:bg-rose-500/20", "text-sky-400 border-sky-500/30 hover:bg-sky-500/20", "text-violet-400 border-violet-500/30 hover:bg-violet-500/20", "text-orange-400 border-orange-500/30 hover:bg-orange-500/20"];
                  return (
                    <a
                      key={tag.key}
                      href={`#section-${tag.key}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(`section-${tag.key}`)?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full border ${colors[i]} bg-white/5 cursor-pointer transition-colors duration-200`}
                    >
                      {tag.label}
                    </a>
                  );
                })}
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Media Sections — Navy Blue with category accents */}
      <div className="bg-[hsl(220,60%,15%)]">
        {Object.entries(MEDIA_CATEGORIES).map(([key, category], catIndex) => {
          const accent = CATEGORY_ACCENTS[key] || CATEGORY_ACCENTS.interviews;

          // Image divider config
          const dividerImages: Record<string, { src: string; alt: string }> = {
            interviews: { src: pressPodcastScene, alt: "Podcast studio microphone" },
            speaking: { src: drLymanSpeaking, alt: "Dr. Lyman Montgomery speaking on stage" },
            medium: { src: pressBooksScene, alt: "Published works and press coverage" },
          };

          return (
          <div key={key}>
            {/* Image divider after certain sections */}
            {dividerImages[key] && catIndex > 0 && (
              <ScrollReveal>
                <div className="relative h-48 md:h-64 overflow-hidden">
                  <img
                    src={dividerImages[key].src}
                    alt={dividerImages[key].alt}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    width={1280}
                    height={512}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[hsl(220,60%,15%)] via-transparent to-[hsl(220,60%,15%)]" />
                </div>
              </ScrollReveal>
            )}

            <section id={`section-${key}`} className={`py-16 ${catIndex % 2 === 1 ? 'bg-white/[0.03]' : ''} scroll-mt-20`}>
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <ScrollReveal>
                  <div className="flex items-center gap-3 mb-8">
                    <div className={`w-1 h-8 rounded-full bg-gradient-to-b ${key === 'interviews' ? 'from-amber-400 to-amber-600' : key === 'podcasts' ? 'from-emerald-400 to-emerald-600' : key === 'film' ? 'from-rose-400 to-rose-600' : key === 'speaking' ? 'from-sky-400 to-sky-600' : key === 'medium' ? 'from-violet-400 to-violet-600' : 'from-orange-400 to-orange-600'}`} />
                    <h2 className="font-heading text-2xl md:text-3xl font-bold text-white">
                      {category.label}
                    </h2>
                  </div>
                </ScrollReveal>

                <div className="grid md:grid-cols-2 gap-6">
                  {category.items.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <ScrollReveal key={i} delay={i * 80}>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group flex flex-col gap-3 rounded-xl border border-white/10 bg-[hsl(220,50%,18%)] p-6 hover:${accent.border} ${accent.bg} transition-all duration-300 h-full`}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className={`w-5 h-5 ${accent.text} flex-shrink-0`} />
                            <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${accent.badge}`}>
                              {item.type}
                            </span>
                          </div>
                          <h3 className={`font-body text-base md:text-lg font-bold leading-snug text-white group-hover:${accent.text} transition-colors`}>
                            {item.title}
                          </h3>
                          <p className="text-sm text-white/60 leading-relaxed flex-1">
                            {item.description}
                          </p>
                          <span className="text-xs text-white/40 flex items-center gap-1 mt-auto pt-2">
                            {item.outlet} <ExternalLink className="w-3 h-3" />
                          </span>
                        </a>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
          </div>
          );
        })}
      </div>

      {/* CTA */}
      <section className="py-20 bg-[hsl(220,60%,12%)] border-t border-white/10">
        <div className="container mx-auto px-4 text-center">
          <ScrollReveal>
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 text-white">
              Media & Speaking Inquiries
            </h2>
            <p className="text-white/70 text-lg max-w-2xl mx-auto mb-8">
              Dr. Montgomery is available for podcast interviews, keynote speaking engagements, panel discussions, and media features on leadership, compliance, and faith integration.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" variant="secondary" className="font-semibold btn-premium">
                <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                  <Calendar className="w-4 h-4 mr-2" />
                  Book a Call
                </a>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-semibold">
                <Link to="/#contact">
                  Contact for Media Inquiries
                </Link>
              </Button>
            </div>
          </ScrollReveal>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default Press;
