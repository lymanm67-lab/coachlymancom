import { Quote } from "lucide-react";
import avatarSarah from "@/assets/avatars/avatar-sarah.jpg";
import avatarMarcus from "@/assets/avatars/avatar-marcus.jpg";
import avatarAlexis from "@/assets/avatars/avatar-alexis.jpg";

const quotes = [
  { quote: "I've worked with coaches before, but Dr. Lyman is different. He doesn't just motivate — he equips. I now lead with clarity, confidence, and conviction.", name: "Tanya S.", title: "Nonprofit Executive Director", context: "Coaching Client", avatar: avatarSarah },
  { quote: "Dr. Lyman helped me see that my faith and my letters don't have to be at war. For the first time in years, I feel whole — not divided.", name: "Danielle R.", title: "Soror & Youth Pastor", context: "Sacred Greeks™", avatar: avatarAlexis },
  { quote: "We were drowning in compliance issues. Within 90 days, we had clear policies, trained staff, and passed our review with zero citations.", name: "Marcus W.", title: "DODD Agency Owner", context: "Compliance Client", avatar: avatarMarcus },
];

const PullQuotes = () => (
  <div className="grid md:grid-cols-3 gap-6">
    {quotes.map((q, i) => (
      <div
        key={i}
        className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 hover:border-accent/30 transition-all duration-300"
      >
        <div className="w-8 h-0.5 bg-accent mb-4" />
        <p className="text-dark-section-foreground/70 italic text-sm leading-relaxed mb-4 font-body">
          "{q.quote}"
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={q.avatar} alt={q.name} className="w-9 h-9 rounded-full object-cover border border-accent/20" width={36} height={36} loading="lazy" />
            <div>
              <p className="font-bold text-sm">{q.name}</p>
              <p className="text-xs text-dark-section-foreground/60">{q.title}</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-accent bg-accent/10 px-3 py-1 rounded-full">
            {q.context}
          </span>
        </div>
      </div>
    ))}
  </div>
);

export default PullQuotes;
