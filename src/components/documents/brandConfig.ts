import clLogo from "@/assets/coachlyman-logo-new.png";

// Brand configurations for document styling
export interface DocumentBrand {
  id: string;
  name: string;
  logo: string;
  tagline: string;
  primaryColor: string;    // HSL for hero banner bg
  accentColor: string;     // HSL for accents
  phone: string;
  email: string;
  website: string;
  companyLine: string;
}

export const DOCUMENT_BRANDS: Record<string, DocumentBrand> = {
  coaching: {
    id: "coaching",
    name: "Coach Lyman",
    logo: clLogo,
    tagline: "Focus | Prioritize | Achieve",
    primaryColor: "225 30% 18%",
    accentColor: "45 80% 50%",
    phone: "1-833-233-2777",
    email: "info@coachlyman.com",
    website: "www.coachlyman.com",
    companyLine: "Dr. Lyman Montgomery, Ph.D.",
  },
  compliance: {
    id: "compliance",
    name: "Focused Driven Compliance Advisors",
    logo: clLogo,
    tagline: "Where Compliance Becomes Confident Caregiving",
    primaryColor: "195 30% 28%",
    accentColor: "195 25% 35%",
    phone: "1-833-233-2777",
    email: "info@focuseddriven.com",
    website: "www.coachlyman.com/focused-driven-compliance",
    companyLine: "Focused Driven Compliance Advisors, LLC",
  },
  sacred_greeks: {
    id: "sacred_greeks",
    name: "Sacred Greeks",
    logo: clLogo,
    tagline: "Faith, Fraternity, and Purpose",
    primaryColor: "35 50% 25%",
    accentColor: "35 60% 45%",
    phone: "1-833-233-2777",
    email: "info@coachlyman.com",
    website: "www.coachlyman.com",
    companyLine: "Sacred Greeks\u2122 by Dr. Lyman Montgomery",
  },
};

// Auto-detect brand from template category or keywords
export function detectBrand(category?: string, title?: string): string {
  const text = `${category || ""} ${title || ""}`.toLowerCase();
  if (text.includes("compliance") || text.includes("dodd") || text.includes("fdca") || text.includes("audit") || text.includes("hr ")) {
    return "compliance";
  }
  if (text.includes("sacred") || text.includes("greek") || text.includes("faith") || text.includes("fraternity")) {
    return "sacred_greeks";
  }
  return "coaching";
}

export function getBrand(brandId: string): DocumentBrand {
  return DOCUMENT_BRANDS[brandId] || DOCUMENT_BRANDS.coaching;
}
