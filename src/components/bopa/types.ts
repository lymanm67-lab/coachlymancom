export type BOPAStage =
  | "to_research"
  | "selected"
  | "ready_to_pitch"
  | "pitched"
  | "follow_up"
  | "booked"
  | "published"
  | "converted";

export const STAGE_LABELS: Record<BOPAStage, string> = {
  to_research: "To Research",
  selected: "Selected",
  ready_to_pitch: "Ready to Pitch",
  pitched: "Pitched",
  follow_up: "Follow Up",
  booked: "Booked",
  published: "Published",
  converted: "Converted",
};

export const STAGES: BOPAStage[] = [
  "to_research", "selected", "ready_to_pitch", "pitched", "follow_up", "booked", "published", "converted",
];

export const PLATFORM_TYPES = [
  "podcast", "newsletter", "youtube", "linkedin_live", "association",
  "conference", "community", "facebook_group", "skool_group", "ministry", "referral_partner", "other",
] as const;

export type BrandLane = {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  color: string;
  description: string | null;
};

export type Opportunity = {
  id: string;
  user_id: string;
  name: string;
  platform_type: string;
  niche: string | null;
  audience_description: string | null;
  audience_size: number | null;
  website: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  location: string | null;
  is_warm: boolean;
  brand_lane_ids: string[];
  stage: BOPAStage;
  notes: string | null;
  external_ids: Record<string, unknown>;
  date_contacted: string | null;
  follow_up_date: string | null;
  booked_date: string | null;
  outcome: string | null;
  synced_client_id: string | null;
  synced_at: string | null;
  auto_sync_on_convert: boolean;
  created_at: string;
  updated_at: string;
};

export type Score = {
  id: string;
  opportunity_id: string;
  relevance: number;
  trust_transfer: number;
  visibility: number;
  accessibility: number;
  monetization: number;
  total: number;
};

export const tierFromScore = (total: number) => {
  if (total >= 40) return { label: "Premium", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" };
  if (total >= 30) return { label: "Strong", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" };
  if (total >= 20) return { label: "Moderate", color: "bg-sky-500/20 text-sky-300 border-sky-500/40" };
  return { label: "Low", color: "bg-muted/40 text-muted-foreground border-border" };
};

export const SEEDED_LANES = [
  { name: "FDCA / FocusOS", slug: "fdca", color: "teal", description: "DODD compliance, HR, training" },
  { name: "Leadership / Coaching", slug: "leadership", color: "amber", description: "Coaches, founders, leaders" },
  { name: "Sacred Greeks", slug: "sacred-greeks", color: "yellow", description: "Pastors, youth, BGLO" },
];

export const SEEDED_VIEWS = [
  { name: "Local Ohio", filters: { location: "Ohio" } },
  { name: "National", filters: { location: "" } },
  { name: "Faith-Based", filters: { niche: "faith" } },
  { name: "DODD / Compliance", filters: { niche: "dodd" } },
  { name: "HR Leadership", filters: { niche: "hr" } },
  { name: "Greek Life", filters: { niche: "greek" } },
  { name: "Podcasts Only", filters: { platform_type: "podcast" } },
  { name: "High-Score (40+)", filters: { min_score: 40 } },
];
