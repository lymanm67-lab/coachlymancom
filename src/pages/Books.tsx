import { Helmet } from "react-helmet-async";
import { BookOpen, ExternalLink, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import sacredBookCover from "@/assets/sacred-not-sinful-book.jpg";
import heroBackground from "@/assets/hero-background.jpg";

const books = [
  { title: "Sacred, Not Sinful: A Biblical Response to the Black Greek Letter Organizations Debate", year: "2025", description: "The groundbreaking book that challenges the false choice between Greek-letter membership and Christian faith, offering a biblical framework for integration.", url: "https://www.amazon.com/dp/B0DRX93G6Y", category: "Faith & Culture", featured: true },
  { title: "SHATTERED MASKS: From Tragedies to Strategies, 7 Keys to Unlock a Focused Driven Lifestyle", year: "2025", description: "A powerful second edition exploring how personal tragedies can be transformed into actionable strategies for living a focused, purpose-driven life.", url: "https://a.co/d/07KTAs26", category: "Personal Development" },
  { title: "Harmony in the Hustle: Reimagining Employee Relations for a Modern Workforce", year: "2024", description: "A forward-thinking exploration of employee relations, advocating for strategies that foster harmony, inclusivity, and productivity in the modern workplace.", url: "https://a.co/d/0eCSieIz", category: "Business & HR" },
  { title: "Focused-Driven Lifestyle Strategies: 7 Strategies to Get Focused, Refocus, and Stay Focused in a Distracted World", year: "2017", description: "Practical strategies for achieving laser focus in an increasingly distracted world.", url: "https://a.co/d/0785z4r5", category: "Personal Development" },
  { title: "72 Questions… To Ask: When Starting, Growing or Sustaining Your Business", year: "2017", description: "Your essential guide with the right questions to ask when starting, growing, or sustaining your business.", url: "https://a.co/d/06VQPNo7", category: "Entrepreneurship", coAuthor: "Dawn D. Fobbs" },
  { title: "7 Minutes 2 Success: Creating Your Legacy Through Entrepreneurship", year: "2016", description: "All about starting, running, and sustaining your business — creating a lasting legacy through entrepreneurship.", url: "https://a.co/d/07MPuV0V", category: "Entrepreneurship", coAuthor: "Dawn D. Fobbs" },
  { title: "Shattered Masks: 7 Masks We Wear", year: "2011", description: "The original exploration of the masks people wear and the transformative power of authenticity, vulnerability, and self-awareness.", url: "https://a.co/d/0bgxbmQ6", category: "Personal Development" },
];

const Books = () => {
  return (
    <>
      <Helmet>
        <title>Books by Dr. Lyman Montgomery | Coach Lyman</title>
        <meta name="description" content="Explore the published works of Dr. Lyman Montgomery III — books on faith, leadership, entrepreneurship, personal development, and workplace culture." />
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
          "url": "https://www.coachlyman.com/books",
          "author": { "@type": "Person", "name": "Dr. Lyman A. Montgomery III", "url": "https://www.coachlyman.com" },
          "mainEntity": books.map(book => ({ "@type": "Book", "name": book.title, "author": { "@type": "Person", "name": "Dr. Lyman A. Montgomery III" }, "datePublished": book.year, "url": book.url }))
        })}</script>
      </Helmet>

      <Header />

      <main className="min-h-screen bg-background">
        {/* Hero */}
        <section className="relative py-28 md:py-36 overflow-hidden">
          <div className="absolute inset-0">
            <img src={heroBackground} alt="" className="w-full h-full object-cover" fetchPriority="high" />
            <div className="absolute inset-0 bg-foreground/90" />
          </div>
          <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-full h-24 bg-background clip-diagonal-top" />

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              className="max-w-3xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
                Published Works
              </span>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-7xl font-bold mb-6 text-background leading-tight">
                Books That <span className="text-gradient">Transform</span>
              </h1>
              <p className="text-lg md:text-xl text-background/60 leading-relaxed max-w-2xl">
                Faith, leadership, entrepreneurship, and personal transformation by Dr. Lyman Montgomery III.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Featured Book */}
        <section className="py-20">
          <div className="container mx-auto px-4 max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="grid md:grid-cols-3 gap-10 items-center"
            >
              <div className="flex justify-center">
                <motion.div
                  className="w-48 md:w-56 rounded-2xl overflow-hidden shadow-[var(--shadow-dramatic)] border-2 border-primary/20 border-gradient"
                  whileHover={{ scale: 1.05, rotate: -2 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <img src={sacredBookCover} alt="Sacred, Not Sinful book cover" className="w-full h-auto" loading="lazy" />
                </motion.div>
              </div>
              <div className="md:col-span-2 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="inline-block bg-secondary/20 text-secondary text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                    Featured • 2025
                  </span>
                </div>
                <h2 className="font-heading text-2xl md:text-4xl font-bold">Sacred, Not Sinful</h2>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  The groundbreaking book that challenges the false choice between Greek-letter membership and Christian faith, offering a biblical framework for integration.
                </p>
                <a
                  href="https://www.amazon.com/dp/B0DRX93G6Y"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-primary-foreground px-8 py-4 rounded-xl font-bold text-lg hover:shadow-[var(--shadow-glow)] transition-all"
                >
                  Get This Book
                  <ExternalLink className="w-5 h-5" />
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Books Grid */}
        <section className="py-20 bg-dark-section relative overflow-hidden noise-overlay">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="container mx-auto px-4 max-w-6xl relative z-10">
            <div className="text-center mb-16">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
                Full Library
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-dark-section-foreground">All Published Works</h2>
            </div>
            <div className="grid gap-6">
              {books.filter(b => !(b as any).featured).map((book, index) => (
                <motion.a
                  key={book.title}
                  href={book.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <div className="bg-dark-section-foreground/5 border-2 border-dark-section-foreground/10 rounded-2xl p-6 md:p-8 hover:border-primary/40 transition-all duration-300 hover:shadow-[var(--shadow-glow)]">
                    <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          <span className="inline-block bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full">{book.category}</span>
                          <span className="text-sm text-dark-section-foreground/40 font-medium">{book.year}</span>
                        </div>
                        <h2 className="font-heading text-xl md:text-2xl font-bold text-dark-section-foreground group-hover:text-primary transition-colors mb-2">{book.title}</h2>
                        <p className="text-dark-section-foreground/50 leading-relaxed">{book.description}</p>
                        {(book as any).coAuthor && (
                          <p className="text-sm text-dark-section-foreground/30 italic mt-2">Co-authored with {(book as any).coAuthor}</p>
                        )}
                      </div>
                      <div className="flex-shrink-0">
                        <span className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-primary-foreground px-6 py-3 rounded-xl font-bold text-sm group-hover:shadow-[var(--shadow-glow)] transition-all">
                          Buy on Amazon <ExternalLink className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </section>

        {/* Author CTA */}
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-energy/5" />
          <div className="container mx-auto px-4 text-center max-w-2xl relative z-10">
            <BookOpen className="w-12 h-12 mx-auto mb-6 text-primary" />
            <h2 className="font-heading text-2xl md:text-4xl font-bold mb-4">View All Books on Amazon</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Visit Dr. Montgomery's complete Amazon author page for all editions and formats.
            </p>
            <a
              href="https://www.amazon.com/Lyman-A-Montgomery-III/e/B072YW5443"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-primary-foreground px-8 py-4 rounded-xl font-bold text-lg hover:shadow-[var(--shadow-glow)] transition-all"
            >
              Amazon Author Page
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Books;
