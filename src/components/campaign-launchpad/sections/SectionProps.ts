import { CampaignDraft } from "../types";

export interface SectionProps {
  draft: CampaignDraft;
  updateSection: <K extends keyof CampaignDraft>(key: K, value: CampaignDraft[K]) => void;
  setAiInsight: (v: string) => void;
  setAiLoading: (v: boolean) => void;
}
