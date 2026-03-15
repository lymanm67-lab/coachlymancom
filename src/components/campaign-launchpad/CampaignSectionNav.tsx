import { CampaignDraft } from "./types";
import { CheckCircle } from "lucide-react";

interface Props {
  sections: readonly { id: number; label: string; emoji: string; quickStart: boolean }[];
  currentSection: number;
  onSelect: (id: number) => void;
  draft: CampaignDraft;
}

function isSectionStarted(draft: CampaignDraft, sectionId: number): boolean {
  switch (sectionId) {
    case 1: return !!draft.strategy.campaignName || !!draft.strategy.objective;
    case 2: return !!draft.audience.primaryAudience;
    case 3: return !!draft.messaging.offerTitle || !!draft.messaging.cta;
    case 4: return !!draft.creative.adFormat;
    case 7: return !!draft.budget.totalBudget || !!draft.budget.dailyBudget;
    case 8: return !!draft.simulator.platform;
    case 9: return !!draft.funnel.funnelUrl;
    case 10: return draft.tracking.metaPixelInstalled || draft.tracking.googleTagInstalled;
    case 11: return !!localStorage.getItem(`naming-${draft.id}`);
    case 12: {
      const stored = localStorage.getItem(`hypotheses-${draft.id}`);
      if (!stored) return false;
      const tests = JSON.parse(stored);
      return tests.some((t: any) => t.hypothesis);
    }
    case 17: {
      const stored = localStorage.getItem(`approvals-${draft.id}`);
      if (!stored) return false;
      const approvals = JSON.parse(stored);
      return Object.values(approvals).some((a: any) => a.status === "approved");
    }
    default: return false;
  }
}

export function CampaignSectionNav({ sections, currentSection, onSelect, draft }: Props) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-2 scrollbar-thin">
      {sections.map((section) => {
        const active = currentSection === section.id;
        const started = isSectionStarted(draft, section.id);
        return (
          <button
            key={section.id}
            onClick={() => onSelect(section.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${
              active
                ? "bg-primary text-primary-foreground shadow-md"
                : started
                ? "bg-primary/10 text-primary hover:bg-primary/20"
                : "bg-muted/50 hover:bg-muted text-muted-foreground"
            }`}
          >
            <span>{section.emoji}</span>
            <span className="hidden sm:inline">{section.label}</span>
            {started && !active && <CheckCircle className="w-3 h-3" />}
          </button>
        );
      })}
    </div>
  );
}
