import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import { dailySeries, nyToday, tallyTotals, type DailyRow } from "@/lib/tbarCommitteeTally";

const { GOLD, CARD } = EBN_THEME;

/** Public committee tally: people on the committee, pending, and daily join requests (counts only). */
export default function TbarCommitteeTally({ onCommittee, pending }: { onCommittee: number; pending: number }) {
  const [rows, setRows] = useState<DailyRow[] | null>(null);
  useEffect(() => {
    supabase.rpc("ebn_tbar_committee_daily").then(({ data }) => setRows((data as DailyRow[]) ?? []));
  }, []);
  const series = dailySeries(rows ?? [], nyToday());
  const { today, week } = tallyTotals(series);
  const max = Math.max(1, ...series.map((p) => p.count));
  const tiles = [
    { label: "On the committee", value: onCommittee },
    { label: "Waiting to confirm", value: pending },
    { label: "Asked to join today", value: rows ? today : "…" },
    { label: "Last 7 days", value: rows ? week : "…" },
  ];
  return (
    <div className="mb-5 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: CARD }} aria-label="Committee tally">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label}>
            <p className="text-3xl font-extrabold" style={{ color: GOLD }}>{t.value}</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">{t.label}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold text-emerald-300">New committee requests per day, last 14 days</p>
      <div className="mt-2 flex h-20 items-end gap-1" role="img" aria-label={series.map((p) => `${p.label}: ${p.count}`).join(", ")}>
        {series.map((p) => (
          <div key={p.day} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${p.label}: ${p.count}`}>
            {p.count > 0 && <span className="text-[10px] font-bold text-emerald-100">{p.count}</span>}
            <div className="w-full rounded-t" style={{ height: `${Math.max(3, (p.count / max) * 56)}px`, backgroundColor: p.count ? GOLD : "rgba(255,255,255,0.12)" }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-emerald-400"><span>{series[0]?.label}</span><span>Today</span></div>
    </div>
  );
}
