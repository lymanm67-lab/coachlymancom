import { Composition } from "remotion";
import { PrismVSL } from "./MainVideo";

// 6 clips × ~8s effective each + transitions = ~45s total at 30fps
export const RemotionRoot = () => (
  <Composition
    id="main"
    component={PrismVSL}
    durationInFrames={1350}
    fps={30}
    width={1920}
    height={1080}
  />
);
