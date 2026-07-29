import React from "react";
import { AbsoluteFill, Audio, Series, staticFile, useCurrentFrame, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
import { Backdrop } from "./components/Backdrop";
import { SceneBg } from "./components/SceneBg";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Cost } from "./scenes/Scene2Cost";
import { Scene3Turn } from "./scenes/Scene3Turn";
import { Scene4Moves } from "./scenes/Scene4Moves";
import { Scene5Book } from "./scenes/Scene5Book";
import { Scene6CTA } from "./scenes/Scene6CTA";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

const Fade: React.FC<{ duration: number; children: React.ReactNode }> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 14, duration - 16, duration],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const SCENES: { c: React.FC; d: number; vo: string; bg?: string; dim?: number }[] = [
  { c: Scene1Hook, d: 210, vo: "s1.mp3", bg: "scene1.jpg", dim: 0.68 },
  { c: Scene2Cost, d: 240, vo: "s2.mp3", bg: "scene2.jpg", dim: 0.7 },
  { c: Scene3Turn, d: 210, vo: "s3.mp3", bg: "scene3.jpg", dim: 0.74 },
  { c: Scene4Moves, d: 570, vo: "s4.mp3", bg: "scene4.jpg", dim: 0.8 },
  { c: Scene5Book, d: 330, vo: "s5.mp3" },
  { c: Scene6CTA, d: 270, vo: "s6.mp3" },
];

export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ fontFamily, backgroundColor: "#0B1220" }}>
      <Backdrop />
      <Series>
        {SCENES.map(({ c: C, d, vo, bg, dim }, i) => (
          <Series.Sequence key={i} durationInFrames={d}>
            <Fade duration={d}>
              {bg ? <SceneBg src={bg} duration={d} dim={dim} /> : null}
              <C />
            </Fade>
            <Audio src={staticFile(`images/${vo}`)} volume={1} />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
