/**
 * Deterministic thumbnail text overlay.
 *
 * Image models misspell and truncate lettering, so the hook text is drawn in a
 * canvas after generation instead. That guarantees correct spelling, full words,
 * safe placement and a measurable contrast block behind the text.
 */

import { OVERLAY_ZONES, TEXT_COLORS, type OverlayZoneKey, type TextColorKey } from "@/lib/thumbnailContrast";

export type OverlayOptions = {
  text: string;
  zone: OverlayZoneKey;
  color: TextColorKey;
  scrim: boolean;
};

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read the generated image to add the text"));
    img.src = url;
  });
}

function rgb([r, g, b]: [number, number, number]) {
  return `rgb(${r}, ${g}, ${b})`;
}

/** Splits the hook into balanced lines so it stays chunky and readable at phone size. */
function layoutLines(words: string[], maxLines: number) {
  if (words.length <= 1) return words;
  const lines = Math.min(maxLines, Math.max(2, Math.ceil(words.length / 2)));
  const perLine = Math.ceil(words.length / lines);
  const out: string[] = [];
  for (let i = 0; i < words.length; i += perLine) out.push(words.slice(i, i + perLine).join(" "));
  return out;
}

/**
 * Draws the hook text onto the image and returns a JPEG blob plus a preview URL.
 * Text is fitted inside the chosen safe zone, so it never covers the bottom
 * right duration badge and never runs off frame.
 */
export async function composeOverlay(imageUrl: string, opts: OverlayOptions): Promise<{ blob: Blob; url: string }> {
  const img = await loadImage(imageUrl);
  const w = img.naturalWidth || 1536;
  const h = img.naturalHeight || 864;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser");
  ctx.drawImage(img, 0, 0, w, h);

  const text = opts.text.trim().toUpperCase().replace(/\s+/g, " ");
  if (text) {
    const box = OVERLAY_ZONES[opts.zone].box;
    const zx = box[0] * w;
    const zy = box[1] * h;
    const zw = box[2] * w;
    const zh = box[3] * h;

    const words = text.split(" ");
    const lines = layoutLines(words, 3);

    // Fit the largest font size that keeps every line inside the zone.
    let size = Math.floor(zh / lines.length);
    const lineGap = 1.06;
    for (; size > 12; size -= 2) {
      ctx.font = `900 ${size}px "Plus Jakarta Sans", Arial Black, Arial, sans-serif`;
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
      if (widest <= zw && size * lineGap * lines.length <= zh) break;
    }
    ctx.font = `900 ${size}px "Plus Jakarta Sans", Arial Black, Arial, sans-serif`;

    const lineH = size * lineGap;
    const blockH = lineH * lines.length;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const startY = zy + (zh - blockH) / 2 + size * 0.82;
    const centerX = zx + zw / 2;

    if (opts.scrim) {
      const padX = size * 0.35;
      const padY = size * 0.25;
      const light = opts.color === "white" || opts.color === "yellow";
      ctx.fillStyle = light ? "rgba(8, 12, 24, 0.82)" : "rgba(255, 255, 255, 0.88)";
      ctx.fillRect(centerX - widest / 2 - padX, startY - size - padY, widest + padX * 2, blockH + padY * 2);
    }

    const fill = rgb(TEXT_COLORS[opts.color].rgb);
    const stroke = opts.color === "black" || opts.color === "yellow" ? "#0b1020" : opts.color === "navy" ? "#ffffff" : "#0b1020";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = size * 0.18;
    ctx.shadowOffsetY = size * 0.05;

    lines.forEach((line, i) => {
      const y = startY + i * lineH;
      ctx.lineWidth = Math.max(4, size * 0.14);
      ctx.strokeStyle = stroke;
      ctx.strokeText(line, centerX, y);
      ctx.fillStyle = fill;
      ctx.fillText(line, centerX, y);
    });
    ctx.shadowColor = "transparent";
  }

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode the thumbnail"))), "image/jpeg", 0.9),
  );
  return { blob, url: URL.createObjectURL(blob) };
}
