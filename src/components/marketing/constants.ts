// AI Agent definitions for the marketing automation system
export interface AIAgent {
  id: string;
  name: string;
  role: string;
  title: string;
  description: string;
  stepNumber: number;
  optional: boolean;
  color: string;
  icon: string;
}

export const AI_AGENTS: AIAgent[] = [
  {
    id: "atlas",
    name: "Dr. Atlas Grant",
    role: "Business Coach",
    title: "Strategy & Direction",
    description: "Analyzes your idea and creates a strategic framework including positioning, core problem, opportunity, and recommended offer angle.",
    stepNumber: 1,
    optional: false,
    color: "hsl(var(--accent))",
    icon: "🧠",
  },
  {
    id: "nova",
    name: "Nova Chase",
    role: "Product Launch Specialist",
    title: "Launch Planning",
    description: "Creates a detailed launch plan with timeline, campaign structure, key milestones, and rollout phases.",
    stepNumber: 2,
    optional: false,
    color: "hsl(var(--secondary))",
    icon: "🚀",
  },
  {
    id: "zara",
    name: "Zara Quinn",
    role: "Copywriter",
    title: "Messaging & Copy",
    description: "Writes landing page copy, social media messaging, hooks, CTAs, and all written campaign assets.",
    stepNumber: 3,
    optional: false,
    color: "hsl(var(--primary))",
    icon: "✍️",
  },
  {
    id: "eli",
    name: "Eli Carter",
    role: "Email Marketing Specialist",
    title: "Email Campaigns",
    description: "Creates email sequences, subject lines, nurture flows, and automated email campaign structures.",
    stepNumber: 4,
    optional: false,
    color: "hsl(225, 60%, 55%)",
    icon: "📧",
  },
  {
    id: "kai",
    name: "Kai Rivers",
    role: "Graphic Designer",
    title: "Visual Direction",
    description: "Generates image prompts, graphic design briefs, thumbnail concepts, and ad creative directions.",
    stepNumber: 5,
    optional: false,
    color: "hsl(330, 60%, 55%)",
    icon: "🎨",
  },
  {
    id: "miles",
    name: "Miles Sterling",
    role: "Press Release Strategist",
    title: "Media & Authority",
    description: "Creates press releases, media pitches, and authority-building content for PR distribution.",
    stepNumber: 6,
    optional: true,
    color: "hsl(45, 80%, 50%)",
    icon: "📰",
  },
  {
    id: "sage",
    name: "Sage Monroe",
    role: "Feedback Coach",
    title: "Optimization & Insights",
    description: "Analyzes all outputs for objections, messaging gaps, and provides improvement suggestions.",
    stepNumber: 7,
    optional: false,
    color: "hsl(160, 50%, 45%)",
    icon: "🔍",
  },
  {
    id: "luca",
    name: "Luca Voss",
    role: "Translator",
    title: "Localization & Expansion",
    description: "Translates and localizes campaign content for international audiences and diverse markets.",
    stepNumber: 8,
    optional: true,
    color: "hsl(270, 50%, 55%)",
    icon: "🌍",
  },
];

export const BRANDS = ["Coach Lyman", "Focused Driven Compliance Advisors (FDCA)", "Sacred Greeks", "Growth Tools"] as const;
export type Brand = (typeof BRANDS)[number];

export const CAMPAIGN_STATUSES = ["draft", "in_progress", "review", "completed", "archived"] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

export const STEP_STATUSES = ["pending", "running", "completed", "failed", "skipped"] as const;
export type StepStatus = (typeof STEP_STATUSES)[number];
