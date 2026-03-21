import type { AudienceSegment } from "@/hooks/useAudienceSegment";

/* ── Hero ── */
export const heroContent: Record<AudienceSegment, {
  tagline: string;
  headline: string;
  highlight: string;
  subtext: string;
  primaryCta: string;
  primaryLink: string;
  secondaryCta: string;
  secondaryLink: string;
}> = {
  agency: {
    tagline: "Clarity \u00b7 Compliance \u00b7 Calling",
    headline: "We Help Agency Owners Build ",
    highlight: "Structured, Compliant Organizations",
    subtext: "If you feel overwhelmed by regulations, uncertain about your next move, or stuck trying to grow without clear systems, you are not alone.",
    primaryCta: "Book a Compliance Consultation",
    primaryLink: "/booking",
    secondaryCta: "Explore Compliance Services",
    secondaryLink: "/focused-driven-compliance",
  },
  coaching: {
    tagline: "Clarity \u00b7 Strategy \u00b7 Growth",
    headline: "Lead with Confidence and ",
    highlight: "Build What Matters",
    subtext: "If you are stuck, overwhelmed, or unsure of your next move, coaching gives you the clarity and structure to move forward with purpose.",
    primaryCta: "Book a Coaching Call",
    primaryLink: "/booking",
    secondaryCta: "Explore Coaching Programs",
    secondaryLink: "/focus-driven-coaching",
  },
  greek: {
    tagline: "Faith \u00b7 Leadership \u00b7 Transformation",
    headline: "Where Faith Meets ",
    highlight: "Greek Life",
    subtext: "For pastors, ministry leaders, and Greek-letter members navigating culture, identity, and calling with courage and clarity.",
    primaryCta: "Explore Sacred Greeks",
    primaryLink: "/sacred-greeks",
    secondaryCta: "Book a Conversation",
    secondaryLink: "/booking",
  },
};

/* ── Problem ── */
export const problemContent: Record<AudienceSegment, {
  headline: string;
  intro: string;
  painPoints: string[];
  closer: string;
}> = {
  agency: {
    headline: "You Are Trying to Grow, But Everything Feels Heavy",
    intro: "Many agency owners and professionals are doing their best to lead, serve, and grow, but they are buried in paperwork, unclear expectations, and constant pressure to get it right.",
    painPoints: [
      "Worried about audits or compliance gaps",
      "Unsure if your systems will hold as you grow",
      "Constantly reacting instead of leading",
      "Feeling successful on the outside but stretched on the inside",
    ],
    closer: "This is not just a compliance issue. It is a clarity and leadership issue.",
  },
  coaching: {
    headline: "You Have the Drive, But Something Is Missing",
    intro: "You have goals, ambition, and talent, but without clear direction and accountability, it is easy to spin your wheels.",
    painPoints: [
      "Struggling to make confident decisions",
      "No clear roadmap for the next phase of growth",
      "Working hard but not seeing proportional results",
      "Carrying the weight of leadership alone",
    ],
    closer: "This is not a motivation problem. It is a strategy and clarity problem.",
  },
  greek: {
    headline: "Faith and Greek Life Rarely Get Talked About Together",
    intro: "Whether you are a pastor counseling students or a member navigating culture and identity, there are few safe spaces for these conversations.",
    painPoints: [
      "Struggling to reconcile faith and fraternity or sorority culture",
      "Uncertain how to lead conversations around identity and purpose",
      "Feeling isolated in your questions about calling and community",
      "Looking for frameworks that honor both tradition and transformation",
    ],
    closer: "This is not about choosing one over the other. It is about integration.",
  },
};

/* ── Services ── */
export const servicesContent: Record<AudienceSegment, {
  cards: { title: string; desc: string; link: string }[];
}> = {
  agency: {
    cards: [
      { title: "Compliance and Operational Structure", desc: "Build systems that protect your agency, reduce risk, and support growth.", link: "/focused-driven-compliance" },
      { title: "Coaching and Strategy", desc: "Work directly with Dr. Lyman to gain clarity, make decisions, and move forward.", link: "/focus-driven-coaching" },
      { title: "Training and Certification", desc: "Equip your team with the knowledge and credentials to stay audit-ready.", link: "/training" },
    ],
  },
  coaching: {
    cards: [
      { title: "1-on-1 Executive Coaching", desc: "Work directly with Dr. Lyman to gain clarity, make decisions, and lead with confidence.", link: "/focus-driven-coaching" },
      { title: "Leadership Development Programs", desc: "Structured programs to sharpen your leadership skills and strategic thinking.", link: "/training" },
      { title: "Coaching Certification", desc: "Become a certified coach using proven frameworks and the I WILL methodology.", link: "/products" },
    ],
  },
  greek: {
    cards: [
      { title: "Sacred Greeks Programs", desc: "Workshops and training at the intersection of faith, leadership, and Greek life.", link: "/sacred-greeks" },
      { title: "Speaking and Workshops", desc: "Bring Dr. Lyman to your campus, chapter, or ministry for transformative conversations.", link: "/training" },
      { title: "Podcast and Resources", desc: "Explore the Sacred Greeks podcast and faith-based leadership content.", link: "/podcast" },
    ],
  },
};

/* ── Page title ── */
export const pageTitles: Record<AudienceSegment, string> = {
  agency: "Coach Lyman | Compliance and Growth for Agency Owners",
  coaching: "Coach Lyman | Leadership Coaching with Dr. Lyman Montgomery",
  greek: "Coach Lyman | Faith, Leadership, and Greek Life",
};

/* ── Nav filtering ── */
export type NavItem = { to: string; label: string };

const commonNav: NavItem[] = [
  { to: "/", label: "Home" },
  { to: "/training", label: "Learning Academy" },
  { to: "/books", label: "Books" },
  { to: "/blog", label: "Blog" },
  { to: "/podcast", label: "Podcast" },
  { to: "/audio-library", label: "Audio Library" },
];

export const segmentNav: Record<AudienceSegment, {
  navigate: NavItem[];
  services: NavItem[];
  media: NavItem[];
}> = {
  agency: {
    navigate: [
      { to: "/", label: "Home" },
      { to: "/products", label: "Products & Services" },
    ],
    services: [
      { to: "/focused-driven-compliance", label: "Compliance & HR" },
      { to: "/focus-driven-coaching", label: "Coaching" },
      { to: "/training", label: "Learning Academy" },
    ],
    media: [
      { to: "/blog", label: "Blog" },
      { to: "/podcast", label: "Podcast" },
      { to: "/audio-library", label: "Audio Library" },
      { to: "/press", label: "Press & Media" },
      { to: "/webinar", label: "Events" },
    ],
  },
  coaching: {
    navigate: [
      { to: "/", label: "Home" },
      { to: "/start-here", label: "Start Here" },
      { to: "/products", label: "Products & Services" },
    ],
    services: [
      { to: "/focus-driven-coaching", label: "Coaching" },
      { to: "/training", label: "Learning Academy" },
      { to: "/books", label: "Books" },
    ],
    media: [
      { to: "/blog", label: "Blog" },
      { to: "/podcast", label: "Podcast" },
      { to: "/audio-library", label: "Audio Library" },
      { to: "/press", label: "Press & Media" },
      { to: "/webinar", label: "Events" },
    ],
  },
  greek: {
    navigate: [
      { to: "/", label: "Home" },
      { to: "/sacred-greeks", label: "Sacred Greeks" },
    ],
    services: [
      { to: "/sacred-greeks", label: "Faith-Based Leadership" },
      { to: "/training", label: "Workshops & Speaking" },
    ],
    media: [
      { to: "/blog", label: "Blog" },
      { to: "/podcast", label: "Podcast" },
      { to: "/audio-library", label: "Audio Library" },
    ],
  },
};
