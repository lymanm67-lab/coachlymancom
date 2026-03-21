import { AI_AGENTS } from "../marketing/constants";
import AgentCard from "../marketing/AgentCard";

const MarketingTeam = () => {
  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">AI Marketing Team</h1>
        <p className="text-sm text-muted-foreground mt-1">Your 8 specialized AI agents ready to execute</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {AI_AGENTS.map((agent) => (
          <AgentCard key={agent.id} agent={agent} status="ready" />
        ))}
      </div>
    </div>
  );
};

export default MarketingTeam;
