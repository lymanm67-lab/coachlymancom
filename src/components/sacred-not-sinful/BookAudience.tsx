import { motion } from "framer-motion";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";

const audiences = [
  "BGLO Members seeking biblical clarity",
  "Pastors and church leaders",
  "Parents with questions about Greek life",
  "College students exploring membership",
  "Anyone curious about faith and culture",
  "Small groups and Bible study leaders",
];

const BookAudience = () => (
  <section className="py-24 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-foreground/95 to-foreground" />
    <div className="absolute top-0 left-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
            Who It's For
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-background">
            Who This Book Is For
          </h2>
        </div>
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 grid md:grid-cols-2 gap-5">
            {audiences.map((audience, index) => (
              <motion.div
                key={index}
                className="bg-background/5 border-2 border-background/10 rounded-2xl p-6 hover:border-primary/40 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -3 }}
              >
                <p className="text-background/80 font-semibold text-lg">{audience}</p>
              </motion.div>
            ))}
          </div>
          <div className="hidden lg:block">
            <div className="rounded-2xl overflow-hidden border-2 border-primary/20 shadow-[var(--shadow-dramatic)]">
              <img
                src={drLymanHeadshot}
                alt="Dr. Lyman A. Montgomery, author"
                className="w-full h-auto object-cover"
                loading="lazy"
              />
            </div>
            <p className="text-center text-sm text-background/40 mt-4 font-semibold">
              Dr. Lyman A. Montgomery, III
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default BookAudience;
