import { jsPDF } from "jspdf";

/** An agenda row that may carry a post-meeting summary in `notes`. */
export type EbnSummarySource = {
  title: string;
  meeting_date: string;
  notes?: string | null;
  recording_title?: string | null;
  recording_url?: string | null;
  zoom_url?: string | null;
};

export type SummaryBlock =
  | { type: "heading"; text: string }
  | { type: "bullet"; text: string }
  | { type: "text"; text: string };

/** A summary exists only when the agenda row actually holds notes text. */
export const hasSummary = (a?: EbnSummarySource | null) =>
  Boolean(a && String(a.notes ?? "").trim().length > 0);

/** ebn-meeting-summary-2026-11-11.pdf */
export const summaryFileName = (a: EbnSummarySource) =>
  `ebn-meeting-summary-${String(a.meeting_date).slice(0, 10)}.pdf`;

/**
 * Turns the plain-text notes into sections so the PDF reads like the page:
 * ALL CAPS lines become headings, bullet lines stay bullets, everything else
 * is a paragraph. Blank lines only add spacing.
 */
export function summaryBlocks(notes: string): SummaryBlock[] {
  const blocks: SummaryBlock[] = [];
  for (const raw of String(notes ?? "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^[A-Z0-9][A-Z0-9 ,'&()/.:-]*$/.test(line) && /[A-Z]{2}/.test(line) && line.length <= 60) {
      blocks.push({ type: "heading", text: line });
    } else if (/^[•\-*]/.test(line)) {
      blocks.push({ type: "bullet", text: line.replace(/^[•\-*]\s*/, "") });
    } else {
      blocks.push({ type: "text", text: line });
    }
  }
  return blocks;
}

const NAVY: [number, number, number] = [15, 26, 22];
const GOLD: [number, number, number] = [212, 175, 55];
const INK: [number, number, number] = [32, 38, 34];
const MUTED: [number, number, number] = [110, 118, 112];
const MARGIN = 56;
const FOOTER_H = 46;

const longDate = (d: string) =>
  new Date(String(d).slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

/** Builds the branded summary PDF and hands it to the browser as a download. */
export function downloadEbnSummaryPdf(a: EbnSummarySource) {
  if (!hasSummary(a)) return false;
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const bodyW = pageW - MARGIN * 2;
  let y = MARGIN;

  const footer = () => {
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.8);
    doc.line(MARGIN, pageH - FOOTER_H, pageW - MARGIN, pageH - FOOTER_H);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text("Akron-Canton EBN Affiliate  •  Ebony Bobcat Network  •  akroncantonbobcats.com  •  ebnakroncanton@gmail.com", MARGIN, pageH - FOOTER_H + 16);
    doc.text(`Page ${doc.getNumberOfPages()}`, pageW - MARGIN, pageH - FOOTER_H + 16, { align: "right" });
  };

  const newPage = () => {
    footer();
    doc.addPage();
    y = MARGIN;
  };

  const need = (h: number) => {
    if (y + h > pageH - FOOTER_H) newPage();
  };

  // Title block.
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...GOLD);
  doc.text("MEETING RECORDING SUMMARY", MARGIN, y);
  y += 22;

  doc.setFontSize(19);
  doc.setTextColor(...NAVY);
  const titleLines = doc.splitTextToSize(a.title, bodyW) as string[];
  need(titleLines.length * 24 + 10);
  doc.text(titleLines, MARGIN, y);
  y += titleLines.length * 24;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  const sub = `${longDate(a.meeting_date)}  •  ${a.recording_title || a.title}`;
  const subLines = doc.splitTextToSize(sub, bodyW) as string[];
  doc.text(subLines, MARGIN, y);
  y += subLines.length * 14 + 8;

  if (a.recording_url) {
    doc.setFontSize(9);
    const rec = `Recording: ${a.recording_url}`;
    const recLines = doc.splitTextToSize(rec, bodyW) as string[];
    doc.text(recLines, MARGIN, y);
    y += recLines.length * 12 + 6;
  }

  doc.setDrawColor(...GOLD);
  doc.setLineWidth(1.2);
  doc.line(MARGIN, y, pageW - MARGIN, y);
  y += 20;

  // Body.
  for (const block of summaryBlocks(String(a.notes))) {
    if (block.type === "heading") {
      need(34);
      y += 8;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11.5);
      doc.setTextColor(...GOLD);
      doc.text(block.text, MARGIN, y);
      y += 16;
      continue;
    }
    doc.setFont("helvetica", block.type === "bullet" ? "normal" : "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(...INK);
    const indent = block.type === "bullet" ? 14 : 0;
    const lines = doc.splitTextToSize(block.text, bodyW - indent) as string[];
    const lineH = 15;
    for (const line of lines) {
      need(lineH);
      if (line === lines[0] && block.type === "bullet") {
        doc.setTextColor(...GOLD);
        doc.text("•", MARGIN, y);
        doc.setTextColor(...INK);
      }
      doc.text(line, MARGIN + indent, y);
      y += lineH;
    }
    y += 6;
  }

  footer();

  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = summaryFileName(a);
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return true;
}
