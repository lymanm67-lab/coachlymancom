export const PARTNER_BLOCK_KEY = "iwill_partner_block";
export const PARTNER_BLOCK_EVENT = "iwill-partner-block";

export interface PartnerBlock {
  name: string;
  angle: string;
  blurb: string;
  cta: string;
  url: string;
  offer: string;
}

function esc(s: string) {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderPartnerBlockHtml(p: PartnerBlock, accent: string) {
  if (!p?.angle) return "";
  const button = p.url
    ? `<a href="${esc(p.url)}" style="display:inline-block;background:${accent};color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:11px 20px;border-radius:8px;">${esc(p.cta || "Take a look")}</a>`
    : "";
  return `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:16px 18px;margin-top:8px;">
    <p style="margin:0 0 6px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#b45309;font-weight:700;">Vetted resource</p>
    <p style="margin:0 0 8px;font-size:16px;line-height:1.5;font-weight:700;color:#0f172a;">${esc(p.angle)}</p>
    ${p.blurb ? `<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#334155;">${esc(p.blurb)}</p>` : ""}
    <p style="margin:0 0 12px;font-size:12px;color:#64748b;">From ${esc(p.name)}${p.offer ? ` · ${esc(p.offer)}` : ""}</p>
    ${button}
  </div>`;
}
