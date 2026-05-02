// Renders a PDF File to JPEG blobs (one per page) using pdfjs-dist.
import * as pdfjsLib from "pdfjs-dist";
// Worker URL via Vite's ?url import
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore - vite query suffix
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export interface RenderedPage {
  pageNumber: number;
  blob: Blob;
  width: number;
  height: number;
}

export async function renderPdfToImages(
  file: File,
  opts: { scale?: number; quality?: number; onProgress?: (done: number, total: number) => void } = {}
): Promise<RenderedPage[]> {
  const scale = opts.scale ?? 2;
  const quality = opts.quality ?? 0.85;
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: RenderedPage[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");

    await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;

    const blob: Blob = await new Promise((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
        "image/jpeg",
        quality
      )
    );

    pages.push({ pageNumber: i, blob, width: viewport.width, height: viewport.height });
    opts.onProgress?.(i, pdf.numPages);
    canvas.width = 0;
    canvas.height = 0;
  }

  return pages;
}
