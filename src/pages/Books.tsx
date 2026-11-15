import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { BookOpen, ExternalLink, GraduationCap, Play, Volume2 } from "lucide-react";
import FreeGuideDialog from "@/components/books/FreeGuideDialog";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import sacredBookCover from "@/assets/sacred-not-sinful-book-cover.jpg";
import heroBackground from "@/assets/hero-background.jpg";
import shatteredMasks2e from "@/assets/book-shattered-masks-2e.jpg";
import harmonyHustle from "@/assets/book-harmony-hustle.jpg";
import focusDriven from "@/assets/book-focused-driven.jpg";
import questions72 from "@/assets/book-72-questions.jpg";
import journal7min from "@/assets/book-7min-journal.jpg";
import success7min from "@/assets/book-7min-success.jpg";
import shatteredMasks1e from "@/assets/book-shattered-masks-1e.jpg";
import fromICantToIWillCover from "@/assets/from-i-cant-to-i-will-cover.png.asset.json";
import iWillTrailer from "@/assets/i-will-trailer-60s-v3.mp4.asset.json";
import iWillTrailerPoster from "@/assets/i-will-trailer-60s-poster.jpg.asset.json";

const books = [
  {
    title: "From I Can't to I Will: Transform Your Mindset, Elevate Your Life",
    year: "2026",
    description: "A practical guide for breaking free from fear, doubt, delay, and old patterns that keep people stuck. Through Dr. Lyman A. Montgomery's I WILL framework, readers learn how to shift their mindset, take focused action, and move forward with clarity, confidence, and purpose. This book is for coaches, consultants, entrepreneurs, leaders, and anyone ready to stop saying 'I can't' and start living with the power of 'I will.' Due out December 8, 2026.",
    url: "#",
    category: "Personal Development",
    comingSoon: true,
    featured: true,
    cover: fromICantToIWillCover.url,
  },
  {
    title: "Sacred, Not Sinful: A Biblical Response to the Black Greek Letter Organizations Debate",
    year: "2025",
    description: "The groundbreaking book that challenges the false choice between Greek-letter membership and Christian faith, offering a biblical framework for integration.",
    url: "https://www.amazon.com/dp/B0DRX93G6Y",
    category: "Faith & Culture",
    cover: sacredBookCover,
  },
  {
    title: "SHATTERED MASKS: From Tragedies to Strategies, 7 Keys to Unlock a Focused Driven Lifestyle",
    year: "2025",
    description: "A powerful second edition exploring how personal tragedies can be transformed into actionable strategies for living a focused, purpose-driven life.",
    url: "https://a.co/d/07KTAs26",
    category: "Personal Development",
    cover: shatteredMasks2e,
  },
  {
    title: "Harmony in the Hustle: Reimagining Employee Relations for a Modern Workforce",
    year: "2024",
    description: "A forward-thinking exploration of employee relations, advocating for strategies that foster harmony, inclusivity, and productivity in the modern workplace.",
    url: "https://a.co/d/0eCSieIz",
    category: "Business & HR",
    cover: harmonyHustle,
  },
  {
    title: "Focused-Driven Lifestyle Strategies: 7 Strategies to Get Focused, Refocus, and Stay Focused in a Distracted World",
    year: "2017",
    description: "Practical strategies for achieving laser focus in an increasingly distracted world, with actionable tools for personal and professional growth.",
    url: "https://a.co/d/0785z4r5",
    category: "Personal Development",
    cover: focusDriven,
  },
  {
    title: "72 Questions… To Ask: When Starting, Growing or Sustaining Your Business",
    year: "2017",
    description: "Your essential guide with the right questions to ask when starting, growing, or sustaining your business. Part of the 7 Minutes 2 Success series.",
    url: "https://a.co/d/06VQPNo7",
    category: "Entrepreneurship",
    coAuthor: "Dawn D. Fobbs",
    cover: questions72,
  },
  {
    title: "The 7 Minute Day Lifestyle Journal: Creating A Legacy Through Entrepreneurship",
    year: "2016",
    description: "A hands-on lifestyle journal designed to help entrepreneurs build daily habits and create a lasting legacy through focused, intentional action.",
    url: "https://a.co/d/00EgD2po",
    category: "Entrepreneurship",
    coAuthor: "Dawn D. Fobbs",
    cover: journal7min,
  },
  {
    title: "7 Minutes 2 Success: Creating Your Legacy Through Entrepreneurship",
    year: "2016",
    description: "All about starting, running, and sustaining your business — creating a lasting legacy through entrepreneurship.",
    url: "https://a.co/d/07MPuV0V",
    category: "Entrepreneurship",
    coAuthor: "Dawn D. Fobbs",
    cover: success7min,
  },
  {
    title: "Shattered Masks: 7 Masks We Wear",
    year: "2011",
    description: "The original exploration of the masks people wear and the transformative power of authenticity, vulnerability, and self-awareness.",
    url: "https://a.co/d/0bgxbmQ6",
    category: "Personal Development",
    cover: shatteredMasks1e,
  },
];

const Books = () => {
  const [trailerPlaying, setTrailerPlaying] = useState(false);
  const [trailerMuted, setTrailerMuted] = useState(true);
  const featuredBook = books.find(b => b.featured);

  return (
    <>
      <Helmet>
        <title>Books by Dr. Lyman Montgomery | Coach Lyman</title>
        <meta
          name="description"
          content="Explore the published works of Dr. Lyman Montgomery III — books on faith, leadership, entrepreneurship, personal development, and workplace culture."
        />
        <link rel="canonical" href="https://www.coachlyman.com/books" />
        <meta property="og:title" content="Books by Dr. Lyman Montgomery | Coach Lyman" />
        <meta property="og:description" content="Published works spanning faith, leadership, entrepreneurship, and personal transformation by Dr. Lyman Montgomery III." />
        <meta property="og:url" content="https://www.coachlyman.com/books" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Books by Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Explore books on faith, leadership, and entrepreneurship by Dr. Lyman Montgomery III." />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "name": "Books by Dr. Lyman Montgomery III",
          "description": "Published works spanning faith, leadership, entrepreneurship, and personal transformation.",
          "url": "https://www.coachlyman.com/books",
          "author": {
            "@type": "Person",
            "name": "Dr. Lyman A. Montgomery III",
            "url": "https://www.coachlyman.com",
            "sameAs": [
              "https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443",
              "https://medium.com/@Lymanmontgomery",
              "https://www.linkedin.com/in/coachlyman"
            ]
          },
          "mainEntity": books.map(book => ({
            "@type": "Book",
            "name": book.title,
            "author": { "@type": "Person", "name": "Dr. Lyman A. Montgomery III" },
            "datePublished": book.year,
            "description": book.description,
            "url": book.url
          }))
        })}</script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Books" }]} />

      <main id="main-content" role="main" className="min-h-screen bg-background">
        {/* Hero with background image */}
        <section className="relative py-24 md:py-32 overflow-hidden">
          <div className="absolute inset-0">
             <img
               src={heroBackground}
               alt=""
               className="w-full h-full object-cover"
               aria-hidden="true"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-[hsl(225,30%,10%)]/95 via-[hsl(225,30%,10%)]/70 to-[hsl(225,30%,10%)]/50" />
          </div>
          <div className="container mx-auto px-4 text-center max-w-3xl relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <BookOpen className="w-12 h-12 mx-auto mb-6 text-accent" />
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-dark-section-foreground">
                Published Works
              </h1>
              <p className="text-lg md:text-xl text-dark-section-foreground/70 leading-relaxed font-body">
                Books by Dr. Lyman Montgomery III spanning faith, leadership,
                entrepreneurship, and personal transformation.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Book trailer */}
        <section className="py-16 md:py-20 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent font-body mb-3">
                From I Can't to I Will
              </p>
              <h2 className="font-heading text-2xl md:text-3xl font-bold mb-6">
                Watch the sixty second trailer
              </h2>
              <div className="relative overflow-hidden rounded-2xl border border-accent/40 shadow-2xl ring-1 ring-accent/20">
                <video
                  id="i-will-trailer-video-books"
                  src={iWillTrailer.url}
                  poster={iWillTrailerPoster.url}
                  controls
                  autoPlay
                  muted={trailerMuted}
                  playsInline
                  preload="auto"
                  onPlay={() => setTrailerPlaying(true)}
                  onPause={() => setTrailerPlaying(false)}
                  className="w-full aspect-video bg-black"
                >
                  Your browser does not support the video tag.
                </video>

                {!trailerPlaying && (
                  <button
                    type="button"
                    aria-label="Play the 60 second book trailer"
                    onClick={() => {
                      const el = document.getElementById("i-will-trailer-video-books") as HTMLVideoElement | null;
                      el?.play();
                    }}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/40 backdrop-blur-[1px] transition hover:bg-background/25 group"
                  >
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-2xl transition-transform group-hover:scale-110">
                      <Play className="h-9 w-9 translate-x-0.5 fill-current" />
                    </span>
                    <span className="rounded-full bg-background/80 px-4 py-1.5 text-sm font-semibold text-foreground">
                      Play the 60 second trailer
                    </span>
                  </button>
                )}

                {trailerPlaying && trailerMuted && (
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById("i-will-trailer-video-books") as HTMLVideoElement | null;
                      if (el) el.muted = false;
                      setTrailerMuted(false);
                    }}
                    className="absolute top-4 right-4 flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-lg hover:opacity-90"
                  >
                    <Volume2 className="h-4 w-4" /> Tap for sound
                  </button>
                )}
              </div>
              <p className="mt-4 text-center text-sm opacity-70 font-body">
                Sixty seconds on why this book exists. Due out December 8, 2026.
              </p>
              <div className="mt-6 text-center">
                <a
                  href="/preorder-i-will"
                  className="inline-flex items-center gap-2 btn-premium px-6 py-3 rounded-lg font-semibold font-body"
                >
                  Reserve your copy
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Featured Book */}
        {featuredBook && (
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4 max-w-6xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="grid md:grid-cols-3 gap-8 items-center"
              >
                <div className="flex justify-center">
                  <div className="w-48 md:w-56 rounded-xl overflow-hidden shadow-2xl border-2 border-accent/20 hover:scale-105 transition-transform duration-300">
                    <img
                      src={featuredBook.cover}
                      alt={`${featuredBook.title} book cover`}
                      className="w-full h-auto"
                      loading="lazy"
                      width={224}
                      height={336}
                    />
                  </div>
                </div>
                <div className="md:col-span-2 space-y-4">
                  <span className="inline-block bg-accent/10 text-accent text-xs font-semibold px-3 py-1 rounded-full font-body">
                    {featuredBook.comingSoon
                      ? "New • Due out December 8, 2026"
                      : `Featured • ${featuredBook.year}`}
                  </span>
                  <h2 className="font-heading text-2xl md:text-3xl font-bold">
                    {featuredBook.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed text-lg font-body">
                    {featuredBook.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {featuredBook.comingSoon ? (
                      <>
                        <a
                          href="/preorder-i-will"
                          className="inline-flex items-center gap-2 btn-premium px-6 py-3 rounded-lg font-semibold font-body"
                        >
                          Reserve your copy
                        </a>
                        <FreeGuideDialog />
                      </>
                    ) : (
                      <a
                        href={featuredBook.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 btn-premium px-6 py-3 rounded-lg font-semibold font-body"
                      >
                        Get This Book
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Books Grid */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid gap-8 md:gap-10">
              {books.filter(b => !b.featured).map((book, index) => {
                const cardContent = (
                  <div className="bg-card border border-border rounded-xl p-6 md:p-8 card-elevated">
                    <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
                      {/* Book Cover */}
                      <div className="flex-shrink-0 flex justify-center">
                        <div className="w-28 md:w-32 rounded-lg overflow-hidden shadow-lg border border-border/50 group-hover:scale-105 transition-transform duration-300">
                          <img
                            src={book.cover}
                            alt={`${book.title} book cover`}
                            className="w-full h-auto"
                            loading="lazy"
                            width={128}
                            height={192}
                          />
                        </div>
                      </div>
                      {/* Book Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          <span className="inline-block bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full font-body">
                            {book.category}
                          </span>
                          <span className="text-sm text-muted-foreground font-medium font-body">
                            {book.year}
                          </span>
                          {book.comingSoon && (
                            <span className="inline-block bg-accent/10 text-accent text-xs font-semibold px-3 py-1 rounded-full font-body">
                              Coming Soon
                            </span>
                          )}
                        </div>
                        <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-3">
                          {book.title}
                        </h2>
                        <p className="text-muted-foreground leading-relaxed mb-2 font-body">
                          {book.description}
                        </p>
                        {book.coAuthor && (
                          <p className="text-sm text-muted-foreground italic font-body">
                            Co-authored with {book.coAuthor}
                          </p>
                        )}
                      </div>
                      {/* CTA */}
                      <div className="flex-shrink-0 self-center flex flex-col gap-2">
                        {book.comingSoon ? (
                          <>
                            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm font-body bg-muted text-muted-foreground cursor-default justify-center">
                              Coming Soon
                            </span>
                            <FreeGuideDialog />
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm font-body btn-premium">
                            Buy on Amazon
                            <ExternalLink className="w-4 h-4" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );

                return book.comingSoon ? (
                  <motion.div
                    key={book.title}
                    className="group block"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                  >
                    {cardContent}
                  </motion.div>
                ) : (
                  <motion.a
                    key={book.title}
                    href={book.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                  >
                    {cardContent}
                  </motion.a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Dissertation */}
        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-card border border-border rounded-2xl p-8 md:p-10 card-elevated"
            >
              <div className="flex items-center gap-3 mb-4">
                <GraduationCap className="w-6 h-6 text-accent" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent font-body">Doctoral Dissertation</span>
              </div>
              <h2 className="font-heading text-xl md:text-2xl font-bold text-foreground mb-3">
                An Examination of the Relationship Between HRM Bundles and Employee Engagement Among Hospitality Workers
              </h2>
              <p className="text-muted-foreground font-body leading-relaxed mb-6">
                Original doctoral research (2020) from Northcentral University exploring the relationship between strategic human resource management bundles and employee engagement in the hospitality industry. ProQuest Dissertations &amp; Theses publication number 28150279.
              </p>
              <a
                href="https://www.proquest.com/openview/ef33d97c11480d142c82fb7a88b24429/1?cbl=18750&amp;diss=y&amp;pq-origsite=gscholar"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 btn-premium px-6 py-3 rounded-lg font-semibold font-body"
              >
                View on ProQuest
                <ExternalLink className="w-4 h-4" />
              </a>
            </motion.div>
          </div>
        </section>

        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 text-center max-w-2xl">
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-4">
              View All Books on Amazon
            </h2>
            <p className="text-muted-foreground mb-6 font-body">
              Visit Dr. Montgomery's complete Amazon author page for all editions and formats.
            </p>
            <a
              href="https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 btn-premium px-8 py-3 rounded-lg font-semibold font-body"
            >
              Amazon Author Page
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Books;
