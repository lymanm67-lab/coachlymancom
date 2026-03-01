import { ExternalLink, Newspaper } from "lucide-react";

const RESOLUTE_URL = "https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful";

const BookPressMention = () => (
  <section className="py-16 border-t border-white/10">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div className="flex items-center justify-center gap-2 text-[#ffd700]">
          <Newspaper className="w-5 h-5" />
          <span className="text-sm font-semibold uppercase tracking-widest">As Featured In</span>
        </div>

        <a
          href={RESOLUTE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group block max-w-2xl mx-auto rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 hover:border-[#ffd700]/40 hover:bg-white/10 transition-all duration-300"
        >
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 group-hover:text-[#ffd700] transition-colors">
            Resolute Magazine
          </h3>
          <p className="text-gray-300 text-lg leading-relaxed mb-4">
            "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery."
          </p>
          <p className="text-gray-400 text-sm mb-6">
            An in-depth interview exploring Dr. Montgomery's research, personal journey through Greek life, 
            and the biblical framework behind <em>Sacred, Not Sinful</em>.
          </p>
          <span className="inline-flex items-center gap-2 text-[#ffd700] font-semibold group-hover:underline">
            Read the Full Interview <ExternalLink className="w-4 h-4" />
          </span>
        </a>
      </div>
    </div>
  </section>
);

export default BookPressMention;
