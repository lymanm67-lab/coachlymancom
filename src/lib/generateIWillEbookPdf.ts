import { jsPDF } from "jspdf";

export interface IWillEbookChapter {
  number: number;
  cantLetter: string;
  cantWord: string;
  willLetter: string;
  willWord: string;
  subtitle: string;
  cantQuote: string;
  willQuote: string;
  storyOpener: string;
  storyTransformation: string;
  opening: string;
  cantBody: string[];
  shift: string;
  willBody: string[];
  reflection: string[];
  closing: string;
}

const MARGIN = 56;
const PAGE_W = 612; // letter
const PAGE_H = 792;
const BODY_W = PAGE_W - MARGIN * 2;

const NAVY: [number, number, number] = [15, 23, 42];
const GOLD: [number, number, number] = [212, 175, 55];
const SLATE: [number, number, number] = [71, 85, 105];
const LIGHT: [number, number, number] = [241, 245, 249];

export function downloadIWillEbookPdf(chapters: IWillEbookChapter[]) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  let y = 0;

  const newPage = () => {
    doc.addPage();
    y = MARGIN;
    // header rule
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(1.5);
    doc.line(MARGIN, y - 18, PAGE_W - MARGIN, y - 18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...SLATE);
    doc.text("FROM I CAN'T TO I WILL  |  DR. LYMAN A. MONTGOMERY", MARGIN, y - 26);
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > PAGE_H - MARGIN) newPage();
  };

  const paragraph = (text: string, size = 11, style: "normal" | "bold" | "italic" = "normal", color = NAVY, gapAfter = 10, lineH = 1.5) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, BODY_W) as string[];
    const h = lines.length * size * lineH;
    ensureSpace(h + gapAfter);
    doc.text(lines, MARGIN, y);
    y += h + gapAfter;
  };

  const heading = (text: string, size = 18, color = NAVY) => {
    ensureSpace(size * 2.4);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, BODY_W) as string[];
    doc.text(lines, MARGIN, y);
    y += lines.length * size * 1.25 + 8;
  };

  // ---------- Cover ----------
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, PAGE_H, "F");
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(3);
  doc.line(MARGIN + 20, 240, PAGE_W - MARGIN - 20, 240);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...GOLD);
  doc.text("A  FREE  6 - CHAPTER  GUIDE", PAGE_W / 2, 200, { align: "center" });

  doc.setFontSize(40);
  doc.setTextColor(255, 255, 255);
  doc.text("From I CAN'T", PAGE_W / 2, 300, { align: "center" });
  doc.text("to I WILL", PAGE_W / 2, 350, { align: "center" });

  doc.setFont("helvetica", "italic");
  doc.setFontSize(14);
  doc.setTextColor(226, 232, 240);
  doc.text("Breaking the Cycle of Excuses and Stepping into Empowered Leadership", PAGE_W / 2, 400, { align: "center", maxWidth: BODY_W });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...GOLD);
  doc.text("Dr. Lyman A. Montgomery", PAGE_W / 2, 640, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text("coachlyman.com", PAGE_W / 2, 662, { align: "center" });

  // ---------- TOC ----------
  newPage();
  heading("What's Inside", 22);
  y += 4;
  chapters.forEach((ch) => {
    ensureSpace(48);
    doc.setFillColor(...LIGHT);
    doc.roundedRect(MARGIN, y - 14, BODY_W, 40, 6, 6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...NAVY);
    doc.text(`Chapter ${ch.number}: ${ch.cantWord} to ${ch.willWord}`, MARGIN + 12, y + 2);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(...SLATE);
    doc.text(ch.subtitle, MARGIN + 12, y + 17);
    y += 52;
  });
  paragraph(
    "Read it in one sitting or one chapter at a time. Answer the reflection questions honestly. Then take one intentional step before you close this document.",
    11, "italic", SLATE, 0
  );

  // ---------- Chapters ----------
  chapters.forEach((ch) => {
    newPage();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...GOLD);
    doc.text(`CHAPTER ${ch.number}`, MARGIN, y);
    y += 24;
    heading(`${ch.cantWord} to ${ch.willWord}`, 24);
    paragraph(ch.subtitle, 12, "italic", SLATE, 16);

    // quote block
    ensureSpace(60);
    doc.setFillColor(...LIGHT);
    const q1 = doc.splitTextToSize(`"${ch.cantQuote}"  becomes  "${ch.willQuote}"`, BODY_W - 24) as string[];
    const qh = q1.length * 14 * 1.4 + 20;
    ensureSpace(qh);
    doc.roundedRect(MARGIN, y - 14, BODY_W, qh, 6, 6, "F");
    doc.setFont("helvetica", "italic");
    doc.setFontSize(14);
    doc.setTextColor(...NAVY);
    doc.text(q1, MARGIN + 12, y + 4);
    y += qh + 14;

    paragraph(ch.opening);

    heading(`The "${ch.cantWord}" Trap`, 14, SLATE);
    ch.cantBody.forEach((p) => paragraph(p));

    heading(`The Story: Before`, 13, SLATE);
    paragraph(ch.storyOpener, 10.5, "normal", NAVY);

    heading("The Shift", 14, SLATE);
    paragraph(ch.shift);

    heading(`The Story: After`, 13, SLATE);
    paragraph(ch.storyTransformation, 10.5, "normal", NAVY);

    heading(`Living the "${ch.willWord}" Life`, 14, SLATE);
    ch.willBody.forEach((p) => paragraph(p));

    heading("Reflection Questions", 14, SLATE);
    ch.reflection.forEach((q, i) => paragraph(`${i + 1}. ${q}`, 11, "normal", NAVY, 8));

    ensureSpace(60);
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(1);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += 18;
    paragraph(ch.closing, 12, "italic", NAVY, 0);
  });

  // ---------- Back page ----------
  newPage();
  y = PAGE_H / 2 - 60;
  paragraph("Ready to Break the Cycle?", 20, "bold", NAVY, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(...SLATE);
  doc.text(
    doc.splitTextToSize(
      "Work with Dr. Montgomery directly through coaching, membership, or a free strategy call.",
      BODY_W
    ) as string[],
    MARGIN,
    y
  );
  y += 50;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GOLD);
  doc.text("coachlyman.com", MARGIN, y);

  doc.save("From-I-CANT-to-I-WILL-Ebook.pdf");
}
