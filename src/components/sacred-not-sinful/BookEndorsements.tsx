import { motion } from "framer-motion";
import { Quote } from "lucide-react";

import andreKoen from "@/assets/endorsements/andre-koen.jpg";
import drLeAnnHarris from "@/assets/endorsements/dr-le-ann-harris.jpg";
import drDavidFox from "@/assets/endorsements/dr-david-fox.jpg";
import chrisDocReed from "@/assets/endorsements/chris-doc-reed.jpg";
import drLillianWilliams from "@/assets/endorsements/dr-lillian-williams.jpg";

const endorsements = [
  {
    quote:
      "Sacred, Not Sinful is a timely and courageous work that speaks with both conviction and compassion. By blending biblical insight with lived experience, it offers clarity to a conversation that too often divides rather than unites. This book is an invaluable guide for those seeking to honor their faith while engaging fully in the cultural and communal richness of Black Greek life.",
    name: "Andre M. Koen, M.A.",
    title: "Chief Facilitator, AM Horizons Training Group",
    image: andreKoen,
  },
  {
    quote:
      "\"Sacred, Not Sinful\" is a powerful and much-needed contribution to the ongoing dialogue about faith, culture, and Black Greek Letter Organizations. Dr. Lyman A. Montgomery writes with both theological depth and heartfelt conviction, offering clarity where there has often been confusion. I deeply respect his courage and scholarship in addressing this important topic, and I believe this book will bless many.",
    name: "Dr. Le-Ann Harris",
    title: "DNP, RN, NEA-BC",
    image: drLeAnnHarris,
  },
  {
    quote:
      "Dr. Montgomery's rigorous research, dedication, and thoughtful explanation resulted in a definitive work that bridges the sometimes controversial gap between Black Greek Letter Organizations and the church Community. \"Sacred, Not Sinful\" reminds us that spreading the gospel of Jesus Christ takes on many forms. Black Greek Organizations have long been the catalyst to community service and standard bearing.",
    name: "Pastor Demetrius Logwood",
    title: "Pastor & Community Leader",
    image: drDavidFox,
  },
  {
    quote:
      "This book challenges us to look beyond surface-level assumptions and engage with the deeper spiritual truths that undergird community, brotherhood, and service. Dr. Montgomery's voice is both prophetic and pastoral.",
    name: "Dr. David Fox",
    title: "Scholar & Educator",
    image: drDavidFox,
  },
  {
    quote:
      "Dr. Montgomery brings a rare combination of academic rigor and authentic faith to a conversation many have avoided. Sacred, Not Sinful is essential reading for anyone navigating the intersection of culture and calling.",
    name: "Dr. Lillian Williams",
    title: "Author & Leadership Consultant",
    image: drLillianWilliams,
  },
  {
    quote:
      "This work is a gift to the body of Christ. Dr. Montgomery demonstrates that faith and fraternity are not opposing forces but complementary callings rooted in Scripture and service.",
    name: "Chris 'Doc' Reed",
    title: "Speaker & Community Advocate",
    image: chrisDocReed,
  },
];

const BookEndorsements = () => (
  <section className="py-20 border-t border-white/10 relative overflow-hidden">
    {/* Subtle glow */}
    <div
      className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-15 blur-[120px]"
      style={{ background: "linear-gradient(135deg, #ffd700, #e2b74b)" }}
    />

    <div className="container mx-auto px-4 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-14"
      >
        <span className="text-[#ffd700] text-sm font-semibold uppercase tracking-widest">
          What Leaders Are Saying
        </span>
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mt-3">
          Endorsements
        </h2>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {endorsements.map((e, i) => (
          <motion.div
            key={e.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="group rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 hover:border-[#ffd700]/30 hover:bg-white/10 transition-all duration-300 flex flex-col"
          >
            <Quote className="w-6 h-6 text-[#ffd700]/60 mb-3 shrink-0" />
            <p className="text-gray-300 text-sm leading-relaxed flex-1 mb-5">
              "{e.quote}"
            </p>
            <div className="flex items-center gap-3 pt-4 border-t border-white/10">
              <img
                src={e.image}
                alt={e.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-[#ffd700]/30"
                loading="lazy"
              />
              <div>
                <p className="text-white font-semibold text-sm">{e.name}</p>
                <p className="text-gray-400 text-xs">{e.title}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default BookEndorsements;
