import { Zap } from "lucide-react";
import { AI_AGENTS } from "../marketing/constants";

const MarketingAutomation = () => {
  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Automation Workflows</h1>
        <p className="text-sm text-muted-foreground mt-1">Automated pipelines that chain AI agents together</p>
      </div>

      {/* Workflow diagram */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-bold text-foreground mb-4">Idea to Campaign Build</h2>
        <div className="space-y-3">
          {AI_AGENTS.map((agent, i) => (
            <div key={agent.id} className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-sm font-bold text-accent shrink-0">
                {agent.stepNumber}
              </span>
              <div className="flex-1 flex items-center gap-3 p-3 rounded-lg border border-border bg-background">
                <span className="text-lg">{agent.icon}</span>
                <div>
                  <p className="text-sm font-bold text-foreground">{agent.name}</p>
                  <p className="text-xs text-muted-foreground">{agent.title}</p>
                </div>
                {agent.optional && (
                  <span className="ml-auto text-[10px] font-bold uppercase text-muted-foreground bg-muted px-2 py-0.5 rounded">Optional</span>
                )}
              </div>
              {i < AI_AGENTS.length - 1 && (
                <div className="absolute" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Weekly automation */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-base font-bold text-foreground mb-2">Weekly Automation</h2>
        <p className="text-xs text-muted-foreground mb-4">Runs every Monday at 8 AM</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: "🧠", name: "Atlas", task: "Weekly priorities" },
            { icon: "✍️", name: "Zara", task: "3-5 content ideas" },
            { icon: "📧", name: "Eli", task: "1 email concept" },
            { icon: "🎨", name: "Kai", task: "1 visual direction" },
          ].map((item) => (
            <div key={item.name} className="p-3 rounded-lg border border-border bg-background text-center">
              <span className="text-xl">{item.icon}</span>
              <p className="text-xs font-bold mt-1">{item.name}</p>
              <p className="text-[10px] text-muted-foreground">{item.task}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarketingAutomation;
