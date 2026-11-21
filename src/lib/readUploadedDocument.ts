// Turns an uploaded PDF, Word file, photo or text file into text and/or page photos for the AI reader.
import * as pdfjsLib from "pdfjs-dist";
import "./pdfToImages"; // sets the PDF worker
import { renderPdfToImages } from "./pdfToImages";

export interface ReadDocument { text: string; images: string[] }
const MAX_PAGES_AS_PHOTOS = 4;

const blobToDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(b); });

async function shrinkImage(file: Blob, max = 1800): Promise<string> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

export async function readUploadedDocument(file: File): Promise<ReadDocument> {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) {
    const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const c = await (await pdf.getPage(i)).getTextContent();
      text += c.items.map((it: any) => ("str" in it ? it.str : "")).join(" ") + "\n";
    }
    text = text.replace(/[ \t]+/g, " ").trim();
    if (text.length >= 300) return { text, images: [] };
    // Scanned PDF: send the first pages as photos instead.
    const pages = (await renderPdfToImages(file, { scale: 1.5, quality: 0.8 })).slice(0, MAX_PAGES_AS_PHOTOS);
    return { text, images: await Promise.all(pages.map((p) => shrinkImage(p.blob))) };
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { text: value.trim(), images: [] };
  }
  if (file.type.startsWith("image/")) return { text: "", images: [await shrinkImage(file)] };
  if (file.type.startsWith("text/") || name.endsWith(".txt") || name.endsWith(".md")) return { text: (await file.text()).trim(), images: [] };
  throw new Error("Use a PDF, Word (.docx), photo or text file. Older .doc files need to be saved as .docx first.");
}
