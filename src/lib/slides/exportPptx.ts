import type { Slide } from "./schema";
import { safeFilename } from "./schema";
import type { SlideTheme } from "./themes";

// 1920px canvas maps to 13.333in; px / 144 = inches.
const X = (px: number) => px / 144;
const PT = (px: number) => Math.round(px * 0.5 * 10) / 10; // 1920px slide => 960pt wide

async function toDataUrl(url: string): Promise<string | null> {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const b = await r.blob();
    return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result as string); fr.onerror = () => res(null); fr.readAsDataURL(b); });
  } catch { return null; }
}

export async function exportPptx(title: string, slides: Slide[], t: SlideTheme, imageUrls: Record<string, string>, onProgress?: (i: number) => void) {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = title;
  const missing: number[] = [];

  for (let i = 0; i < slides.length; i++) {
    onProgress?.(i);
    const s = slides[i] as any;
    const alt = s.layout === "title" || s.layout === "quote";
    const fg = alt ? t.textOnAlt : t.text;
    const muted = alt ? t.textOnAlt : t.muted;
    const sl = pptx.addSlide();
    sl.background = { color: alt ? t.bgAlt : t.bg };
    const H = { fontFace: t.pptHeading, color: fg, bold: true, fit: "shrink" as const, valign: "top" as const, margin: 0 };
    const B = { fontFace: t.pptBody, color: fg, valign: "top" as const, margin: 0 };
    const title = (y = 110, h = 200, size = 84) => sl.addText(s.title || "", { ...H, x: X(130), y: X(y), w: X(1660), h: X(h), fontSize: PT(size) });
    const bullets = (items: string[], x: number, y: number, w: number, h: number, size: number) =>
      items.length && sl.addText(items.map((b) => ({ text: b, options: { bullet: { code: "25B8" }, paraSpaceAfter: 14 } })), { ...B, x: X(x), y: X(y), w: X(w), h: X(h), fontSize: PT(size), fit: "shrink" });

    switch (s.layout) {
      case "title": {
        const imgUrl = s.image?.path ? imageUrls[s.image.path] : null;
        const imgData = imgUrl ? await toDataUrl(imgUrl) : null;
        const textW = imgData ? 1000 : 1600;
        sl.addShape(pptx.ShapeType.rect, { x: X(130), y: X(330), w: X(140), h: X(10), fill: { color: t.accent }, line: { color: t.accent } });
        sl.addText(s.title, { ...H, x: X(130), y: X(380), w: X(textW), h: X(300), fontSize: PT(112), valign: "bottom" });
        sl.addText(s.subtitle || "", { ...B, color: muted, x: X(130), y: X(710), w: X(Math.min(textW, 1400)), h: X(200), fontSize: PT(44) });
        if (imgData) sl.addImage({ data: imgData, x: X(1180), y: X(130), w: X(610), h: X(820), sizing: { type: "cover", w: X(610), h: X(820) }, altText: s.image?.alt || "" });
        else if (s.image?.path) missing.push(i + 1);
        break;
      }
      case "bullets": {
        const imgUrl = s.image?.path ? imageUrls[s.image.path] : null;
        const imgData = imgUrl ? await toDataUrl(imgUrl) : null;
        const listW = imgData ? 980 : 1660;
        title(); bullets(s.bullets, 130, 340, listW, 640, 42);
        if (imgData) sl.addImage({ data: imgData, x: X(1180), y: X(300), w: X(610), h: X(680), sizing: { type: "cover", w: X(610), h: X(680) }, altText: s.image?.alt || "" });
        else if (s.image?.path) missing.push(i + 1);
        break;
      }
      case "stat":
        sl.addText(s.title || "", { ...H, x: X(130), y: X(150), w: X(1660), h: X(110), fontSize: PT(60) });
        sl.addText(s.stat || "", { ...H, color: t.accent, x: X(130), y: X(290), w: X(1660), h: X(300), fontSize: PT(240) });
        sl.addText(s.statLabel || "", { ...B, bold: true, x: X(130), y: X(620), w: X(1660), h: X(110), fontSize: PT(48) });
        sl.addText(s.body || "", { ...B, color: muted, x: X(130), y: X(750), w: X(1400), h: X(220), fontSize: PT(34), fit: "shrink" });
        break;
      case "two_columns":
        title(110, 170);
        [["left", 130, t.accent], ["right", 990, t.accent2]].forEach(([side, x, c]) => {
          sl.addShape(pptx.ShapeType.rect, { x: X(x as number), y: X(330), w: X(800), h: X(650), fill: { color: t.card }, line: { color: t.card } });
          sl.addShape(pptx.ShapeType.rect, { x: X(x as number), y: X(330), w: X(800), h: X(8), fill: { color: c as string }, line: { color: c as string } });
          sl.addText(s[`${side}Title`] || "", { ...B, bold: true, x: X((x as number) + 48), y: X(380), w: X(700), h: X(80), fontSize: PT(44) });
          bullets(s[side as string], (x as number) + 48, 490, 700, 460, 36);
        });
        break;
      case "quote":
        sl.addText("\u201C", { ...H, color: t.accent, x: X(200), y: X(150), w: X(300), h: X(200), fontSize: PT(240) });
        sl.addText(s.quote || "", { ...H, bold: false, italic: true, x: X(200), y: X(330), w: X(1520), h: X(450), fontSize: PT(68) });
        sl.addText(s.attribution || "", { ...B, bold: true, color: t.accent, x: X(200), y: X(820), w: X(1520), h: X(80), fontSize: PT(34) });
        break;
      case "image_text": {
        sl.addText(s.title || "", { ...H, x: X(130), y: X(250), w: X(750), h: X(260), fontSize: PT(72), valign: "bottom" });
        sl.addText(s.body || "", { ...B, x: X(130), y: X(540), w: X(750), h: X(420), fontSize: PT(38), fit: "shrink" });
        const url = s.image?.path ? imageUrls[s.image.path] : null;
        const data = url ? await toDataUrl(url) : null;
        if (data) sl.addImage({ data, x: X(960), y: 0, w: X(960), h: X(1080), sizing: { type: "cover", w: X(960), h: X(1080) }, altText: s.image?.alt || "" });
        else { sl.addShape(pptx.ShapeType.rect, { x: X(960), y: 0, w: X(960), h: X(1080), fill: { color: t.card }, line: { color: t.card } }); if (s.image?.path) missing.push(i + 1); }
        break;
      }
      case "timeline": {
        title(110, 170);
        const items = s.items as { label: string; text: string }[];
        const n = Math.max(items.length, 1);
        const w = 1660 / n;
        sl.addShape(pptx.ShapeType.rect, { x: X(130), y: X(462), w: X(1660), h: X(6), fill: { color: t.accent2, transparency: 60 }, line: { color: t.accent2, transparency: 60 } });
        items.forEach((it, k) => {
          const x = 130 + k * w;
          sl.addShape(pptx.ShapeType.ellipse, { x: X(x), y: X(440), w: X(50), h: X(50), fill: { color: t.accent }, line: { color: t.accent } });
          sl.addText(it.label, { ...B, bold: true, color: t.accent, x: X(x), y: X(530), w: X(w - 40), h: X(70), fontSize: PT(36) });
          sl.addText(it.text, { ...B, x: X(x), y: X(610), w: X(w - 40), h: X(360), fontSize: PT(32), fit: "shrink" });
        });
        break;
      }
      case "questions":
        sl.addText("DISCUSSION", { ...B, bold: true, color: t.accent, charSpacing: 4, x: X(130), y: X(110), w: X(800), h: X(50), fontSize: PT(26) });
        title(180, 170);
        s.questions.length && sl.addText(s.questions.map((q: string) => ({ text: q, options: { bullet: { type: "number" }, paraSpaceAfter: 14 } })), { ...B, x: X(130), y: X(400), w: X(1660), h: X(580), fontSize: PT(40), fit: "shrink" });
        break;
    }
    if (s.notes) sl.addNotes(s.notes);
  }
  await pptx.writeFile({ fileName: `${safeFilename(title)}.pptx` });
  return { missingImages: missing };
}
