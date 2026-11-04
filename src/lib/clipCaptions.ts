export type CaptionStyle = "bold_pop" | "clean_white" | "classic";

export const CAPTION_STYLES: { value: CaptionStyle; label: string }[] = [
  { value: "bold_pop", label: "Bold Pop (gold highlight)" },
  { value: "clean_white", label: "Clean White" },
  { value: "classic", label: "Classic" },
];

/** Splits a spoken line into cues of at most `maxWords` words, spread evenly over [from, to]. */
export function chunkLine(text: string, from: number, to: number, maxWords = 4) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length || to <= from) return [];
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += maxWords) chunks.push(words.slice(i, i + maxWords));
  const perWord = (to - from) / words.length;
  let cursor = from;
  return chunks.map((c) => {
    const start = cursor;
    cursor = Math.min(to, cursor + perWord * c.length);
    return { start: Number(start.toFixed(2)), end: Number(cursor.toFixed(2)), text: c.join(" ") };
  });
}

/** Removes dashes from banner text (house writing rule). */
export function cleanHook(text: string) {
  return text.replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim().slice(0, 90);
}
