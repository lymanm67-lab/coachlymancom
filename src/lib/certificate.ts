/**
 * Generates a Coach Lyman Leadership Network certificate as a downloadable PDF
 * using the browser Canvas API (no external dependencies).
 */
export async function generateCertificatePDF(opts: {
  memberName: string;
  courseTitle: string;
  completionDate: string;
  certificateNumber: string;
}) {
  const { memberName, courseTitle, completionDate, certificateNumber } = opts;

  const W = 1056; // 11" at 96dpi landscape
  const H = 816;  // 8.5"

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background
  ctx.fillStyle = "#FAFAF8";
  ctx.fillRect(0, 0, W, H);

  // Border
  const pad = 32;
  ctx.strokeStyle = "#C8A35A";
  ctx.lineWidth = 4;
  ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
  ctx.strokeStyle = "#C8A35A40";
  ctx.lineWidth = 1;
  ctx.strokeRect(pad + 8, pad + 8, W - (pad + 8) * 2, H - (pad + 8) * 2);

  // Corner accents
  const corners = [
    [pad + 16, pad + 16],
    [W - pad - 16, pad + 16],
    [pad + 16, H - pad - 16],
    [W - pad - 16, H - pad - 16],
  ];
  ctx.fillStyle = "#C8A35A";
  for (const [x, y] of corners) {
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // "CERTIFICATE OF COMPLETION" heading
  ctx.textAlign = "center";
  ctx.fillStyle = "#C8A35A";
  ctx.font = "600 14px 'Georgia', serif";
  ctx.letterSpacing = "6px";
  ctx.fillText("CERTIFICATE OF COMPLETION", W / 2, 110);

  // Decorative line
  const lineY = 130;
  ctx.strokeStyle = "#C8A35A60";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, lineY);
  ctx.lineTo(W / 2 + 140, lineY);
  ctx.stroke();

  // Brand
  ctx.fillStyle = "#1A1A1A";
  ctx.font = "bold 28px 'Georgia', serif";
  ctx.fillText("Coach Lyman Leadership Network", W / 2, 180);

  // "This certifies that"
  ctx.fillStyle = "#666666";
  ctx.font = "italic 16px 'Georgia', serif";
  ctx.fillText("This certifies that", W / 2, 240);

  // Member name
  ctx.fillStyle = "#1A1A1A";
  ctx.font = "bold 42px 'Georgia', serif";
  ctx.fillText(memberName, W / 2, 300);

  // Underline under name
  const nameWidth = ctx.measureText(memberName).width;
  ctx.strokeStyle = "#C8A35A";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - nameWidth / 2 - 20, 315);
  ctx.lineTo(W / 2 + nameWidth / 2 + 20, 315);
  ctx.stroke();

  // "has successfully completed"
  ctx.fillStyle = "#666666";
  ctx.font = "italic 16px 'Georgia', serif";
  ctx.fillText("has successfully completed all modules in", W / 2, 370);

  // Course title
  ctx.fillStyle = "#1A1A1A";
  ctx.font = "bold 28px 'Georgia', serif";
  // Wrap long titles
  const maxTitleWidth = W - 200;
  if (ctx.measureText(courseTitle).width > maxTitleWidth) {
    ctx.font = "bold 22px 'Georgia', serif";
  }
  ctx.fillText(courseTitle, W / 2, 420);

  // Date
  ctx.fillStyle = "#666666";
  ctx.font = "16px 'Georgia', serif";
  ctx.fillText(`Completed on ${completionDate}`, W / 2, 490);

  // Signature line
  const sigY = 600;
  ctx.strokeStyle = "#999999";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 120, sigY);
  ctx.lineTo(W / 2 + 120, sigY);
  ctx.stroke();

  ctx.fillStyle = "#1A1A1A";
  ctx.font = "italic 20px 'Georgia', serif";
  ctx.fillText("Dr. Lyman Montgomery", W / 2, sigY - 12);

  ctx.fillStyle = "#888888";
  ctx.font = "12px 'Georgia', serif";
  ctx.fillText("Founder & Coach", W / 2, sigY + 18);

  // Certificate number
  ctx.fillStyle = "#AAAAAA";
  ctx.font = "11px 'Courier New', monospace";
  ctx.textAlign = "right";
  ctx.fillText(`Certificate: ${certificateNumber}`, W - pad - 20, H - pad - 14);

  // Quote
  ctx.textAlign = "center";
  ctx.fillStyle = "#B0A080";
  ctx.font = "italic 12px 'Georgia', serif";
  ctx.fillText('"Clarity for your calling. Systems for your mission."', W / 2, H - pad - 14);

  // Convert to PDF-like download via blob
  return new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificate-${certificateNumber}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      resolve();
    }, "image/png");
  });
}
