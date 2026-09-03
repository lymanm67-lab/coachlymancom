import jsPDF from "jspdf";

/**
 * Renders the AI generated Eiteljorg engagement report markdown into a
 * branded, multi page PDF. Handles headings, bullets, numbered lists,
 * bold inline text and simple markdown tables.
 */
export function generateEiteljorgReportPdf(markdown: string, fileName?: string, heading?: string) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 56;
  const contentW = pageW - margin * 2;

  const navy = [26, 34, 56] as const;
  const gold = [186, 148, 62] as const;
  const body = [40, 44, 54] as const;
  const muted = [110, 116, 130] as const;

  let y = 0;
  let page = 0;

  const footer = () => {
    // Preserve the caller's typography so text continuing onto the next page
    // does not inherit the small grey footer style.
    const prevFont = doc.getFont();
    const prevSize = doc.getFontSize();
    const prevColor = doc.getTextColor();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(muted[0], muted[1], muted[2]);
    doc.text("Dr. Lyman Montgomery, Ph.D.  |  www.coachlyman.com", margin, pageH - 28);
    doc.text(String(page), pageW - margin, pageH - 28, { align: "right" });
    doc.setFont(prevFont.fontName, prevFont.fontStyle);
    doc.setFontSize(prevSize);
    doc.setTextColor(prevColor);
  };


  const newPage = (first = false) => {
    if (!first) {
      footer();
      doc.addPage();
    }
    page += 1;
    y = margin;
  };

  const ensure = (h: number) => {
    if (y + h > pageH - 60) newPage();
  };

  const strip = (s: string) =>
    s
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/\*(.+?)\*/g, "$1")
      .replace(/`(.+?)`/g, "$1")
      .replace(/\[(.+?)\]\(.+?\)/g, "$1")
      .replace(/[\u2013\u2014]/g, ", ")
      .trim();

  const writeLines = (text: string, size: number, style: "normal" | "bold", indent = 0, gap = 4) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, contentW - indent) as string[];
    const lh = size * 1.45;
    for (const line of lines) {
      ensure(lh);
      doc.text(line, margin + indent, y);
      y += lh;
    }
    y += gap;
  };

  // Cover band
  newPage(true);
  doc.setFillColor(navy[0], navy[1], navy[2]);
  doc.rect(0, 0, pageW, 132, "F");
  doc.setFillColor(gold[0], gold[1], gold[2]);
  doc.rect(0, 132, pageW, 4, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(heading || "Engagement Assessment Report", margin, 68, { maxWidth: contentW });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(215, 219, 228);
  doc.text(
    `Prepared by Dr. Lyman Montgomery, Ph.D.  |  ${new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })}`,
    margin,
    96,
  );
  y = 176;

  const lines = markdown.replace(/\r/g, "").split("\n");
  let tableBuffer: string[][] = [];

  const flushTable = () => {
    if (!tableBuffer.length) return;
    const rows = tableBuffer;
    tableBuffer = [];
    const cols = Math.max(...rows.map((r) => r.length));
    const colW = contentW / cols;
    doc.setFontSize(9);
    rows.forEach((row, i) => {
      const cellLines = row.map(
        (c) => doc.splitTextToSize(strip(c), colW - 12) as string[],
      );
      const rowH = Math.max(...cellLines.map((l) => l.length)) * 12 + 10;
      ensure(rowH);
      if (i === 0) {
        doc.setFillColor(navy[0], navy[1], navy[2]);
        doc.rect(margin, y - 10, contentW, rowH, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
      } else {
        if (i % 2 === 0) {
          doc.setFillColor(245, 246, 249);
          doc.rect(margin, y - 10, contentW, rowH, "F");
        }
        doc.setTextColor(body[0], body[1], body[2]);
        doc.setFont("helvetica", "normal");
      }
      cellLines.forEach((cl, ci) => {
        cl.forEach((t, li) => doc.text(t, margin + ci * colW + 6, y + li * 12));
      });
      y += rowH;
    });
    y += 10;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();

    if (/^\s*\|/.test(line)) {
      if (/^\s*\|[\s|:-]+\|?\s*$/.test(line)) continue; // separator row
      tableBuffer.push(line.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|"));
      continue;
    }
    flushTable();

    if (!line.trim()) {
      y += 6;
      continue;
    }

    if (/^#\s+/.test(line)) {
      // The document title already lives on the cover band.
      continue;
    }
    if (/^##\s+/.test(line)) {
      ensure(56);
      y += 14;
      doc.setTextColor(navy[0], navy[1], navy[2]);
      writeLines(strip(line.replace(/^##\s+/, "")), 13, "bold", 0, 0);
      doc.setDrawColor(gold[0], gold[1], gold[2]);
      doc.setLineWidth(1.2);
      doc.line(margin, y - 4, margin + 70, y - 4);
      y += 12;
      continue;
    }
    if (/^###\s+/.test(line)) {
      doc.setTextColor(navy[0], navy[1], navy[2]);
      writeLines(strip(line.replace(/^###\s+/, "")), 11, "bold", 0, 3);
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      doc.setTextColor(body[0], body[1], body[2]);
      const text = strip(line.replace(/^\s*[-*]\s+/, ""));
      ensure(16);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(gold[0], gold[1], gold[2]);
      doc.text("\u2022", margin + 6, y);
      doc.setTextColor(body[0], body[1], body[2]);
      writeLines(text, 10, "normal", 20, 2);
      continue;
    }
    const num = line.match(/^\s*(\d+)\.\s+(.*)$/);
    if (num) {
      doc.setTextColor(body[0], body[1], body[2]);
      ensure(16);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(`${num[1]}.`, margin + 4, y);
      writeLines(strip(num[2]), 10, "normal", 24, 2);
      continue;
    }

    doc.setTextColor(body[0], body[1], body[2]);
    writeLines(strip(line), 10, "normal", 0, 6);
  }
  flushTable();
  footer();

  doc.save(fileName || "eiteljorg-engagement-report.pdf");
}
