import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { CREAM, AMBER } from "../theme";

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s = spring({ frame, fps, config: { damping: 200 } });
  const blur = interpolate(s, [0, 1], [26, 0]);
  const scale = interpolate(s, [0, 1], [1.14, 1]);
  const strike = interpolate(frame, [95, 135], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subOpacity = interpolate(frame, [130, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 160 }}>
      <div style={{ position: "relative", display: "inline-block", alignSelf: "flex-start" }}>
        <div
          style={{
            fontSize: 240,
            fontWeight: 800,
            color: CREAM,
            letterSpacing: -6,
            filter: `blur(${blur}px)`,
            transform: `scale(${scale})`,
            lineHeight: 1,
          }}
        >
          I CAN&apos;T.
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "52%",
            height: 12,
            width: `${strike * 100}%`,
            background: AMBER,
            borderRadius: 6,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 44,
          fontSize: 40,
          color: `${CREAM}cc`,
          opacity: subOpacity,
          maxWidth: 1100,
          lineHeight: 1.4,
        }}
      >
        Two words that have cost more careers, companies, and callings than any
        recession ever did.
      </div>
    </AbsoluteFill>
  );
};
