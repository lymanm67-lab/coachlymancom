// Shared types + defaults for the ScreenDrop video landing page builder.

export interface PageCta {
  label: string;
  url: string;
  style?: "primary" | "secondary";
}

export interface QsvPageConfig {
  enabled?: boolean;
  eyebrow?: string;
  headline?: string;
  subheadline?: string;
  bullets?: string[];
  ctas?: PageCta[];
  bookingEmbedUrl?: string;
  bookingHeading?: string;
  leadForm?: {
    enabled: boolean;
    heading?: string;
    subtext?: string;
    buttonLabel?: string;
    askPhone?: boolean;
    askMessage?: boolean;
  };
  attachments?: { label: string; url: string }[];
  closingNote?: string;
}

export const emptyPageConfig: QsvPageConfig = {
  enabled: false,
  eyebrow: "",
  headline: "",
  subheadline: "",
  bullets: [],
  ctas: [],
  bookingEmbedUrl: "",
  bookingHeading: "Grab a time that works for you",
  leadForm: {
    enabled: false,
    heading: "Want the details?",
    subtext: "Drop your info and I will follow up personally.",
    buttonLabel: "Send it to me",
    askPhone: false,
    askMessage: true,
  },
  attachments: [],
  closingNote: "",
};

export function parsePageConfig(raw: unknown): QsvPageConfig {
  if (!raw || typeof raw !== "object") return { ...emptyPageConfig };
  const cfg = raw as QsvPageConfig;
  return {
    ...emptyPageConfig,
    ...cfg,
    bullets: Array.isArray(cfg.bullets) ? cfg.bullets : [],
    ctas: Array.isArray(cfg.ctas) ? cfg.ctas : [],
    attachments: Array.isArray(cfg.attachments) ? cfg.attachments : [],
    leadForm: { ...emptyPageConfig.leadForm!, ...(cfg.leadForm ?? {}) },
  };
}
