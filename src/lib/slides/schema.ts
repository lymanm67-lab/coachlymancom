import { z } from "zod";

export const LAYOUTS = ["title", "bullets", "stat", "two_columns", "quote", "image_text", "timeline", "questions"] as const;
export type LayoutType = (typeof LAYOUTS)[number];

export const LAYOUT_LABELS: Record<LayoutType, string> = {
  title: "Title", bullets: "Bullets", stat: "Big statistic", two_columns: "Two columns",
  quote: "Quote", image_text: "Image + text", timeline: "Timeline", questions: "Discussion questions",
};

const base = { id: z.string().min(1), notes: z.string().default("") };
const img = z.object({ path: z.string().nullable().default(null), alt: z.string().default("") });
const strs = z.array(z.string()).default([]);

export const SlideSchema = z.discriminatedUnion("layout", [
  z.object({ ...base, layout: z.literal("title"), title: z.string().default(""), subtitle: z.string().default(""), image: img.optional() }),
  z.object({ ...base, layout: z.literal("bullets"), title: z.string().default(""), bullets: strs, image: img.optional() }),
  z.object({ ...base, layout: z.literal("stat"), title: z.string().default(""), stat: z.string().default(""), statLabel: z.string().default(""), body: z.string().default("") }),
  z.object({ ...base, layout: z.literal("two_columns"), title: z.string().default(""), leftTitle: z.string().default(""), left: strs, rightTitle: z.string().default(""), right: strs }),
  z.object({ ...base, layout: z.literal("quote"), quote: z.string().default(""), attribution: z.string().default("") }),
  z.object({ ...base, layout: z.literal("image_text"), title: z.string().default(""), body: z.string().default(""), image: img.default({ path: null, alt: "" }) }),
  z.object({ ...base, layout: z.literal("timeline"), title: z.string().default(""), items: z.array(z.object({ label: z.string(), text: z.string() })).default([]) }),
  z.object({ ...base, layout: z.literal("questions"), title: z.string().default(""), questions: strs }),
]);
export type Slide = z.infer<typeof SlideSchema>;
export const SlidesSchema = z.array(SlideSchema);

export const newId = () => crypto.randomUUID();

/** Parse loosely (fills defaults). Invalid slides are dropped and reported. */
export function parseSlides(raw: unknown): { slides: Slide[]; dropped: number } {
  const arr = Array.isArray(raw) ? raw : [];
  const slides: Slide[] = [];
  let dropped = 0;
  for (const r of arr) {
    const p = SlideSchema.safeParse({ notes: "", ...(r as object) });
    if (p.success) slides.push(p.data); else dropped++;
  }
  return { slides, dropped };
}

export function blankSlide(layout: LayoutType = "bullets"): Slide {
  return SlideSchema.parse({ id: newId(), layout, notes: "", ...(layout === "image_text" ? { image: { path: null, alt: "" } } : {}) });
}

/** Collect all text in a slide as a loose bag, for layout conversion. */
function bag(s: Slide) {
  const a = s as any;
  const list: string[] = [
    ...(a.bullets || []), ...(a.left || []), ...(a.right || []), ...(a.questions || []),
    ...((a.items || []) as { label: string; text: string }[]).map((i) => (i.label ? `${i.label}: ${i.text}` : i.text)),
  ].filter(Boolean);
  const title = a.title || a.quote || "";
  const body = a.body || a.subtitle || a.statLabel || "";
  return { title, body, list, stat: a.stat || "", attribution: a.attribution || "", image: a.image, quote: a.quote || "" };
}

/** Convert a slide to another layout. Returns the slide plus whether content would be lost. */
export function convertLayout(s: Slide, to: LayoutType): { slide: Slide; lost: string[] } {
  const b = bag(s);
  const lost: string[] = [];
  const common = { id: s.id, notes: s.notes, layout: to };
  let next: any;
  switch (to) {
    case "title": next = { ...common, title: b.title, subtitle: b.body || b.list[0] || "" }; if (b.list.length > (b.body ? 0 : 1)) lost.push("list items"); break;
    case "bullets": next = { ...common, title: b.title, bullets: b.list.length ? b.list : b.body ? [b.body] : [] }; if (b.body && b.list.length) lost.push("body text"); break;
    case "stat": next = { ...common, title: b.title, stat: b.stat, statLabel: b.body, body: b.list.join(" ") }; break;
    case "two_columns": { const h = Math.ceil(b.list.length / 2); next = { ...common, title: b.title, leftTitle: "", left: b.list.slice(0, h), rightTitle: "", right: b.list.slice(h) }; if (b.body) lost.push("body text"); break; }
    case "quote": next = { ...common, quote: b.quote || b.title, attribution: b.attribution }; if (b.list.length || b.body) lost.push("supporting text"); break;
    case "image_text": next = { ...common, title: b.title, body: [b.body, ...b.list].filter(Boolean).join(" "), image: b.image || { path: null, alt: "" } }; break;
    case "timeline": next = { ...common, title: b.title, items: b.list.map((t) => { const m = t.match(/^([^:]{1,30}):\s*(.*)$/); return m ? { label: m[1], text: m[2] } : { label: "", text: t }; }) }; if (b.body) lost.push("body text"); break;
    case "questions": next = { ...common, title: b.title, questions: b.list }; if (b.body) lost.push("body text"); break;
  }
  if (b.stat && to !== "stat") lost.push("statistic");
  if (b.image?.path && to !== "image_text") lost.push("image");
  if (b.attribution && to !== "quote") lost.push("attribution");
  return { slide: SlideSchema.parse(next), lost: [...new Set(lost)] };
}

/** Content limits per layout. Exceeding them risks overflow. */
const LIMITS = { title: 80, subtitle: 160, item: 110, list: 5, body: 360, quote: 280, stat: 12 };
export function overflowWarnings(s: Slide): string[] {
  const a = s as any;
  const w: string[] = [];
  if ((a.title || "").length > LIMITS.title) w.push(`Title is long (${a.title.length}/${LIMITS.title} characters)`);
  if ((a.subtitle || "").length > LIMITS.subtitle) w.push("Subtitle is long");
  if ((a.body || "").length > LIMITS.body) w.push(`Body text is long (${a.body.length}/${LIMITS.body})`);
  if ((a.quote || "").length > LIMITS.quote) w.push("Quote is long");
  if ((a.stat || "").length > LIMITS.stat) w.push("Statistic should be a short number");
  for (const k of ["bullets", "questions", "items"]) if ((a[k] || []).length > LIMITS.list - (k === "bullets" ? 0 : 1)) w.push(`Too many ${k === "items" ? "timeline items" : k}`);
  for (const k of ["left", "right"]) if ((a[k] || []).length > 3) w.push(`Too many points in a column`);
  const lists = [...(a.bullets || []), ...(a.questions || []), ...(a.left || []), ...(a.right || [])];
  if (lists.some((t: string) => t.length > LIMITS.item)) w.push("Some points are long; consider shortening");
  return w;
}

export function imagePaths(slides: Slide[]): string[] {
  return slides.map((s) => slideImagePath(s)).filter((p): p is string => !!p);
}

/** Layouts that can hold a photo. */
export const PHOTO_LAYOUTS: LayoutType[] = ["title", "bullets", "image_text"];
export const canHavePhoto = (s: Slide) => PHOTO_LAYOUTS.includes(s.layout);
export function slideImagePath(s?: Slide | null): string | null {
  return (s && canHavePhoto(s) && (s as any).image?.path) || null;
}
export function slideImageUrl(s: Slide | null | undefined, urls: Record<string, string>): string | null {
  const p = slideImagePath(s);
  return p ? urls[p] || null : null;
}

export function cloneSlidesWithNewIds(slides: Slide[]): Slide[] {
  return slides.map((s) => ({ ...JSON.parse(JSON.stringify(s)), id: newId() }));
}

export function safeFilename(title: string) {
  return (title || "deck").replace(/[^a-z0-9\-_ ]/gi, "").trim().replace(/\s+/g, "_").slice(0, 80) || "deck";
}

export function makeSlug() {
  const b = new Uint8Array(12);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}
