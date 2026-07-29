import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { CREAM, AMBER, TEAL } from "../theme";

const BONUSES = [
  "Digital I WILL workbook the day you reserve",
  "Invitation to the November launch call",
  "First access to bulk pricing for teams",
];

export const Scene6CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 200 } });
  const inAt = (d: number) =>
    interpolate(frame, [d, d + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = interpolate(Math.sin(frame / 14), [-1, 1], [0.98, 1.02]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <div
        style={{
          fontSize: 26,
          letterSpacing: 9,
          fontWeight: 700,
          color: TEAL,
          opacity: sp,
        }}
      >
        COMING NOVEMBER 2026
      </div>
      <div
        style={{
          marginTop: 26,
          fontSize: 110,
          fontWeight: 800,
          color: CREAM,
          letterSpacing: -4,
          opacity: inAt(14),
          transform: `translateY(${interpolate(inAt(14), [0, 1], [40, 0])}px)`,
        }}
      >
        Reserve your copy
      </div>

      <div style={{ marginTop: 44, display: "flex", gap: 24, opacity: inAt(40) }}>
        {BONUSES.map((b, i) => (
          <div
            key={b}
            style={{
              width: 400,
              padding: "26px 28px",
              borderRadius: 20,
              border: `1px solid ${i === 1 ? TEAL : AMBER}55`,
              background: "rgba(255,255,255,0.04)",
              fontSize: 30,
              color: `${CREAM}dd`,
              lineHeight: 1.35,
              transform: `translateY(${interpolate(inAt(40 + i * 10), [0, 1], [30, 0])}px)`,
            }}
          >
            {b}
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 60,
          padding: "26px 62px",
          borderRadius: 999,
          background: `linear-gradient(90deg, ${AMBER}, #E08A0B)`,
          color: "#1A1206",
          fontSize: 42,
          fontWeight: 800,
          opacity: inAt(78),
          transform: `scale(${pulse})`,
        }}
      >
        Pre-order for $20
      </div>
      <div style={{ marginTop: 26, fontSize: 34, color: `${CREAM}99`, opacity: inAt(96) }}>
        coachlyman.com/preorder
      </div>
    </AbsoluteFill>
  );
};
