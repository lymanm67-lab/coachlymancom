/**
 * Overlay contrast safety.
 *
 * Samples a generated thumbnail in a canvas and measures how readable overlay
 * text would be in each candidate placement zone. Zones are kept inside the
 * YouTube safe frame (5 percent margins) and the bottom right duration badge
 * area is never offered.
 */

export type OverlayZoneKey =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "middle-right"
  | "bottom-left"
  | "bottom-center";

export type TextColorKey = "white" | "black" | "yellow" | "navy";

/** Text colors we can ask the image model for, with their sRGB values. */
export const TEXT_COLORS: Record<TextColorKey, { label: string; rgb: [number, number, number] }> = {
  white: { label: "White with dark outline", rgb: [255, 255, 255] },
  black: { label: "Near black with light outline", rgb: [17, 17, 17] },
  yellow: { label: "Bright yellow with dark outline", rgb: [250, 204, 21] },
  navy: { label: "Deep navy with white outline", rgb: [15, 32, 78] },
};

/** Normalized boxes (x, y, w, h) within the 5 percent safe frame. */
export const OVERLAY_ZONES: Record<OverlayZoneKey, { label: string; box: [number, number, number, number] }> = {
  "top-left": { label: "Top left", box: [0.05, 0.06, 0.42, 0.26] },
  "top-center": { label: "Top center", box: [0.29, 0.06, 0.42, 0.26] },
  "top-right": { label: "Top right", box: [0.53, 0.06, 0.42, 0.26] },
  "middle-left": { label: "Middle left", box: [0.05, 0.37, 0.4, 0.26] },
  "middle-right": { label: "Middle right", box: [0.55, 0.37, 0.4, 0.26] },
  "bottom-left": { label: "Bottom left", box: [0.05, 0.66, 0.42, 0.26] },
  "bottom-center": { label: "Bottom center", box: [0.29, 0.66, 0.4, 0.26] },
};

export type ZoneReport = {
  key: OverlayZoneKey;
  label: string;
  /** 0 to 1 average relative luminance of the background behind the text. */
  luminance: number;
  /** 0 to 1 measure of visual clutter. High values mean a busy, hard to read patch. */
  busyness: number;
  /** Best contrast ratio available in this zone and the color that achieves it. */
  bestColor: TextColorKey;
  contrast: number;
  /** Contrast ratio per color so the UI can list alternatives. */
  perColor: Record<TextColorKey, number>;
  /** Readability score 0 to 100 combining contrast and clutter. */
  score: number;
};

export type ContrastReport = {
  zones: ZoneReport[];
  best: ZoneReport;
  /** True when the currently chosen zone and color clear the readability bar. */
  passes: boolean;
  current?: ZoneReport;
  currentColor?: TextColorKey;
  currentContrast?: number;
  issues: string[];
  suggestions: string[];
};

/** WCAG large text bar. Thumbnail text is huge, so 3:1 is the working floor and 4.5:1 is comfortable. */
export const MIN_CONTRAST = 3;
export const GOOD_CONTRAST = 4.5;
export const MAX_BUSYNESS = 0.26;

function channelLuminance(c: number) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance([r, g, b]: [number, number, number]) {
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

function contrastRatio(a: number, b: number) {
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return (hi + 0.05) / (lo + 0.05);
}

async function loadImage(url: string) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.decoding = "sync";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not read the thumbnail image for contrast analysis"));
    img.src = url;
  });
  return img;
}

/**
 * Measures every candidate zone of a thumbnail and reports which placement and
 * text color would read best. `currentZone` and `currentColor` describe what the
 * overlay is using now so the caller can tell whether a change is needed.
 */
export async function analyzeOverlayContrast(
  url: string,
  currentZone?: OverlayZoneKey,
  currentColor: TextColorKey = "white",
): Promise<ContrastReport> {
  const img = await loadImage(url);
  const w = 320;
  const h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w)) || 180;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas is not available in this browser");
  ctx.drawImage(img, 0, 0, w, h);

  const colorLum = Object.fromEntries(
    (Object.keys(TEXT_COLORS) as TextColorKey[]).map((k) => [k, relativeLuminance(TEXT_COLORS[k].rgb)]),
  ) as Record<TextColorKey, number>;

  const zones: ZoneReport[] = (Object.keys(OVERLAY_ZONES) as OverlayZoneKey[]).map((key) => {
    const { label, box } = OVERLAY_ZONES[key];
    const x = Math.round(box[0] * w);
    const y = Math.round(box[1] * h);
    const zw = Math.max(1, Math.round(box[2] * w));
    const zh = Math.max(1, Math.round(box[3] * h));
    const { data } = ctx.getImageData(x, y, zw, zh);

    const lums: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      lums.push(relativeLuminance([data[i], data[i + 1], data[i + 2]]));
    }
    const mean = lums.reduce((a, b) => a + b, 0) / lums.length;
    const variance = lums.reduce((a, b) => a + (b - mean) ** 2, 0) / lums.length;
    const busyness = Math.min(1, Math.sqrt(variance) * 2);

    const perColor = Object.fromEntries(
      (Object.keys(colorLum) as TextColorKey[]).map((k) => [k, contrastRatio(colorLum[k], mean)]),
    ) as Record<TextColorKey, number>;

    let bestColor: TextColorKey = "white";
    for (const k of Object.keys(perColor) as TextColorKey[]) {
      if (perColor[k] > perColor[bestColor]) bestColor = k;
    }
    const contrast = perColor[bestColor];
    // 21:1 is the ceiling. Clutter is penalized because busy patches swallow text.
    const contrastScore = Math.min(1, contrast / 7);
    const clutterScore = Math.max(0, 1 - busyness / 0.45);
    const score = Math.round((contrastScore * 0.7 + clutterScore * 0.3) * 100);

    return { key, label, luminance: mean, busyness, bestColor, contrast, perColor, score };
  });

  const ranked = [...zones].sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const current = currentZone ? zones.find((z) => z.key === currentZone) : undefined;
  const currentContrast = current ? current.perColor[currentColor] : undefined;

  const issues: string[] = [];
  const suggestions: string[] = [];

  if (current && currentContrast !== undefined) {
    if (currentContrast < MIN_CONTRAST) {
      issues.push(
        `${current.label} gives only ${currentContrast.toFixed(1)} to 1 contrast with ${TEXT_COLORS[currentColor].label.toLowerCase()}. Text will disappear on a phone.`,
      );
    } else if (currentContrast < GOOD_CONTRAST) {
      issues.push(
        `${current.label} is borderline at ${currentContrast.toFixed(1)} to 1. Aim for ${GOOD_CONTRAST} to 1 or better.`,
      );
    }
    if (current.busyness > MAX_BUSYNESS) {
      issues.push(`${current.label} is visually busy, so text edges get lost. Add a solid color block behind the words.`);
    }
    if (current.bestColor !== currentColor && current.perColor[current.bestColor] > currentContrast + 0.6) {
      suggestions.push(
        `Keep the text in ${current.label} but switch to ${TEXT_COLORS[current.bestColor].label.toLowerCase()} for ${current.perColor[current.bestColor].toFixed(1)} to 1 contrast.`,
      );
    }
    if (best.key !== current.key && best.score > current.score + 8) {
      suggestions.push(
        `Move the text to ${best.label} with ${TEXT_COLORS[best.bestColor].label.toLowerCase()} for ${best.contrast.toFixed(1)} to 1 contrast.`,
      );
    }
  } else {
    suggestions.push(
      `Place the text in ${best.label} with ${TEXT_COLORS[best.bestColor].label.toLowerCase()} for ${best.contrast.toFixed(1)} to 1 contrast.`,
    );
  }

  const passes = Boolean(
    current &&
      currentContrast !== undefined &&
      currentContrast >= GOOD_CONTRAST &&
      current.busyness <= MAX_BUSYNESS,
  );

  return { zones: ranked, best, passes, current, currentColor, currentContrast, issues, suggestions };
}
