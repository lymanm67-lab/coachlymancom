import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate } from "remotion";

export const SceneBg: React.FC<{ src: string; duration: number; dim?: number }> = ({
  src,
  duration,
  dim = 0.72,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, duration], [1.06, 1.16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, 24], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <Img
        src={staticFile(`images/${src}`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(90deg, rgba(11,18,32,${dim + 0.18}) 0%, rgba(11,18,32,${dim}) 55%, rgba(11,18,32,${dim - 0.08}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
