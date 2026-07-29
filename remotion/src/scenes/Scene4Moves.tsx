import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from "remotion";
import { CREAM, AMBER, TEAL, NAVY_2 } from "../theme";

const MOVES = [
  { n: "01", title: "Intention", copy: "Name the outcome before you negotiate with the excuse." },
  { n: "02", title: "Worth", copy: "Price, ask, and stand in the number without flinching." },
  { n: "03", title: "Integrity", copy: "Close the gap between what you said and what you do." },
  { n: "04", title: "Learning", copy: "Turn every rejection into data, not identity." },
  { n: "05", title: "Leverage", copy: "Build systems so the win repeats without you present." },
];

const MoveCard: React.FC<{ move: (typeof MOVES)[number]; index: number }> = ({ move, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const out = interpolate(frame, [70, 88], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const accent = index % 2 === 0 ? AMBER : TEAL;

  return (
    <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 220, paddingRight: 220 }}>
      <div
        style={{
          opacity: sp * out,
          transform: `translateY(${interpolate(sp, [0, 1], [60, 0])}px)`,
          background: `${NAVY_2}cc`,
          border: `1px solid ${accent}55`,
          borderRadius: 28,
          padding: "56px 64px",
          maxWidth: 1400,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 28 }}>
          <span style={{ fontSize: 96, fontWeight: 800, color: accent, lineHeight: 1 }}>{move.n}</span>
          <span style={{ fontSize: 88, fontWeight: 800, color: CREAM, letterSpacing: -2 }}>
            {move.title}
          </span>
        </div>
        <div style={{ marginTop: 24, fontSize: 44, color: `${CREAM}bb`, lineHeight: 1.35 }}>
          {move.copy}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene4Moves: React.FC = () => {
  const frame = useCurrentFrame();
  const header = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 130,
          left: 220,
          fontSize: 28,
          letterSpacing: 9,
          fontWeight: 700,
          color: AMBER,
          opacity: header,
        }}
      >
        THE FIVE MOVES
      </div>
      {MOVES.map((m, i) => (
        <Sequence key={m.n} from={40 + i * 90} durationInFrames={95} layout="none">
          <MoveCard move={m} index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
