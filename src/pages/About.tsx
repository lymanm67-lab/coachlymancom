import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  BookOpen,
  Building2,
  GraduationCap,
  Mic,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Laptop,
  Users,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { staggerContainer, fadeUp, textReveal } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ScrollReveal from "@/components/ScrollReveal";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";
import pressHeroBg from "@/assets/press-hero-bg.jpg";

const WEALTH_STREAMS = [
  {
    icon: Building2,
    title: "Consulting and compliance firm",
    text: "Focused-Driven Compliance & Assurance helps Ohio DODD agencies pass site visits, audits and plans of correction. Contracts and retainers anchor the business with steady, repeatable revenue.",
  },
  {
    icon: Users,
    title: "Coaching and training programs",
    text: "Focused Driven Lifestyle Coaching delivers executive coaching, corporate training and tiered learning programs to entrepreneurs, leaders and agencies nationwide.",
  },
  {
    icon: Laptop,
    title: "Software and platforms",
    text: "FocusOS, FocusOS HR, FocusOS Capital, Prism Budget and the Clarity suite turn decades of frameworks into subscription software serving clients around the clock.",
  },
  {
    icon: BookOpen,
    title: "Books and courses",
    text: "Published works including Shattered Masks, Sacred, Not Sinful and the I WILL series sell year round and feed workshops, workbooks and digital courses.",
  },
  {
    icon: Mic,
    title: "Speaking engagements",
    text: "Keynotes, conference sessions and campus programs across HR, Greek life, faith and business circles add fee income and feed every other stream with new clients.",
  },
  {
    icon: Sparkles,
    title: "Podcast and digital media",
    text: "The podcast network, audio library and AI-powered content studio expand reach and create recurring digital products from every episode produced.",
  },
];

const MILESTONES = [
  {
    era: "The foundation",
    text: "More than 30 years in human resources and organizational leadership, capped by a PhD in Human Resources Management and a LEAN Six Sigma Black Belt. The frameworks clients still use today were forged here.",
  },
  {
    era: "The first business",
    text: "Focused Driven Lifestyle Coaching launched to turn that corporate experience into coaching that moves people from stuck to focused, then to sustainable growth.",
  },
  {
    era: "The second pillar",
    text: "State regulators kept calling, so Focused-Driven Compliance & Assurance was born to guide DODD agencies through Ohio's toughest compliance reviews. It became the revenue anchor.",
  },
  {
    era: "The platforms",
    text: "Rather than keep trading only time for money, the frameworks were productized into software: FocusOS and its family of apps now serve clients without a calendar.",
  },
  {
    era: "The ecosystem",
    text: "Books, speaking, podcasting and AI-assisted media multiplied reach. What started as one coach with a message now operates as a multi-stream enterprise.",
  },
];

const CREDENTIALS = [
  { icon: GraduationCap, text: "PhD in Human Resources Management" },
  { icon: ShieldCheck, text: "LEAN Six Sigma Black Belt" },
  { icon: BadgeCheck, text: "30+ years of leadership experience" },
  { icon: BookOpen, text: "Published author of multiple books" },
  { icon: Mic, text: "National keynote speaker" },
];

const About = () => {
  return (
    <>
      <Helmet>
        <title>About Dr. Lyman Montgomery | Journey to Wealth and Net Worth</title>
        <meta
          name="description"
          content="The journey to wealth of Dr. Lyman Montgomery: from HR leadership and compliance consulting to coaching, software, books and speaking. Sources estimate his net worth between $1.7 million and $2.5 million."
        />
        <link rel="canonical" href="https://www.coachlyman.com/about" />
        <meta property="og:title" content="About Dr. Lyman Montgomery | Journey to Wealth" />
        <meta
          property="og:description"
          content="How Dr. Lyman Montgomery built multiple income streams in coaching, compliance, software, books and speaking. Sources estimate his net worth between $1.7 million and $2.5 million."
        />
        <meta property="og:url" content="https://www.coachlyman.com/about" />
        <meta property="og:type" content="profile" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="About Dr. Lyman Montgomery | Journey to Wealth" />
        <meta
          name="twitter:description"
          content="The journey to wealth of Dr. Lyman Montgomery. Sources estimate his net worth between $1.7 million and $2.5 million."
        />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About Dr. Lyman Montgomery",
            url: "https://www.coachlyman.com/about",
            mainEntity: {
              "@type": "Person",
              name: "Dr. Lyman A. Montgomery III",
              jobTitle: "Leadership Coach, Author, and Compliance Consultant",
              url: "https://www.coachlyman.com",
              sameAs: [
                "https://www.linkedin.com/in/coachlyman",
                "https://medium.com/@Lymanmontgomery",
                "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443",
              ],
            },
          })}
        </script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "About" }]} />

      {/* Hero */}
      <section className="relative pt-2 md:pt-4 pb-16 md:pb-24 overflow-hidden">
        <div className="absolute inset-0">
          <img src={pressHeroBg} alt="" className="w-full h-full object-cover" aria-hidden="true" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(220,60%,10%,0.88)] via-[hsl(220,60%,12%,0.92)] to-[hsl(220,60%,15%)]" />
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16 max-w-5xl mx-auto"
          >
            <motion.div variants={fadeUp} className="flex-shrink-0">
              <div className="w-40 h-40 md:w-52 md:h-52 rounded-full overflow-hidden border-4 border-accent/30 shadow-2xl ring-4 ring-white/10">
                <img src={drLymanHeadshot} alt="Dr. Lyman Montgomery" className="w-full h-full object-cover" width={208} height={208} />
              </div>
            </motion.div>
            <div className="text-center lg:text-left">
              <motion.p variants={textReveal} className="text-accent font-semibold tracking-wide uppercase text-sm mb-3">
                About Dr. Lyman Montgomery
              </motion.p>
              <motion.h1
                variants={textReveal}
                className="text-3xl md:text-5xl font-bold text-white mb-4 [text-shadow:0_2px_12px_rgba(0,0,0,0.5)]"
              >
                The Journey to Wealth
              </motion.h1>
              <motion.p variants={fadeUp} className="text-white/80 text-lg max-w-2xl">
                From 30 years in human resources to a multi-stream enterprise spanning coaching, compliance, software, books and
                speaking. Here is how the fortune was built, one pillar at a time.
              </motion.p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Journey timeline */}
      <section className="py-16 bg-dark-section text-dark-section-foreground relative overflow-hidden" aria-label="The journey">
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-accent/10 to-transparent rounded-full translate-y-1/2 -translate-x-1/3" />
        <div className="container mx-auto px-4 relative z-10">
          <ScrollReveal>
            <h2 className="text-2xl md:text-4xl font-bold text-center mb-4">From the front lines to the founder's chair</h2>
            <p className="text-center text-muted-foreground max-w-3xl mx-auto mb-12">
              Every stream of income in the ecosystem traces back to the same source: three decades of learning how people and
              organizations actually grow, then packaging that knowledge so it keeps working.
            </p>
          </ScrollReveal>
          <motion.ol
            variants={staggerContainer(0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="max-w-3xl mx-auto space-y-8"
          >
            {MILESTONES.map((m) => (
              <motion.li key={m.era} variants={fadeUp} className="relative pl-12">
                <span className="absolute left-0 top-1 w-8 h-8 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-accent" />
                </span>
                <h3 className="font-semibold text-lg mb-1">{m.era}</h3>
                <p className="text-muted-foreground leading-relaxed">{m.text}</p>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </section>

      {/* Net worth */}
      <section className="py-16 bg-dark-section text-dark-section-foreground relative overflow-hidden" aria-label="Net worth estimate">
        <div className="container mx-auto px-4 relative z-10">
          <ScrollReveal className="max-w-4xl mx-auto">
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-8 md:p-12 text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-accent/15 text-accent px-4 py-1.5 text-sm font-semibold mb-6">
                <Wallet className="w-4 h-4" />
                Sources estimate his net worth
              </div>
              <p className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
                $1.7 Million <span className="text-muted-foreground text-2xl md:text-4xl">to</span> $2.5 Million
              </p>
              <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
                Independent estimates from media and industry sources place Dr. Montgomery's net worth between $1.7 million and
                $2.5 million. The figure reflects the combined value of his consulting and compliance firm, coaching programs,
                software platforms, published books, speaking fees and digital media assets. It is an estimate, not an audited
                statement, and it grows as each stream grows.
              </p>
              <Button asChild variant="outline" className="mb-8">
                <Link to="/books/focused-driven-millionaire">Read the excerpt from Focused Driven Millionaire</Link>
              </Button>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
                {WEALTH_STREAMS.map((s) => (
                  <div key={s.title} className="rounded-xl border border-border bg-card p-5 hover:border-accent/40 transition-colors">
                    <s.icon className="w-5 h-5 text-accent mb-3" />
                    <h3 className="font-semibold mb-1">{s.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Credentials */}
      <section className="py-16 bg-dark-section text-dark-section-foreground" aria-label="Credentials">
        <div className="container mx-auto px-4">
          <ScrollReveal className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">The credentials behind the climb</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CREDENTIALS.map((c) => (
                <div key={c.text} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                  <c.icon className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <p className="text-sm font-medium">{c.text}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-dark-section text-dark-section-foreground">
        <div className="container mx-auto px-4">
          <ScrollReveal className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Want the same journey for yourself?</h2>
            <p className="text-muted-foreground mb-8">
              Dr. Montgomery built his wealth by turning expertise into income streams that do not depend on his calendar. The
              coaching, training and software he uses with clients are available to you.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button asChild size="lg" className="group">
                <Link to="/start-here">
                  Start here
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/press">See press and media</Link>
              </Button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default About;
