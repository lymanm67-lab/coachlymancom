import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";

import sacredBookCover from "@/assets/sacred-not-sinful-book-cover.jpg";
import shatteredMasks2e from "@/assets/book-shattered-masks-2e.jpg";
import harmonyHustle from "@/assets/book-harmony-hustle.jpg";
import focusDriven from "@/assets/book-focused-driven.jpg";

const books = [
  { title: "Sacred, Not Sinful", cover: sacredBookCover, url: "https://www.amazon.com/dp/B0DRX93G6Y" },
  { title: "SHATTERED MASKS (2nd Ed.)", cover: shatteredMasks2e, url: "https://a.co/d/07KTAs26" },
  { title: "Harmony in the Hustle", cover: harmonyHustle, url: "https://a.co/d/0eCSieIz" },
  { title: "Focused-Driven Lifestyle", cover: focusDriven, url: "https://a.co/d/0785z4r5" },
];

const HomepageBooks = () => (
  <section className="py-20 bg-background relative overflow-hidden" aria-label="Published books by Dr. Lyman Montgomery">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-6xl mx-auto"
      >
        <div className="grid lg:grid-cols-2 gap-8 items-end mb-14">
          <div>
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
            <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold leading-tight">
              <BookOpen className="inline w-8 h-8 text-accent mr-2 -mt-1" />
              Published Works
            </motion.h2>
          </div>
          <motion.p variants={fadeUp} className="text-lg text-muted-foreground font-body leading-relaxed lg:pb-1">
            7 published books on faith, leadership, compliance, and personal transformation.
          </motion.p>
        </div>

        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10"
        >
          {books.map((book) => (
            <motion.a
              key={book.title}
              variants={fadeUp}
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group text-center"
            >
              <div className="rounded-xl overflow-hidden shadow-lg border border-border/50 group-hover:shadow-2xl group-hover:scale-105 transition-all duration-300 mb-3">
                <img
                  src={book.cover}
                  alt={`${book.title} book cover`}
                  className="w-full h-auto"
                  loading="lazy"
                  width={200}
                  height={300}
                />
              </div>
              <p className="text-sm font-semibold font-body text-foreground group-hover:text-accent transition-colors line-clamp-2">
                {book.title}
              </p>
            </motion.a>
          ))}
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center">
          <Link to="/books">
            <Button variant="outline" size="lg" className="group font-semibold">
              View All 7 Books
              <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default HomepageBooks;
