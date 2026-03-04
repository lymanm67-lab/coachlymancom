import { Check } from "lucide-react";
import bookCover from "@/assets/sacred-not-sinful-book-cover.jpg";

const BookHero = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a0a2e]/50 to-[#0a0a2e]" />
    <div className="absolute top-20 right-20 w-96 h-96 bg-[#ffd700]/10 rounded-full blur-3xl" />
    <div className="absolute bottom-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
    
    <div className="container mx-auto px-4 py-20 relative z-10">
      <div className="grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
        <div className="relative group animate-fade-in">
          <div className="absolute inset-0 bg-gradient-to-r from-[#ffd700] to-purple-500 rounded-2xl blur-2xl opacity-30 group-hover:opacity-50 transition-opacity" />
          <img 
            src={bookCover}
            alt="Sacred Not Sinful Book Cover"
            className="relative rounded-2xl shadow-2xl w-full max-w-md mx-auto transform group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            width={400}
            height={600}
          />
        </div>
        
        <div className="text-white space-y-8 animate-fade-in">
          <div>
            <div className="inline-block mb-4">
              <span className="px-4 py-2 bg-[#ffd700]/20 border border-[#ffd700]/30 rounded-full text-[#ffd700] text-sm font-semibold">
                PRE-ORDER NOW
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="text-[#ffd700]">SACRED</span><br />
              <span className="text-white">NOT SINFUL</span>
            </h1>
            <p className="text-xl text-gray-300 mb-4">
              A Biblical Response to the Black Greek Letter Organization Debate
            </p>
            <p className="text-lg text-purple-300 italic">
              By Dr. Lyman A. Montgomery, III
            </p>
          </div>
          
          <div className="space-y-4">
            {["Clarity without compromise", "Hope without condemnation", "Guidance without guilt"].map((text, i) => (
              <div key={i} className="flex items-start gap-3">
                <Check className="w-6 h-6 text-[#ffd700] mt-1 flex-shrink-0" />
                <p className="text-gray-200">{text}</p>
              </div>
            ))}
          </div>
          
          <p className="text-gray-300 leading-relaxed text-lg">
            For decades, Christians have asked: Is membership in Black Greek Letter Organizations (BGLOs) 
            compatible with biblical faith? This balanced, biblical response equips you to discern wisely, 
            live faithfully, and shine as salt and light in cultural spaces.
          </p>
        </div>
      </div>
    </div>
    
    <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
      <div className="w-6 h-10 border-2 border-[#ffd700]/50 rounded-full flex items-start justify-center p-2">
        <div className="w-1 h-3 bg-[#ffd700] rounded-full" />
      </div>
    </div>
  </section>
);

export default BookHero;
