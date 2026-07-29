import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { CREAM, AMBER, TEAL } from "../theme";

export const Scene5Book: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 20, stiffness: 90 } });
  const float = Math.sin(frame / 40) * 12;
  const textIn = (d: number) =>
    interpolate(frame, [d, d + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 110,
        paddingLeft: 180,
        paddingRight: 180,
      }}
    >
      <div
        style={{
          transform: `translateY(${interpolate(sp, [0, 1], [90, 0]) + float}px) rotate(${interpolate(
            sp,
            [0, 1],
            [-8, -3]
          )}deg) scale(${interpolate(sp, [0, 1], [0.86, 1])})`,
          boxShadow: "0 60px 120px rgba(0,0,0,0.55)",
          borderRadius: 16,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <Img src={staticFile("images/cover.png")} style={{ width: 560, display: "block" }} />
      </div>

      <div style={{ maxWidth: 780 }}>
        <div
          style={{
            fontSize: 26,
            letterSpacing: 8,
            fontWeight: 700,
            color: TEAL,
            opacity: textIn(10),
          }}
        >
          THE NEW BOOK
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: 92,
            fontWeight: 800,
            color: CREAM,
            lineHeight: 1.02,
            letterSpacing: -3,
            opacity: textIn(24),
            transform: `translateY(${interpolate(textIn(24), [0, 1], [30, 0])}px)`,
          }}
        >
          From I CAN&apos;T
          <br />
          to I WILL
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 42,
            color: AMBER,
            fontWeight: 700,
            opacity: textIn(50),
          }}
        >
          Dr. Lyman A. Montgomery, III
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 38,
            color: `${CREAM}bb`,
            lineHeight: 1.4,
            opacity: textIn(70),
          }}
        >
          For the founder, the leader, and the caregiver who keeps everyone else
          moving and forgot to move themselves.
        </div>
      </div>
    </AbsoluteFill>
  );
};
