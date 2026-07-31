import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";
import { EBNNewsletterVideo } from "./ebn/EBNNewsletterVideo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="main"
      component={MainVideo}
      durationInFrames={1830}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ebn"
      component={EBNNewsletterVideo}
      durationInFrames={1800}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
