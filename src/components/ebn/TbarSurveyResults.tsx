import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import { MEMORABLE, PRICE_QUESTIONS, SINGLE_QUESTIONS, tally, type PriceKey, type SingleKey } from "@/lib/tbarSurvey";

const { GOLD, CARD } = EBN_THEME;
type Row = Record<string, any>;
const COLUMNS = ["created_at", "connection", "attended", "memorable", "change_note", "daytime", "greek", "party", "lodging", "basic_view", "all_access_view", "vip_view", "payment_plan", "recognition", "name", "email", "phone", "volunteer", "sponsor"];

function Bars({ title, values, options }: { title: string; values: (string | string[] | null)[]; options: string[] }) {
  const t = tally(values, options);
  return (
    <div className="rounded-xl border border-emerald-800 p-4">
      <p className="text-sm font-bold">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {t.map((x) => (
          <li key={x.option} className="text-xs">
            <div className="flex justify-between gap-2"><span>{x.option}</span><span className="tabular-nums text-emerald-300">{x.count} · {Math.round(x.pct * 100)}%</span></div>
            <div className="mt-0.5 h-1.5 rounded-full bg-black/30"><div className="h-full rounded-full" style={{ width: `${x.pct * 100}%`, backgroundColor: GOLD }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Committee view (Hub editors and above) of the public T-BAR 2028 survey. */
export default function TbarSurveyResults() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    supabase.from("ebn_tbar_surveys").select("*").order("created_at", { ascending: false }).then(({ data }) => setRows(data ?? []));
  }, []);
  const leads = useMemo(() => (rows ?? []).filter((r) => r.volunteer || r.sponsor), [rows]);
  const notes = useMemo(() => (rows ?? []).filter((r) => r.change_note), [rows]);

  const exportCsv = () => {
    const cell = (v: unknown) => `"${String(Array.isArray(v) ? v.join("; ") : v ?? "").replace(/"/g, '""')}"`;
    const csv = [COLUMNS.join(","), ...(rows ?? []).map((r) => COLUMNS.map((c) => cell(r[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `tbar-survey-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const col = (k: string) => (rows ?? []).map((r) => r[k] as string | string[] | null);

  return (
    <section className="rounded-2xl border border-emerald-800 p-5" style={{ backgroundColor: CARD }}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left">
        <div>
          <h2 className="text-xl font-extrabold">T-BAR 2028 survey results</h2>
          <p className="text-sm text-emerald-300">{rows === null ? "Loading..." : `${rows.length} ${rows.length === 1 ? "response" : "responses"} · ${leads.length} want to volunteer or sponsor`}</p>
        </div>
        <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>
      {open && rows && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <a href="/ebn/tbar/survey" target="_blank" rel="noopener noreferrer" className="rounded-full border border-emerald-600 px-4 py-1.5 text-sm font-bold">Open the survey</a>
            <button type="button" onClick={exportCsv} disabled={!rows.length} className="flex items-center gap-1 rounded-full border border-emerald-600 px-4 py-1.5 text-sm font-bold disabled:opacity-40">
              <Download className="h-4 w-4" /> Download spreadsheet (CSV)
            </button>
          </div>
          {!rows.length ? (
            <p className="text-sm text-emerald-300">No responses yet. Share the survey link to start collecting answers.</p>
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-2">
                {(Object.keys(SINGLE_QUESTIONS) as SingleKey[]).map((k) => <Bars key={k} title={SINGLE_QUESTIONS[k].q} values={col(k)} options={SINGLE_QUESTIONS[k].options} />)}
                <Bars title={MEMORABLE.q} values={col("memorable")} options={MEMORABLE.options} />
                {(Object.keys(PRICE_QUESTIONS) as PriceKey[]).map((k) => <Bars key={k} title={`${PRICE_QUESTIONS[k].label} (${PRICE_QUESTIONS[k].price})`} values={col(k)} options={PRICE_QUESTIONS[k].options} />)}
              </div>
              {notes.length > 0 && (
                <div className="rounded-xl border border-emerald-800 p-4">
                  <p className="text-sm font-bold">What people would change ({notes.length})</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-emerald-100">{notes.map((r) => <li key={r.id}>{r.change_note}</li>)}</ul>
                </div>
              )}
              {leads.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-emerald-800 p-4">
                  <p className="text-sm font-bold">Volunteer and sponsor leads ({leads.length})</p>
                  <table className="mt-2 w-full text-left text-sm">
                    <thead className="text-xs uppercase text-emerald-300"><tr><th className="py-1 pr-3">Name</th><th className="pr-3">Email</th><th className="pr-3">Mobile</th><th>Interest</th></tr></thead>
                    <tbody>
                      {leads.map((r) => (
                        <tr key={r.id} className="border-t border-emerald-900">
                          <td className="py-1 pr-3">{r.name || "No name"}</td><td className="pr-3">{r.email}</td><td className="pr-3">{r.phone || ""}</td>
                          <td>{[r.volunteer && "Committee", r.sponsor && "Sponsor"].filter(Boolean).join(", ")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
