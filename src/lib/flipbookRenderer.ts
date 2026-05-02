// Renders a structured magazine JSON to JPEG page blobs using a hidden HTML/canvas pipeline.
// Returns the same RenderedPage shape as pdfToImages so the existing upload flow stays unchanged.

import type { RenderedPage } from "./pdfToImages";

export interface MagazinePage {
  type: "cover" | "toc" | "article" | "quote" | "cta" | "back";
  title?: string;
  subtitle?: string;
  body?: string;
  quote?: string;
  attribution?: string;
  bullets?: string[];
  cta_text?: string;
  cta_url?: string;
}

export interface MagazineDoc {
  title: string;
  subtitle?: string;
  pillar: "faith" | "compliance" | "coaching";
  pages: MagazinePage[];
}

const PILLAR_THEMES = {
  faith: { accent: "#f59e0b", bg: "#0b1426", fg: "#fafafa", muted: "#94a3b8" },
  compliance: { accent: "#14b8a6", bg: "#0b1f23", fg: "#fafafa", muted: "#94a3b8" },
  coaching: { accent: "#d4af37", bg: "#0b1426", fg: "#fafafa", muted: "#94a3b8" },
};

const PAGE_W = 1240; // ~A4 portrait at 150dpi
const PAGE_H = 1754;

function buildPageHtml(page: MagazinePage, theme: typeof PILLAR_THEMES.faith, doc: MagazineDoc, pageNum: number, totalPages: number): string {
  const base = `
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    width: ${PAGE_W}px;
    height: ${PAGE_H}px;
    background: ${theme.bg};
    color: ${theme.fg};
    box-sizing: border-box;
    padding: 96px 88px;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
  `;

  const footer = page.type === "cover" ? "" : `
    <div style="position:absolute;bottom:48px;left:88px;right:88px;display:flex;justify-content:space-between;font-size:18px;color:${theme.muted};">
      <span>${escapeHtml(doc.title)}</span>
      <span>${pageNum} / ${totalPages}</span>
    </div>
  `;

  switch (page.type) {
    case "cover":
      return `<div style="${base}background:linear-gradient(135deg, ${theme.bg} 0%, #000 100%);">
        <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
          <div style="width:120px;height:6px;background:${theme.accent};margin-bottom:48px;"></div>
          <div style="font-size:24px;color:${theme.accent};letter-spacing:8px;text-transform:uppercase;margin-bottom:32px;">Coach Lyman Magazine</div>
          <h1 style="font-size:96px;line-height:1.05;font-weight:800;margin:0 0 32px;">${escapeHtml(page.title || doc.title)}</h1>
          ${page.subtitle ? `<p style="font-size:32px;line-height:1.4;color:${theme.muted};margin:0;max-width:900px;">${escapeHtml(page.subtitle)}</p>` : ""}
        </div>
        <div style="font-size:18px;color:${theme.muted};">www.coachlyman.com</div>
      </div>`;

    case "toc": {
      const items = (page.bullets && page.bullets.length ? page.bullets : doc.pages.filter(p => p.type === "article" && p.title).map(p => p.title!));
      return `<div style="${base}">
        <div style="font-size:20px;color:${theme.accent};letter-spacing:6px;text-transform:uppercase;margin-bottom:24px;">Inside this issue</div>
        <h2 style="font-size:64px;font-weight:800;margin:0 0 64px;">${escapeHtml(page.title || "Contents")}</h2>
        <div style="display:flex;flex-direction:column;gap:28px;">
          ${items.map((it, i) => `
            <div style="display:flex;align-items:baseline;gap:24px;border-bottom:1px solid ${theme.muted}33;padding-bottom:16px;">
              <span style="font-size:28px;color:${theme.accent};font-weight:700;width:60px;">${String(i + 1).padStart(2, "0")}</span>
              <span style="font-size:32px;flex:1;">${escapeHtml(it)}</span>
            </div>
          `).join("")}
        </div>
        ${footer}
      </div>`;
    }

    case "quote":
      return `<div style="${base}justify-content:center;align-items:flex-start;">
        <div style="font-size:200px;line-height:1;color:${theme.accent};margin-bottom:-40px;">"</div>
        <p style="font-size:56px;line-height:1.3;font-weight:600;margin:0 0 48px;max-width:1000px;">${escapeHtml(page.quote || page.body || "")}</p>
        ${page.attribution ? `<div style="font-size:28px;color:${theme.muted};">${escapeHtml(page.attribution)}</div>` : ""}
        ${footer}
      </div>`;

    case "cta":
      return `<div style="${base}background:linear-gradient(135deg, ${theme.bg} 0%, #000 100%);justify-content:center;">
        <div style="width:120px;height:6px;background:${theme.accent};margin-bottom:48px;"></div>
        <h2 style="font-size:80px;line-height:1.1;font-weight:800;margin:0 0 32px;">${escapeHtml(page.title || "Ready to take the next step?")}</h2>
        ${page.body ? `<p style="font-size:30px;line-height:1.5;color:${theme.muted};margin:0 0 64px;max-width:1000px;">${escapeHtml(page.body)}</p>` : ""}
        <div style="display:inline-block;background:${theme.accent};color:#000;font-size:32px;font-weight:700;padding:28px 56px;border-radius:8px;align-self:flex-start;">${escapeHtml(page.cta_text || "Visit us today")}</div>
        ${page.cta_url ? `<div style="margin-top:32px;font-size:24px;color:${theme.muted};">${escapeHtml(page.cta_url)}</div>` : ""}
      </div>`;

    case "back":
      return `<div style="${base}background:${theme.bg};justify-content:center;align-items:center;text-align:center;">
        <div style="font-size:24px;color:${theme.accent};letter-spacing:8px;text-transform:uppercase;margin-bottom:32px;">Coach Lyman</div>
        <h2 style="font-size:64px;font-weight:800;margin:0 0 32px;">${escapeHtml(page.title || "Thank you for reading")}</h2>
        ${page.body ? `<p style="font-size:26px;line-height:1.5;color:${theme.muted};max-width:900px;">${escapeHtml(page.body)}</p>` : ""}
        <div style="margin-top:64px;font-size:20px;color:${theme.muted};">www.coachlyman.com</div>
      </div>`;

    case "article":
    default:
      return `<div style="${base}">
        <div style="font-size:18px;color:${theme.accent};letter-spacing:6px;text-transform:uppercase;margin-bottom:16px;">Feature</div>
        <h2 style="font-size:56px;line-height:1.15;font-weight:800;margin:0 0 32px;">${escapeHtml(page.title || "")}</h2>
        ${page.subtitle ? `<p style="font-size:26px;line-height:1.4;color:${theme.muted};margin:0 0 32px;">${escapeHtml(page.subtitle)}</p>` : ""}
        <div style="height:4px;width:80px;background:${theme.accent};margin-bottom:32px;"></div>
        ${page.body ? `<div style="font-size:24px;line-height:1.6;color:${theme.fg};white-space:pre-wrap;">${escapeHtml(page.body).replace(/\n\n/g, "</div><div style='font-size:24px;line-height:1.6;margin-top:16px;'>")}</div>` : ""}
        ${page.bullets && page.bullets.length ? `
          <div style="margin-top:40px;padding:32px;background:${theme.accent}11;border-left:4px solid ${theme.accent};">
            <div style="font-size:18px;color:${theme.accent};letter-spacing:4px;text-transform:uppercase;margin-bottom:16px;">Key Takeaways</div>
            ${page.bullets.map(b => `<div style="font-size:22px;line-height:1.5;margin-bottom:12px;display:flex;gap:16px;"><span style="color:${theme.accent};">▸</span><span>${escapeHtml(b)}</span></div>`).join("")}
          </div>
        ` : ""}
        ${footer}
      </div>`;
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function htmlToBlob(html: string): Promise<Blob> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PAGE_W}" height="${PAGE_H}">
    <foreignObject width="100%" height="100%">
      <div xmlns="http://www.w3.org/1999/xhtml">${html}</div>
    </foreignObject>
  </svg>`;
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("SVG image load failed"));
      img.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D unavailable");
    ctx.fillStyle = "#0b1426";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    ctx.drawImage(img, 0, 0, PAGE_W, PAGE_H);

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/jpeg", 0.88)
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function renderMagazineToImages(
  doc: MagazineDoc,
  onProgress?: (done: number, total: number) => void
): Promise<RenderedPage[]> {
  const theme = PILLAR_THEMES[doc.pillar] || PILLAR_THEMES.coaching;
  const pages: RenderedPage[] = [];
  for (let i = 0; i < doc.pages.length; i++) {
    const html = buildPageHtml(doc.pages[i], theme, doc, i + 1, doc.pages.length);
    const blob = await htmlToBlob(html);
    pages.push({ pageNumber: i + 1, blob, width: PAGE_W, height: PAGE_H });
    onProgress?.(i + 1, doc.pages.length);
  }
  return pages;
}
