import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { CREAM, AMBER, TEAL } from "../theme";

export const Scene3Turn: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rise = spring({ frame, fps, config: { damping: 14, stiffness: 90, mass: 1.2 } });
  const y = interpolate(rise, [0, 1], [140, 0]);
  const letters = "I WILL.".split("");

  const kicker = interpolate(frame, [70, 100], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glow = interpolate(Math.sin(frame / 18), [-1, 1], [0.25, 0.6]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontSize: 26,
          letterSpacing: 10,
          color: TEAL,
          fontWeight: 700,
          marginBottom: 30,
          opacity: interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        THE DECISION THAT CHANGES EVERYTHING
      </div>
      <div style={{ display: "flex", overflow: "hidden" }}>
        {letters.map((ch, i) => {
          const sp = spring({
            frame: frame - i * 4,
            fps,
            config: { damping: 16, stiffness: 120 },
          });
          return (
            <span
              key={i}
              style={{
                fontSize: 260,
                fontWeight: 800,
                color: CREAM,
                letterSpacing: -8,
                lineHeight: 1,
                display: "inline-block",
                transform: `translateY(${interpolate(sp, [0, 1], [200, 0]) + y * 0.2}px)`,
                textShadow: `0 0 60px rgba(245,165,36,${glow})`,
              }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 40,
          fontSize: 40,
          color: `${CREAM}cc`,
          opacity: kicker,
          textAlign: "center",
          maxWidth: 1200,
        }}
      >
        Not a slogan. A five move system for the moment you want to quit.
      </div>
      <div
        style={{
          marginTop: 34,
          width: interpolate(frame, [80, 130], [0, 520], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          height: 6,
          borderRadius: 3,
          background: `linear-gradient(90deg, ${AMBER}, ${TEAL})`,
        }}
      />
    </AbsoluteFill>
  );
};
