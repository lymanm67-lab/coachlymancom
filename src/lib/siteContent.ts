import { EBN_DEFAULTS } from "@/components/broadcast/EBNNewsletterTemplate";
import { DEFAULTS as WEEKLY_DEFAULTS } from "@/components/broadcast/WeeklyNewsletterTemplate";
import { EBN_NS, WEEKLY_NS } from "@/lib/contentKeys";

export { EBN_NS, WEEKLY_NS, mergeNamespace } from "@/lib/contentKeys";


/**
 * Registry of everything that is editable from inside the app.
 *
 * A "key" is a stable string stored in the `site_content` table. When no row
 * exists for a key, the app falls back to the hardcoded default, so nothing
 * ever renders blank.
 */

export type FieldKind = "text" | "longtext" | "image";

export interface EditableField {
  key: string;
  label: string;
  kind: FieldKind;
  defaultValue: string;
  help?: string;
}

export interface EditableGroup {
  id: string;
  label: string;
  description: string;
  fields: EditableField[];
}

/** Turn a defaults object into editable fields under a namespace. */
function fieldsFromDefaults(
  namespace: string,
  defaults: Record<string, string>,
  labels: Record<string, string> = {},
): EditableField[] {
  return Object.entries(defaults).map(([name, defaultValue]) => {
    const isImage = /image|logo|photo|poster/i.test(name);
    const isLong = !isImage && String(defaultValue).length > 90;
    return {
      key: `${namespace}.${name}`,
      label: labels[name] ?? humanize(name),
      kind: isImage ? "image" : isLong ? "longtext" : "text",
      defaultValue: String(defaultValue),
    };
  });
}

function humanize(name: string) {
  return name
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/\bUrl\b/, "URL")
    .replace(/\bCta\b/, "CTA")
    .trim();
}

/** Namespaces used by the newsletter builders. */
export const EBN_NS = "newsletter.ebn";
export const WEEKLY_NS = "newsletter.weekly";

export const EDITABLE_GROUPS: EditableGroup[] = [
  {
    id: "ebn",
    label: "EBN newsletter",
    description:
      "Every section of the Akron/Canton Ebony Bobcat Network newsletter. Edits show up in the preview and in the HTML you send.",
    fields: fieldsFromDefaults(EBN_NS, EBN_DEFAULTS as Record<string, string>, {
      issueTitle: "Issue headline",
      intro: "Opening paragraph",
      localFocus: "Akron / Canton focus",
      outFocus: "Out of state focus",
      pillars: "Mission pillars (one per line: Name | Description)",
      spotlight: "Student spotlight",
      promiseTitle: "Promise section heading",
      promise: "Promise body",
      goalsTitle: "Goals heading",
      goals: "Goals (one per line: Name | Description)",
      momentumTitle: "Momentum heading",
      momentumIntro: "Momentum intro",
      momentum: "Momentum timeline (one per line: Date | What happened)",
      eventTitle: "Meeting heading",
      eventDetails: "Meeting details",
      ctaLabel: "Main button label",
      ctaUrl: "Main button link",
      askTitle: "Asks heading",
      asks: "Asks (one per line)",
      ideasTitle: "Ideas heading",
      ideasIntro: "Ideas intro",
      ideasPrompts: "Idea prompts (one per line)",
      ideasEmail: "Ideas reply-to email",
    }),
  },
  {
    id: "weekly",
    label: "Weekly I WILL newsletter",
    description:
      "The shared weekly letter sent to the DODD and Growth Tools lists, including both story variants and the chart.",
    fields: fieldsFromDefaults(WEEKLY_NS, WEEKLY_DEFAULTS as Record<string, string>, {
      issueTitle: "Issue headline",
      shift: "The Shift",
      move: "The Move",
      doddStory: "DODD story",
      growthStory: "Growth Tools story",
      doddCta: "DODD button label",
      doddCtaUrl: "DODD button link",
      growthCta: "Growth button label",
      growthCtaUrl: "Growth button link",
      bookTeaser: "Book pre-order teaser",
      heroImage: "Hero image",
      chartTitle: "Chart heading",
      chartData: "Chart rows (one per line: Label | Value | Percent)",
    }),
  },
];

/** Flat lookup of every registered field. */
export const FIELD_INDEX: Record<string, EditableField> = Object.fromEntries(
  EDITABLE_GROUPS.flatMap((g) => g.fields).map((f) => [f.key, f]),
);

/**
 * Merge stored overrides over a defaults object for one namespace.
 * Blank/whitespace overrides fall back to the default so a page can never
 * render an empty section by accident.
 */
export function mergeNamespace<T extends Record<string, string>>(
  namespace: string,
  defaults: T,
  overrides: Record<string, string>,
): T {
  const out = { ...defaults };
  for (const name of Object.keys(defaults)) {
    const stored = overrides[`${namespace}.${name}`];
    if (typeof stored === "string" && stored.trim() !== "") {
      (out as Record<string, string>)[name] = stored;
    }
  }
  return out;
}
