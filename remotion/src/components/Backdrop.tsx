import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { NAVY, NAVY_2, AMBER, TEAL } from "../theme";

export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 40;
  const drift2 = Math.cos(frame / 120) * 60;

  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 90% at 20% 10%, ${NAVY_2} 0%, ${NAVY} 60%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          left: -200 + drift,
          top: -260 - drift2 * 0.4,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${AMBER}22 0%, transparent 65%)`,
          filter: "blur(20px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          right: -300 - drift,
          bottom: -380 + drift2 * 0.3,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${TEAL}1c 0%, transparent 65%)`,
          filter: "blur(20px)",
        }}
      />
      {/* horizon rule */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 140,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${AMBER}44, transparent)`,
          transform: `translateX(${interpolate(frame % 600, [0, 600], [-200, 200])}px)`,
        }}
      />
    </AbsoluteFill>
  );
};
