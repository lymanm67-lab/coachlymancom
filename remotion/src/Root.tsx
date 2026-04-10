import { Composition } from "remotion";
import { PrismVSL } from "./MainVideo";

// Total: sum of scene durations minus transition overlaps
// (600+1050+750+1050+1200+570) - (5*20) = 5220 - 100 = 5120 frames ≈ 170.7s
export const RemotionRoot = () => (
  <Composition
    id="main"
    component={PrismVSL}
    durationInFrames={5220}
    fps={30}
    width={1920}
    height={1080}
  />
);
