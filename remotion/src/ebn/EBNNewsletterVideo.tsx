import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });

const GREEN = "#00694E";
const DEEP = "#04241C";
const CREAM = "#F5F1E6";

type Beat = {
  image: string;
  kicker: string;
  title: string;
  sub: string;
  from: number;
  duration: number;
  zoom: "in" | "out";
  align: "left" | "right";
  fit?: "cover" | "contain";
  companionImage?: string;
};

const BEATS: Beat[] = [
  {
    image: "ebn/01-president.jpg",
    kicker: "Ebony Bobcat Network",
    title: "Akron / Canton Affiliate",
    sub: "A note from your president, Dr. Lyman Montgomery",
    from: 0,
    duration: 250,
    zoom: "in",
    align: "left",
  },
  {
    image: "ebn/04-dads-flyer.jpg",
    kicker: "June 2026",
    title: "Dads of Distinction",
    sub: "Honoring fathers who lead by example",
    from: 250,
    duration: 130,
    zoom: "in",
    align: "left",
    fit: "contain",
    companionImage: "ebn/04-dads-group.jpg",
  },
  {
    image: "ebn/04-dads-group.jpg",
    kicker: "June 2026",
    title: "Our honorees",
    sub: "Russ Neal, Dr. George Ilodi, Adam Stephens, Dr. Lyman Montgomery",
    from: 380,
    duration: 130,
    zoom: "out",
    align: "left",
  },
  {
    image: "ebn/02-mixer.jpg",
    kicker: "July 2026",
    title: "Summer Alumni Mixer",
    sub: "Side by side with the Cleveland affiliate",
    from: 510,
    duration: 260,
    zoom: "in",
    align: "right",
  },
  {
    image: "ebn/03-cleanup.jpg",
    kicker: "April 2026",
    title: "Akron Neighborhood Cleanup",
    sub: "Keep Akron Beautiful and Ward 9",
    from: 770,
    duration: 250,
    zoom: "out",
    align: "left",
  },
  {
    image: "ebn/06-students.jpg",
    kicker: "New initiatives",
    title: "Presidents Circles and HBAR",
    sub: "Leadership continuity and scholarship impact",
    from: 1020,
    duration: 300,
    zoom: "in",
    align: "left",
  },
  {
    image: "ebn/05-bus.jpg",
    kicker: "September 25 to 27, 2026",
    title: "National Conference in Washington, DC",
    sub: "Charter bus departing Northeast Ohio",
    from: 1320,
    duration: 280,
    zoom: "out",
    align: "right",
  },
];

const CLOSE_FROM = 1600;
const CLOSE_DURATION = 200;

const KenBurns: React.FC<{ beat: Beat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, beat.duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale =
    beat.zoom === "in"
      ? interpolate(progress, [0, 1], [1.04, 1.18])
      : interpolate(progress, [0, 1], [1.18, 1.04]);
  const drift = interpolate(progress, [0, 1], beat.align === "right" ? [22, -22] : [-22, 22]);

  return (
    <AbsoluteFill style={{ backgroundColor: DEEP, overflow: "hidden" }}>
      {beat.fit === "contain" && (
        <AbsoluteFill>
          <Img
            src={staticFile(beat.image)}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(28px) brightness(0.45)", transform: "scale(1.15)" }}
          />
        </AbsoluteFill>
      )}
      {beat.fit === "contain" && beat.companionImage ? (
        <AbsoluteFill style={{ flexDirection: "row" }}>
          <Img
            src={staticFile(beat.companionImage)}
            style={{
              width: "52%",
              height: "100%",
              objectFit: "cover",
              filter: "brightness(1.28) contrast(1.05) saturate(1.05)",
              transform: `scale(${Math.min(scale, 1.1)}) translateX(${drift}px)`,
            }}
          />

          <Img
            src={staticFile(beat.image)}
            style={{
              width: "48%",
              height: "100%",
              objectFit: "contain",
              transform: `scale(${Math.min(scale, 1.04)})`,
            }}
          />
        </AbsoluteFill>
      ) : (
        <Img
          src={staticFile(beat.image)}
          style={{
            width: beat.fit === "contain" ? "62%" : "100%",
            height: "100%",
            marginLeft: beat.fit === "contain" ? "auto" : undefined,
            objectFit: beat.fit ?? "cover",
            transform: `scale(${beat.fit === "contain" ? Math.min(scale, 1.06) : scale}) translateX(${drift}px)`,
          }}
        />
      )}

      <AbsoluteFill
        style={{
          background:
            beat.companionImage
              ? "linear-gradient(90deg, rgba(4,36,28,0.62) 0%, rgba(4,36,28,0.22) 38%, rgba(4,36,28,0.0) 62%)"
              : beat.align === "right"
              ? "linear-gradient(270deg, rgba(4,36,28,0.92) 0%, rgba(4,36,28,0.55) 42%, rgba(4,36,28,0.05) 78%)"
              : "linear-gradient(90deg, rgba(4,36,28,0.92) 0%, rgba(4,36,28,0.55) 42%, rgba(4,36,28,0.05) 78%)",
        }}
      />
    </AbsoluteFill>

  );
};

const Caption: React.FC<{ beat: Beat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inSpring = spring({ frame, fps, config: { damping: 200 } });
  const y = interpolate(inSpring, [0, 1], [46, 0]);
  const opacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const out = interpolate(frame, [beat.duration - 20, beat.duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barWidth = interpolate(inSpring, [0, 1], [0, 96]);

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        padding: "0 132px 120px",
        justifyContent: "flex-end",
        alignItems: beat.align === "right" ? "flex-end" : "flex-start",
        textAlign: beat.align === "right" ? "right" : "left",
        opacity: opacity * out,
        transform: `translateY(${y}px)`,
      }}
    >
      <div style={{ maxWidth: 1080 }}>
        <div style={{ height: 6, width: barWidth, backgroundColor: CREAM, marginBottom: 26, marginLeft: beat.align === "right" ? "auto" : 0 }} />
        <div
          style={{
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: CREAM,
            opacity: 0.85,
            marginBottom: 14,
          }}
        >
          {beat.kicker}
        </div>
        <div style={{ fontSize: 92, fontWeight: 800, lineHeight: 1.02, color: "#FFFFFF", marginBottom: 18 }}>
          {beat.title}
        </div>
        <div style={{ fontSize: 34, fontWeight: 500, lineHeight: 1.35, color: CREAM, opacity: 0.9 }}>
          {beat.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 200 } });
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const glow = 0.4 + 0.12 * Math.sin(frame / 22);

  return (
    <AbsoluteFill style={{ fontFamily, backgroundColor: DEEP, justifyContent: "center", alignItems: "center" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(closest-side at 50% 45%, rgba(0,105,78,${glow}) 0%, rgba(4,36,28,0) 72%)`,
        }}
      />
      <div style={{ textAlign: "center", opacity, transform: `translateY(${interpolate(rise, [0, 1], [40, 0])}px)` }}>
        <div
          style={{
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: CREAM,
            opacity: 0.8,
            marginBottom: 22,
          }}
        >
          Ebony Bobcat Network
        </div>
        <div style={{ fontSize: 104, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.05, marginBottom: 26 }}>
          Show up. Serve.
          <br />
          Support the next Bobcat.
        </div>
        <div
          style={{
            display: "inline-block",
            padding: "18px 38px",
            borderRadius: 14,
            backgroundColor: GREEN,
            color: "#FFFFFF",
            fontSize: 32,
            fontWeight: 700,
          }}
        >
          Read the newsletter
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const EBNNewsletterVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: DEEP }}>
      {BEATS.map((beat) => (
        <Sequence key={beat.image} from={beat.from} durationInFrames={beat.duration}>
          <KenBurns beat={beat} />
          <Caption beat={beat} />
        </Sequence>
      ))}
      <Sequence from={CLOSE_FROM} durationInFrames={CLOSE_DURATION}>
        <Closing />
      </Sequence>
      <Audio src={staticFile("ebn/vo.mp3")} />
    </AbsoluteFill>
  );
};
