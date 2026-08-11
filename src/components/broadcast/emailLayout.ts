// Shared branded wrapper for plain-text campaign copy.
// Used by the campaign builder and the template preview gallery so thumbnails
// match exactly what gets saved.
export function wrapPlainText(body: string, subject: string) {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#1f2937">${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
  return `<div style="background:#f4f6fa;padding:24px 0"><div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif">
  <div style="background:#0f1b3d;padding:22px 28px"><span style="color:#f0d78c;font-size:13px;letter-spacing:.14em;text-transform:uppercase">Coach Lyman</span>
  <h1 style="margin:8px 0 0;color:#ffffff;font-size:23px;line-height:1.3">${subject || "Your update"}</h1></div>
  <div style="padding:28px">${paragraphs}</div>
  <div style="padding:18px 28px;background:#f4f6fa;color:#64748b;font-size:12px">Dr. Lyman Montgomery · coachlyman.com</div>
</div></div>`;
}
