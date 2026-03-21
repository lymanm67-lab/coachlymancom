import { AI_AGENTS } from "../marketing/constants";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

const USE_CASES: Record<string, string[]> = {
  atlas: ["Offer positioning", "Market analysis", "Revenue strategy", "Bottleneck diagnosis"],
  nova: ["Webinar launches", "Course rollouts", "Book launches", "App release plans"],
  zara: ["Landing pages", "Social hooks", "Ad copy", "Email sequences", "CTAs"],
  eli: ["Welcome sequences", "Nurture flows", "Cart recovery", "Webinar reminders"],
  kai: ["Social ads", "Thumbnails", "Lead magnet covers", "Brand graphics"],
  miles: ["Press releases", "Media pitches", "Founder stories", "Event announcements"],
  sage: ["Objection analysis", "Survey patterns", "Messaging gaps", "Conversion audits"],
  luca: ["Spanish localization", "French adaptation", "Cultural copy", "Global CTA testing"],
};

const MarketingTeam = () => {
  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">AI Marketing Team</h1>
        <p className="text-sm text-muted-foreground mt-1">8 specialized AI agents ready to execute your vision</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {AI_AGENTS.map((agent) => {
          const useCases = USE_CASES[agent.id] || [];
          return (
            <div key={agent.id} className="rounded-xl border border-border bg-card p-5 transition-all hover:shadow-md">
              <div className="flex items-start gap-3 mb-3">
                <span className="text-3xl">{agent.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading text-base font-bold text-foreground">{agent.name}</h3>
                    {agent.optional && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        Optional
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">{agent.role} &middot; {agent.title}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground/70 leading-relaxed mb-3">{agent.description}</p>
              
              {useCases.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {useCases.map((uc) => (
                    <span key={uc} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{uc}</span>
                  ))}
                </div>
              )}

              <Link to={`/admin/marketing/agent/${agent.id}`}>
                <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-1.5 w-full">
                  <Sparkles className="w-3.5 h-3.5" /> Run {agent.name.split(" ").pop()}
                </Button>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MarketingTeam;
