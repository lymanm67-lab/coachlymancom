import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Sequence } from "remotion";
import { CREAM, AMBER, TEAL } from "../theme";

const LINES = [
  "The raise you never asked for.",
  "The price you kept discounting.",
  "The call you rehearsed and never made.",
  "The idea somebody else shipped.",
];

const Line: React.FC<{ text: string; index: number }> = ({ text, index }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const x = interpolate(frame, [0, 22], [70, 0], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 28,
        opacity: o,
        transform: `translateX(${x}px)`,
        marginBottom: 34,
      }}
    >
      <div
        style={{
          width: 14,
          height: 14,
          borderRadius: 3,
          background: index % 2 === 0 ? AMBER : TEAL,
          transform: "rotate(45deg)",
        }}
      />
      <div style={{ fontSize: 58, fontWeight: 600, color: CREAM }}>{text}</div>
    </div>
  );
};

export const Scene2Cost: React.FC = () => {
  const frame = useCurrentFrame();
  const label = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 200, paddingRight: 160 }}>
      <div
        style={{
          fontSize: 26,
          letterSpacing: 8,
          color: AMBER,
          fontWeight: 700,
          opacity: label,
          marginBottom: 46,
        }}
      >
        WHAT IT COSTS YOU
      </div>
      {LINES.map((l, i) => (
        <Sequence key={l} from={24 + i * 30} layout="none">
          <Line text={l} index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
