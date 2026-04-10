import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, staticFile, Video, Img } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import { loadFont } from "@remotion/google-fonts/Sora";
import { loadFont as loadBodyFont } from "@remotion/google-fonts/Manrope";

const { fontFamily: headingFont } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });
const { fontFamily: bodyFont } = loadBodyFont("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });

const TEAL = "#0d9488";
const DARK = "#0a1628";
const WHITE = "#f0f4f8";
const GOLD = "#f0d78c";

const clips = [
  "prism-vsl-clip-1-hook.mp4",
  "prism-vsl-clip-2-problem.mp4",
  "prism-vsl-clip-3-agitate.mp4",
  "prism-vsl-clip-4-solution.mp4",
  "prism-vsl-clip-5-features.mp4",
  "prism-vsl-clip-6-cta.mp4",
];

const sections = [
  { headline: "How many apps do you use\njust to manage your money?", sub: "" },
  { headline: "The more tools you use,\nthe less clarity you have.", sub: "Missing subscriptions · Overpaying bills · Tax surprises" },
  { headline: "You don't need another tracker.", sub: "You need a financial control center." },
  { headline: "Prism — Your All-In-One\nFinancial Command Center", sub: "Zero-sum budget · Subscription detection · Cash flow forecasting" },
  { headline: "Spending Alerts · Bill Negotiation\nCredit Scanning · Tax Readiness", sub: "Like having a financial advisor, bookkeeper, and budget coach in one app." },
  { headline: "Take Control with Prism", sub: "Start your free trial today." },
];

function TextOverlay({ headline, sub, index }: { headline: string; sub: string; index: number }) {
  const frame = useCurrentFrame();
  const titleY = interpolate(frame, [10, 35], [60, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const titleOp = interpolate(frame, [10, 30], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const subOp = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const subY = interpolate(frame, [30, 50], [30, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const isLast = index === 5;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 80px 100px 80px" }}>
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: "60%",
        background: "linear-gradient(to top, rgba(10,22,40,0.92) 0%, rgba(10,22,40,0.6) 50%, transparent 100%)",
      }} />
      <div style={{ position: "relative", zIndex: 2 }}>
        <h1 style={{
          fontFamily: headingFont, fontWeight: 800, fontSize: isLast ? 72 : 58,
          color: WHITE, lineHeight: 1.15, whiteSpace: "pre-line",
          transform: `translateY(${titleY}px)`, opacity: titleOp,
          textShadow: "0 4px 30px rgba(0,0,0,0.6)",
        }}>
          {headline}
        </h1>
        {sub && (
          <p style={{
            fontFamily: bodyFont, fontWeight: 500, fontSize: 28, color: GOLD,
            marginTop: 16, opacity: subOp, transform: `translateY(${subY}px)`,
            textShadow: "0 2px 20px rgba(0,0,0,0.5)",
          }}>
            {sub}
          </p>
        )}
      </div>
    </AbsoluteFill>
  );
}

function VideoScene({ clipFile, headline, sub, index }: { clipFile: string; headline: string; sub: string; index: number }) {
  return (
    <AbsoluteFill>
      <Video
        src={staticFile(`images/${clipFile}`)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        volume={0}
        loop
      />
      <TextOverlay headline={headline} sub={sub} index={index} />
    </AbsoluteFill>
  );
}

export const PrismVSL: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // ~174s narration → 6 scenes, weighted by script section lengths
  // Hook: 0-20s, Problem: 20-55s, Agitate: 55-80s, Solution: 80-115s, Features: 115-155s, CTA: 155-174s
  const sceneDurations = [600, 1050, 750, 1050, 1200, 570]; // frames at 30fps
  const TRANS = 20;

  const logoOp = interpolate(frame, [0, 30], [0, 0.9], { extrapolateRight: "clamp" });
  const barWidth = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: "clamp" });

  const transitionDefs = [
    fade(), wipe({ direction: "from-left" }), fade(), slide({ direction: "from-right" }), fade(),
  ];

  const elements: React.ReactNode[] = [];
  for (let i = 0; i < clips.length; i++) {
    elements.push(
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={sceneDurations[i]}>
        <VideoScene clipFile={clips[i]} headline={sections[i].headline} sub={sections[i].sub} index={i} />
      </TransitionSeries.Sequence>
    );
    if (i < clips.length - 1) {
      elements.push(
        <TransitionSeries.Transition
          key={`t${i}`}
          presentation={transitionDefs[i]}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: TRANS })}
        />
      );
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: DARK }}>
      <TransitionSeries>{elements}</TransitionSeries>

      {/* Logo watermark */}
      <div style={{
        position: "absolute", top: 40, left: 50, display: "flex",
        alignItems: "center", gap: 12, opacity: logoOp, zIndex: 10,
      }}>
        <Img src={staticFile("images/prism-logo.png")} style={{ width: 40, height: 40 }} />
        <span style={{ fontFamily: headingFont, fontWeight: 700, fontSize: 22, color: WHITE, letterSpacing: 1 }}>
          PRISM
        </span>
      </div>

      {/* Progress bar */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, height: 4,
        width: `${barWidth}%`, background: `linear-gradient(90deg, ${TEAL}, ${TEAL}88)`,
        zIndex: 10,
      }} />
    </AbsoluteFill>
  );
};
