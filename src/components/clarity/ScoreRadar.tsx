// Pure SVG 5-axis radar (no extra deps).
interface Props {
  scores: Record<string, number>; // each 0-20
  max?: number;
}

const LABELS: Record<string, string> = {
  clarity: "Clarity",
  audience: "Audience",
  offer_strength: "Offer",
  monetization: "Monetization",
  momentum: "Momentum",
};

const ORDER = ["clarity", "audience", "offer_strength", "monetization", "momentum"];

export function ScoreRadar({ scores, max = 20 }: Props) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const r = 100;
  const n = ORDER.length;

  const point = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const dist = (Math.max(0, Math.min(max, value)) / max) * r;
    return [cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist] as const;
  };
  const labelPoint = (i: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * (r + 26), cy + Math.sin(angle) * (r + 26)] as const;
  };

  const polyPoints = ORDER.map((k, i) => point(i, scores[k] ?? 0).join(",")).join(" ");
  const grids = [0.25, 0.5, 0.75, 1].map((f) =>
    ORDER.map((_, i) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      return `${cx + Math.cos(angle) * r * f},${cy + Math.sin(angle) * r * f}`;
    }).join(" ")
  );

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-full w-full max-w-sm">
      {grids.map((g, i) => (
        <polygon key={i} points={g} fill="none" stroke="currentColor" strokeOpacity={0.12} />
      ))}
      {ORDER.map((_, i) => {
        const [x, y] = point(i, max);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="currentColor" strokeOpacity={0.08} />;
      })}
      <polygon points={polyPoints} fill="hsl(43 96% 56% / 0.35)" stroke="hsl(43 96% 56%)" strokeWidth={2} />
      {ORDER.map((k, i) => {
        const [x, y] = point(i, scores[k] ?? 0);
        return <circle key={k} cx={x} cy={y} r={3} fill="hsl(43 96% 56%)" />;
      })}
      {ORDER.map((k, i) => {
        const [x, y] = labelPoint(i);
        return (
          <text
            key={k}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-current text-[11px]"
            opacity={0.8}
          >
            {LABELS[k]} {scores[k] ?? 0}
          </text>
        );
      })}
    </svg>
  );
}
