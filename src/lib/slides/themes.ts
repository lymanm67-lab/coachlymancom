// Slide theme tokens. Values are deck content (also mapped into PowerPoint), so they live here
// rather than in the app's UI palette. Fonts are web-safe with matching PowerPoint fallbacks.
export interface SlideTheme {
  id: string;
  name: string;
  bg: string;        // slide background
  bgAlt: string;     // title / quote slide background
  text: string;
  textOnAlt: string;
  muted: string;
  accent: string;
  accent2: string;
  card: string;
  headingFont: string;
  bodyFont: string;
  pptHeading: string;
  pptBody: string;
}

export const THEMES: SlideTheme[] = [
  { id: "ebn", name: "EBN green and gold", bg: "F7F5EC", bgAlt: "0F4D2E", text: "14261B", textOnAlt: "FFFFFF", muted: "4F6356", accent: "C9A227", accent2: "1E7A47", card: "FFFFFF", headingFont: "Georgia, serif", bodyFont: "Arial, sans-serif", pptHeading: "Georgia", pptBody: "Arial" },
  { id: "focusos", name: "FocusOS navy and gold", bg: "0F172A", bgAlt: "0A1020", text: "F1F5F9", textOnAlt: "FFFFFF", muted: "94A3B8", accent: "E0B04A", accent2: "38BDF8", card: "1E293B", headingFont: "'Plus Jakarta Sans', Arial, sans-serif", bodyFont: "'Plus Jakarta Sans', Arial, sans-serif", pptHeading: "Arial", pptBody: "Arial" },
  { id: "terra", name: "Warm terra and cream", bg: "FBF6EE", bgAlt: "8C3B22", text: "2E1F17", textOnAlt: "FFF8EE", muted: "6E5646", accent: "C8642E", accent2: "B88A2E", card: "FFFFFF", headingFont: "Georgia, serif", bodyFont: "Calibri, Arial, sans-serif", pptHeading: "Georgia", pptBody: "Calibri" },
  { id: "corporate", name: "Clean corporate", bg: "FFFFFF", bgAlt: "1F3A5F", text: "1A2433", textOnAlt: "FFFFFF", muted: "5B6B7F", accent: "2563A8", accent2: "14A3A3", card: "F1F5F9", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", pptHeading: "Arial", pptBody: "Arial" },
  { id: "editorial", name: "Modern editorial", bg: "F4F1EA", bgAlt: "111111", text: "111111", textOnAlt: "F4F1EA", muted: "555555", accent: "D2452B", accent2: "111111", card: "FFFFFF", headingFont: "Georgia, 'Times New Roman', serif", bodyFont: "Arial, sans-serif", pptHeading: "Georgia", pptBody: "Arial" },
  { id: "minimal", name: "Minimal light", bg: "FFFFFF", bgAlt: "F4F4F5", text: "18181B", textOnAlt: "18181B", muted: "71717A", accent: "18181B", accent2: "A1A1AA", card: "FAFAFA", headingFont: "Arial, sans-serif", bodyFont: "Arial, sans-serif", pptHeading: "Arial", pptBody: "Arial" },
];

export const getTheme = (id?: string | null) => THEMES.find((t) => t.id === id) || THEMES[1];
export const hex = (c: string) => `#${c}`;
