import pptxgen from "pptxgenjs";
import { POLL_TYPE_LABELS, getAudienceUrl } from "./livePoll";

interface Poll {
  id: string;
  question: string;
  type: keyof typeof POLL_TYPE_LABELS;
  options: { id: string; label: string }[];
}

interface ExportArgs {
  sessionTitle: string;
  joinCode: string;
  presenterUrlBase?: string; // e.g. https://www.coachlyman.com
  polls: Poll[];
}

const NAVY = "0F1B3D";
const NAVY_DEEP = "0A1228";
const AMBER = "F59E0B";
const WHITE = "FFFFFF";
const MUTED = "9CA3AF";

async function qrDataUrl(text: string): Promise<string> {
  // Use the public Google Chart QR endpoint via image fetch fallback to qrcode lib
  const mod = await import("qrcode");
  return await mod.toDataURL(text, { margin: 1, width: 512, color: { dark: "#0F1B3D", light: "#FFFFFF" } });
}

export async function exportPollsToPptx({ sessionTitle, joinCode, polls, presenterUrlBase }: ExportArgs): Promise<void> {
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
  pptx.title = sessionTitle;

  const audienceUrl = getAudienceUrl(joinCode);
  const audienceQr = await qrDataUrl(audienceUrl);

  // ── Cover slide ────────────────────────────────────────────────
  const cover = pptx.addSlide();
  cover.background = { color: NAVY_DEEP };
  cover.addText("LIVE AUDIENCE Q&A", {
    x: 0.6, y: 0.5, w: 12, h: 0.4,
    fontFace: "Calibri", fontSize: 14, bold: true, color: AMBER, charSpacing: 8,
  });
  cover.addText(sessionTitle, {
    x: 0.6, y: 1.0, w: 8, h: 1.6,
    fontFace: "Calibri", fontSize: 44, bold: true, color: WHITE,
  });
  cover.addText("Join from your phone:", {
    x: 0.6, y: 3.0, w: 8, h: 0.4,
    fontFace: "Calibri", fontSize: 18, color: MUTED,
  });
  cover.addText(audienceUrl, {
    x: 0.6, y: 3.4, w: 8, h: 0.5,
    fontFace: "Calibri", fontSize: 22, bold: true, color: WHITE,
  });
  cover.addText("Code", { x: 0.6, y: 4.2, w: 2, h: 0.3, fontFace: "Calibri", fontSize: 14, color: MUTED });
  cover.addText(joinCode, {
    x: 0.6, y: 4.5, w: 4, h: 1.2,
    fontFace: "Calibri", fontSize: 60, bold: true, color: AMBER,
  });
  cover.addImage({ data: audienceQr, x: 9.3, y: 1.2, w: 3.5, h: 3.5 });
  cover.addText("Scan to join", {
    x: 9.3, y: 4.8, w: 3.5, h: 0.4,
    fontFace: "Calibri", fontSize: 14, color: MUTED, align: "center",
  });

  // ── One slide per poll ─────────────────────────────────────────
  for (let i = 0; i < polls.length; i++) {
    const poll = polls[i];
    const slide = pptx.addSlide();
    slide.background = { color: NAVY };

    // Poll number + type label
    slide.addText(`POLL ${i + 1}  ·  ${POLL_TYPE_LABELS[poll.type] ?? poll.type}`, {
      x: 0.6, y: 0.4, w: 8, h: 0.4,
      fontFace: "Calibri", fontSize: 12, bold: true, color: AMBER, charSpacing: 6,
    });

    // Question
    slide.addText(poll.question || "(Untitled question)", {
      x: 0.6, y: 0.9, w: 8.4, h: 2.0,
      fontFace: "Calibri", fontSize: 32, bold: true, color: WHITE, valign: "top",
    });

    // Options preview (left side)
    if (poll.options?.length) {
      const optsText = poll.options
        .slice(0, 8)
        .map((o, idx) => `${String.fromCharCode(65 + idx)}.  ${o.label}`)
        .join("\n");
      slide.addText(optsText, {
        x: 0.6, y: 3.1, w: 8.4, h: 3.4,
        fontFace: "Calibri", fontSize: 18, color: WHITE, valign: "top",
        paraSpaceAfter: 8,
      });
    } else {
      slide.addText("Audience answers appear live on screen.", {
        x: 0.6, y: 3.1, w: 8.4, h: 0.5,
        fontFace: "Calibri", fontSize: 16, italic: true, color: MUTED,
      });
    }

    // Right rail: QR + code + live link
    slide.addShape(pptx.ShapeType.rect, {
      x: 9.6, y: 0.6, w: 3.2, h: 6.3,
      fill: { color: NAVY_DEEP }, line: { color: AMBER, width: 1 },
    });
    slide.addImage({ data: audienceQr, x: 9.85, y: 0.85, w: 2.7, h: 2.7 });
    slide.addText("Join code", {
      x: 9.6, y: 3.7, w: 3.2, h: 0.3,
      fontFace: "Calibri", fontSize: 11, color: MUTED, align: "center",
    });
    slide.addText(joinCode, {
      x: 9.6, y: 4.0, w: 3.2, h: 0.8,
      fontFace: "Calibri", fontSize: 36, bold: true, color: AMBER, align: "center",
    });
    slide.addText(audienceUrl, {
      x: 9.7, y: 4.9, w: 3.0, h: 0.4,
      fontFace: "Calibri", fontSize: 10, color: WHITE, align: "center",
      hyperlink: { url: audienceUrl, tooltip: "Open audience view" },
    });

    // Live results link (Web Viewer add-in friendly)
    if (presenterUrlBase) {
      const liveUrl = `${presenterUrlBase}/embed/poll/${poll.id}`;
      slide.addText("View live results ▸", {
        x: 9.7, y: 5.6, w: 3.0, h: 0.4,
        fontFace: "Calibri", fontSize: 12, bold: true, color: AMBER, align: "center",
        hyperlink: { url: liveUrl, tooltip: "Open live results in browser" },
      });
      slide.addText(
        "Tip: Insert PowerPoint Web Viewer add-in and paste this URL to show live results inside the slide.",
        {
          x: 9.7, y: 6.0, w: 3.0, h: 0.8,
          fontFace: "Calibri", fontSize: 8, italic: true, color: MUTED, align: "center",
        }
      );
    }
  }

  await pptx.writeFile({ fileName: `${sessionTitle.replace(/[^a-z0-9]+/gi, "-")}-live-polls.pptx` });
}
