/** Turn visitor-typed text into plain text before it goes into an HTML email. */
export function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string),
  );
}

/** Single-line plain text for subjects and SMS (no line breaks, trimmed, capped). */
export function plainLine(value: unknown, max = 120): string {
  return String(value ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
}
