import { tierFromScore } from "./types";

export const BOPAScoreBadge = ({ total }: { total: number }) => {
  const tier = tierFromScore(total);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-semibold ${tier.color}`}>
      {total}/50 · {tier.label}
    </span>
  );
};
