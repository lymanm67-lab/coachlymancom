interface PillarReelProps {
  src: string;
  poster?: string;
  label?: string;
}

const PillarReel = ({ src, label = "60-second overview" }: PillarReelProps) => (
  <div className="my-10">
    <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-3">{label}</p>
    <div className="rounded-2xl overflow-hidden border border-border shadow-2xl bg-black">
      <video
        src={src}
        controls
        playsInline
        preload="metadata"
        className="w-full h-auto aspect-video"
      />
    </div>
  </div>
);

export default PillarReel;
