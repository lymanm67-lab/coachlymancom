import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown, Download, RefreshCw, Sparkles } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { groupFriction, type FrictionKey } from "@/lib/tbarFriction";
import { TBAR_COMMITTEES, openChairs, type ApprovedSignup } from "@/lib/tbarCommittee";
import { groupByTheme, type ThemeKey } from "@/lib/tbarThemes";
import { supabase } from "@/integrations/supabase/client";
import { csvText } from "@/lib/csvSafe";
import { EBN_THEME } from "@/lib/ebnLinks";
import { useEbnPrintMode } from "@/lib/ebnPrint";
import {
  MEMORABLE, PRICE_QUESTIONS, QUESTION_NUMBER, SINGLE_QUESTIONS, surveyKeyNumbers, surveyStory, tallyFromCounts,
  type PriceKey, type StoryPillar, type SingleKey, type SurveySummary, type Tally,
} from "@/lib/tbarSurvey";

const { GOLD, CARD } = EBN_THEME;
type Row = Record<string, any>;
const COLUMNS = ["created_at", "connection", "attended", "memorable", "change_note", "daytime", "greek", "party", "lodging", "basic_view", "all_access_view", "vip_view", "payment_plan", "recognition", "name", "email", "phone", "text_opt_in", "volunteer", "committees", "sponsor"];

/** Totals-only survey numbers anyone can read; reloads each time it is opened. */
export function useTbarSurveySummary() {
  const [summary, setSummary] = useState<SurveySummary | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => {
    setFailed(false);
    supabase.rpc("ebn_tbar_survey_summary").then(({ data, error }) => {
      if (error || !data) return setFailed(true);
      setSummary(data as unknown as SurveySummary);
    });
  };
  useEffect(load, []);
  return { summary, failed, reload: load };
}

/** Open/close card with a chevron; printing opens every card. */
function Fold({ title, badge, summary, defaultOpen = false, className = "", children }: {
  title: string; badge?: string; summary?: string; defaultOpen?: boolean; className?: string; children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const P = useEbnPrintMode();
  const shown = open || P;
  return (
    <div className={`break-inside-avoid rounded-xl border border-emerald-800 ${className}`}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={shown}
        className="flex w-full items-start justify-between gap-3 rounded-xl p-4 text-left transition-colors hover:bg-emerald-900/30">
        <span className="min-w-0">
          {badge && <span className="mb-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest" style={{ backgroundColor: `${GOLD}22`, color: GOLD }}>{badge}</span>}
          <span className="block text-sm font-bold">{title}</span>
          {summary && !shown && <span className="mt-1 block text-xs text-emerald-300">{summary}</span>}
        </span>
        <ChevronDown className={`mt-0.5 h-5 w-5 shrink-0 transition-transform duration-200 ${shown ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>
      {shown && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

function Bars({ n, title, t }: { n: number; title: string; t: Tally }) {
  const top = [...t].sort((a, b) => b.count - a.count)[0];
  return (
    <Fold badge={`Question ${n}`} title={title} summary={top && top.count ? `Top answer: ${top.option} (${Math.round(top.pct * 100)}%)` : "No answers yet"}>
      <ul className="space-y-1.5">
        {t.map((x) => (
          <li key={x.option} className="text-xs">
            <div className="flex justify-between gap-2"><span>{x.option}</span><span className="tabular-nums text-emerald-300">{x.count} · {Math.round(x.pct * 100)}%</span></div>
            <div className="mt-0.5 h-1.5 rounded-full bg-black/30"><div className="h-full rounded-full" style={{ width: `${x.pct * 100}%`, backgroundColor: GOLD }} /></div>
          </li>
        ))}
      </ul>
    </Fold>
  );
}

/** Private part: comments, contacts and the spreadsheet. RLS limits these rows to Hub editors and above. */
function CommitteeDetails() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    supabase.from("ebn_tbar_surveys").select("*").order("created_at", { ascending: false }).then(({ data }) => setRows(data ?? []));
  }, []);
  const leads = useMemo(() => (rows ?? []).filter((r) => r.volunteer || r.sponsor || r.text_opt_in), [rows]);
  const exportCsv = () => {
    const csv = csvText(COLUMNS, (rows ?? []).map((r) => COLUMNS.map((c) => r[c])));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `tbar-survey-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };
  if (!rows) return <p className="text-sm text-emerald-300">Loading committee details...</p>;
  return (
    <div className="space-y-4 rounded-2xl border-2 border-dashed border-emerald-700 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Committee only: comments and contacts</p>
        <button type="button" onClick={exportCsv} disabled={!rows.length} className="ebn-no-print flex items-center gap-1 rounded-full border border-emerald-600 px-4 py-1.5 text-sm font-bold disabled:opacity-40">
          <Download className="h-4 w-4" /> Download spreadsheet (CSV)
        </button>
      </div>
      {leads.length > 0 && (
        <Fold badge="Question 11" title={`Volunteer, sponsor and text leads (${leads.length})`} summary="Names and contact details">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-emerald-300"><tr><th className="py-1 pr-3">Name</th><th className="pr-3">Email</th><th className="pr-3">Mobile</th><th>Interest</th></tr></thead>
            <tbody>
              {leads.map((r) => (
                <tr key={r.id} className="border-t border-emerald-900">
                  <td className="py-1 pr-3">{r.name || "No name"}</td><td className="pr-3">{r.email}</td><td className="pr-3">{r.phone || ""}</td>
                  <td>{[r.volunteer && (r.committees?.length ? "Committee: " + r.committees.join(", ") : "Committee"), r.sponsor && "Sponsor", r.text_opt_in && "Texts OK"].filter(Boolean).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Fold>
      )}
    </div>
  );
}

/** EBN-palette slice colors, one per theme in COMMENT_THEMES order. */
const THEME_COLORS: Record<ThemeKey, string> = {
  students: GOLD, travel: "#3fb68b", inclusion: "#7fd1e8", learning: "#e8916a", planning: "#c9a3e8", activities: "#f5e6a8", other: "#8a9a94",
};

/** Everyone sees question 3 comments as text only (no names, emails or phones), via a totals-style lookup. */
function PublicThemePie() {
  const [notes, setNotes] = useState<Row[] | null>(null);
  useEffect(() => {
    supabase.rpc("ebn_tbar_change_comments").then(({ data }) =>
      setNotes(((data as unknown as string[]) ?? []).map((t, i) => ({ id: i, change_note: t }))));
  }, []);
  if (!notes || !notes.length) return null;
  return <ThemePie notes={notes} />;
}

/** Pie of "what would you change" themes; click a slice or a theme to read its comments. */
function ThemePie({ notes }: { notes: Row[] }) {
  const groups = useMemo(() => groupByTheme(notes, (r) => r.change_note), [notes]);
  const [pick, setPick] = useState<ThemeKey | null>(null);
  const P = useEbnPrintMode();
  const shown = pick ? groups.filter((g) => g.key === pick) : P ? groups : [];
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <Fold badge="Question 3" title={`What people would change: ${total} ideas in ${groups.length} themes`} summary="Pie chart of comment themes">
      <p className="text-xs text-emerald-300">Sorted automatically by key words as answers come in. Click a slice or a theme to read those comments.</p>
      <div className="mt-3 grid items-center gap-4 md:grid-cols-[260px_1fr]">
        <div className="h-[240px] break-inside-avoid">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={groups.map((g) => ({ key: g.key, name: g.label, value: g.items.length }))} dataKey="value" nameKey="name" innerRadius={50} outerRadius={105} paddingAngle={2} stroke="none"
                onClick={(d: { key?: ThemeKey }) => d?.key && setPick((p) => (p === d.key ? null : d.key!))} isAnimationActive={!P} className="cursor-pointer">
                {groups.map((g) => <Cell key={g.key} fill={THEME_COLORS[g.key]} opacity={pick && pick !== g.key ? 0.35 : 1} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v} ${v === 1 ? "comment" : "comments"}`, ""]} contentStyle={{ backgroundColor: CARD, border: "1px solid #065f46", borderRadius: 8 }} itemStyle={{ color: "#ecfdf5" }} labelStyle={{ display: "none" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="space-y-1.5">
          {groups.map((g) => (
            <li key={g.key}>
              <button type="button" onClick={() => setPick((p) => (p === g.key ? null : g.key))} aria-pressed={pick === g.key}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${pick === g.key ? "bg-black/30" : "hover:bg-black/20"}`}>
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: THEME_COLORS[g.key] }} />
                <span className="flex-1"><span className="font-bold">{g.label}</span> <span className="text-xs text-emerald-300">{g.hint}</span></span>
                <span className="tabular-nums text-emerald-300">{g.items.length} · {Math.round(g.pct * 100)}%</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {shown.map((g) => (
        <div key={g.key} className="mt-3 rounded-lg border-l-4 bg-black/20 p-3" style={{ borderColor: THEME_COLORS[g.key] }}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold">{g.label} ({g.items.length})</p>
            {pick && <button type="button" onClick={() => setPick(null)} className="ebn-no-print text-xs underline">Back to all themes</button>}
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-emerald-100">{g.items.map((r) => <li key={r.id}>{r.change_note}</li>)}</ul>
        </div>
      ))}
    </Fold>
  );
}

/** Slice colors for the story pies: first slice is always the headline answer's group color. */
const STORY_COLORS = [GOLD, "#3fb68b", "#7fd1e8", "#8a9a94"];

function StoryPie({ p }: { p: StoryPillar }) {
  const P = useEbnPrintMode();
  const total = p.slices.reduce((n, x) => n + x.value, 0);
  return (
    <div className="flex shrink-0 flex-col items-center">
      <div className="relative h-[112px] w-[112px]">
        <PieChart width={112} height={112}>
          <Pie data={p.slices} dataKey="value" nameKey="label" innerRadius={34} outerRadius={54} paddingAngle={2} stroke="none" isAnimationActive={!P}>
            {p.slices.map((x, i) => <Cell key={x.label} fill={STORY_COLORS[i % STORY_COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={(v: number, n: string) => [`${v} (${total ? Math.round((v / total) * 100) : 0}%)`, n]} contentStyle={{ backgroundColor: CARD, border: "1px solid #065f46", borderRadius: 8 }} itemStyle={{ color: "#ecfdf5" }} />
        </PieChart>
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-lg font-extrabold tabular-nums" style={{ color: GOLD }}>{p.big}</span>
      </div>
    </div>
  );
}

/** One takeaway: the header row opens and closes it; inside are the pie, the story and a bar breakdown. Printing opens all. */
function StoryPillarCard({ p, wide }: { p: StoryPillar; wide: boolean }) {
  const [open, setOpen] = useState(true);
  const P = useEbnPrintMode();
  const shown = open || P;
  const total = p.slices.reduce((n, x) => n + x.value, 0);
  return (
    <article className={`break-inside-avoid rounded-xl border border-emerald-800 bg-black/20 ${wide ? "md:col-span-2" : ""}`}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={shown}
        className="flex w-full items-start justify-between gap-3 rounded-xl p-4 text-left transition-colors hover:bg-emerald-900/30">
        <span className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>{p.q ? `Question ${p.q}` : "All questions"}</span>
          <span className="block text-base font-extrabold">{p.title}</span>
          {!shown && <span className="mt-1 block text-xs text-emerald-300"><span className="font-bold" style={{ color: GOLD }}>{p.big}</span> · {p.headline}</span>}
        </span>
        <ChevronDown className={`mt-0.5 h-5 w-5 shrink-0 transition-transform duration-200 ${shown ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>
      {shown && (
        <div className="px-4 pb-4">
          <div className="flex items-start gap-4">
            <StoryPie p={p} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-emerald-50">{p.headline}</p>
              <p className="mt-1 text-xs text-emerald-200">{p.meaning}</p>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5" aria-label={`${p.title} breakdown`}>
            {p.slices.map((x, j) => {
              const share = total ? x.value / total : 0;
              return (
                <li key={x.label} className="text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: STORY_COLORS[j % STORY_COLORS.length] }} />{x.label}</span>
                    <span className="tabular-nums text-emerald-300">{x.value} · {Math.round(share * 100)}%</span>
                  </div>
                  <div className="mt-0.5 h-2 rounded-full bg-black/30"><div className="h-full rounded-full" style={{ width: `${share * 100}%`, backgroundColor: STORY_COLORS[j % STORY_COLORS.length] }} /></div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}

/** "What the data tells us": live takeaways with a small pie each, rebuilt from the totals on every load. */
function SurveyStoryCard({ summary }: { summary: SurveySummary }) {
  const pillars = surveyStory(summary);
  if (!pillars.length) return null;
  return (
    <section className="break-inside-avoid rounded-2xl border-2 p-5" style={{ borderColor: GOLD, background: `linear-gradient(135deg, ${GOLD}1f, ${CARD} 45%)` }}>
      <div className="flex items-start gap-3">
        <Sparkles className="mt-1 h-5 w-5 shrink-0" style={{ color: GOLD }} />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>Live story · {summary.total.toLocaleString("en-US")} responses</p>
          <h3 className="text-xl font-extrabold">What the data tells us</h3>
          <p className="mt-1 text-sm text-emerald-200">These takeaways rewrite themselves as new surveys come in, so they always match the numbers below.</p>
        </div>
      </div>
      <div className="mt-4 grid items-start gap-3 md:grid-cols-2">
        {pillars.map((p, i) => <StoryPillarCard key={p.key} p={p} wide={i === pillars.length - 1 && pillars.length % 2 === 1} />)}
      </div>
    </section>
  );
}

/** Slice colors for the frustration chart, one per area. */
const FRICTION_COLORS: Record<FrictionKey, string> = {
  lodging: GOLD, location: "#3fb68b", greek: "#7fd1e8", parking: "#e8916a", cost: "#c9a3e8", students: "#f5e6a8", timing: "#8a9a94",
};

/** Pie and bars showing how the question 3 comments split across the frustration areas. */
function FrictionCharts({ groups, comments }: { groups: { area: { key: FrictionKey; title: string; owner: string }; comments: string[] }[]; comments: number }) {
  const P = useEbnPrintMode();
  const mentions = groups.reduce((n, g) => n + g.comments.length, 0);
  const data = groups.map((g) => ({ key: g.area.key, name: g.area.title, value: g.comments.length }));
  return (
    <div className="mt-4 break-inside-avoid rounded-xl border border-emerald-800 bg-black/20 p-4">
      <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>Where the frustration sits</p>
      <p className="mt-1 text-xs text-emerald-300">Share of the {mentions} mentions in {comments} {comments === 1 ? "comment" : "comments"}. One comment can mention more than one area, so these shares add up to all mentions.</p>
      <div className="mt-3 grid items-center gap-4 md:grid-cols-[240px_1fr]">
        <div className="h-[230px] break-inside-avoid">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={52} outerRadius={100} paddingAngle={2} stroke="none" isAnimationActive={!P}>
                {data.map((d) => <Cell key={d.key} fill={FRICTION_COLORS[d.key]} />)}
              </Pie>
              <Tooltip formatter={(v: number, n: string) => [`${v} · ${Math.round((v / mentions) * 100)}%`, n]} contentStyle={{ backgroundColor: CARD, border: "1px solid #065f46", borderRadius: 8 }} itemStyle={{ color: "#ecfdf5" }} labelStyle={{ display: "none" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="space-y-1.5" aria-label="Frustration areas by mention count">
          {data.map((d) => {
            const share = mentions ? d.value / mentions : 0;
            return (
              <li key={d.key} className="text-xs">
                <div className="flex justify-between gap-2">
                  <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: FRICTION_COLORS[d.key] }} />{d.name}</span>
                  <span className="tabular-nums text-emerald-300">{d.value} · {Math.round(share * 100)}%</span>
                </div>
                <div className="mt-0.5 h-2 rounded-full bg-black/30"><div className="h-full rounded-full" style={{ width: `${share * 100}%`, backgroundColor: FRICTION_COLORS[d.key] }} /></div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Public: frustrations from question 3, grouped, with the owning committee and our planned steps. */
function FrictionCard() {
  const [comments, setComments] = useState<string[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const P = useEbnPrintMode();
  useEffect(() => {
    supabase.rpc("ebn_tbar_change_comments").then(({ data }) => setComments(Array.isArray(data) ? (data as string[]) : []));
  }, []);
  if (!comments) return null;
  const groups = groupFriction(comments);
  if (!groups.length) return null;
  return (
    <section className="break-inside-avoid rounded-2xl border-2 border-red-400/60 p-5" style={{ backgroundColor: CARD }}>
      <p className="text-[10px] font-bold uppercase tracking-widest text-red-300">Question 3 · Open to everyone</p>
      <h3 className="text-xl font-extrabold">Frustrations and our proposed action plan</h3>
      <p className="mt-1 text-sm text-emerald-200">What alumni are unhappy about, who on the committee owns it, and what we propose to do. We share this openly. Comments appear without names, emails or phone numbers.</p>
      <p className="mt-2 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-200">The action steps below are proposed, not final. Chairs confirm or change them at the December 1 planning meeting.</p>
      <FrictionCharts groups={groups} comments={comments.length} />
      <p className="mt-4 text-xs text-emerald-300">Click an area below to read what alumni said and the proposed steps.</p>
      <div className="mt-2 space-y-3">
        {groups.map(({ area, comments: cs }) => {
          const isOpen = open === area.key || P;
          return (
            <article key={area.key} className="break-inside-avoid rounded-xl border border-emerald-800 bg-black/20">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : area.key)} className="flex w-full items-center justify-between gap-3 p-4 text-left">
                <span>
                  <span className="block text-base font-extrabold">{area.title}</span>
                  <span className="block text-xs text-emerald-300">{cs.length} {cs.length === 1 ? "comment" : "comments"} · Owner: {area.owner}</span>
                </span>
                <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} style={{ color: GOLD }} />
              </button>
              {isOpen && (
                <div className="grid gap-4 border-t border-emerald-800 p-4 md:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>What alumni said</p>
                    <ul className="mt-2 space-y-2 text-sm text-emerald-50">
                      {cs.map((c, i) => <li key={i} className="border-l-2 border-red-400/60 pl-3 italic">"{c}"</li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>Action steps (proposed, not final)</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-emerald-100">
                      {area.actions.map((a) => <li key={a}>{a}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/** Chair seats still open, so the committee's biggest gaps are visible at a glance. */
function MissingPiecesCard() {
  const [filled, setFilled] = useState<string[] | null>(null);
  useEffect(() => {
    supabase.rpc("ebn_tbar_filled_chair_names").then(({ data }) => setFilled(Array.isArray(data) ? (data as string[]) : []));
  }, []);
  if (!filled) return null;
  const open = openChairs(filled);
  const totalSeats = TBAR_COMMITTEES.filter((c) => c.chairOpen).length;
  const filledSeats = totalSeats - open.length;
  const pie = [
    { name: "Chair filled", value: filledSeats, color: "#3fb68b" },
    { name: "Chair open", value: open.length, color: "#e8916a" },
  ];
  return (
    <section className="break-inside-avoid rounded-2xl border-2 border-amber-400/60 p-5" style={{ backgroundColor: CARD }}>
      <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">Planning committee</p>
      <h3 className="text-xl font-extrabold">Still needed: the gaps at a glance</h3>
      <p className="mt-1 text-sm text-emerald-200">Chair seats still open on the planning committee. Updates the moment an approver fills a seat.</p>
      <div className="mt-4 grid items-center gap-4 md:grid-cols-2">
        <div className="relative mx-auto h-52 w-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pie} dataKey="value" nameKey="name" innerRadius={52} outerRadius={100} stroke="none">
                {pie.map((p) => <Cell key={p.name} fill={p.color} />)}
              </Pie>
              <Tooltip formatter={(v: number, n: string) => [`${v} seat${v === 1 ? "" : "s"}`, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-extrabold tabular-nums" style={{ color: GOLD }}>{open.length}</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">open of {totalSeats}</span>
          </div>
        </div>
        <ul className="space-y-2">
          {open.length === 0 && <li className="text-sm font-bold text-emerald-200">Every chair seat is filled. Thank you!</li>}
          {open.map((name) => (
            <li key={name} className="rounded-lg border border-emerald-800 px-3 py-2">
              <div className="flex items-center justify-between gap-2 text-sm font-bold">
                <span>{name}</span>
                <span className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest" style={{ backgroundColor: "#e8916a22", color: "#e8916a" }}>Chair open</span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-emerald-900/60">
                <div className="h-2 w-full rounded-full" style={{ backgroundColor: "#e8916a" }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-xs text-emerald-300">Interested in chairing one of these? Use the sign-up form on this page and choose Chair.</p>
    </section>
  );
}

/** Key numbers and a chart for every question. Committee members also get comments and contacts. */
export function TbarSurveyDashboard({ summary, failed, reload, committee }: { summary: SurveySummary | null; failed: boolean; reload: () => void; committee: boolean }) {
  if (failed) return <p className="text-sm text-emerald-300">Results did not load. <button type="button" className="underline" onClick={reload}>Try again</button></p>;
  if (!summary) return <p className="text-sm text-emerald-300">Loading results...</p>;
  if (!summary.total) return <p className="text-sm text-emerald-300">No responses yet. Be the first to take the survey.</p>;
  const a = summary.answers;
  // Every chart in the same order and with the same number as the survey itself.
  const charts = [
    ...(Object.keys(SINGLE_QUESTIONS) as SingleKey[]).map((k) => ({ key: k, n: QUESTION_NUMBER[k], title: SINGLE_QUESTIONS[k].q, t: tallyFromCounts(a[k], SINGLE_QUESTIONS[k].options) })),
    { key: "memorable", n: QUESTION_NUMBER.memorable, title: MEMORABLE.q, t: tallyFromCounts(summary.memorable, MEMORABLE.options, summary.memorable_responses) },
    ...(Object.keys(PRICE_QUESTIONS) as PriceKey[]).map((k) => ({ key: k, n: QUESTION_NUMBER.pricing, title: `${PRICE_QUESTIONS[k].label} (${PRICE_QUESTIONS[k].price})`, t: tallyFromCounts(a[k], PRICE_QUESTIONS[k].options) })),
  ].sort((x, y) => x.n - y.n);
  const updated = summary.updated_at ? new Date(summary.updated_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }) : "";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-300">
        <span>Live results. Latest response {updated} (Eastern).</span>
        <button type="button" onClick={reload} className="ebn-no-print flex items-center gap-1 rounded-full border border-emerald-700 px-3 py-1 font-bold"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {surveyKeyNumbers(summary).map((k) => (
          <div key={k.label} className="break-inside-avoid rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: CARD }}>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">{k.label}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>{k.q ? `From question ${k.q}` : "All questions"}</p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums" style={{ color: GOLD }}>{k.value}</p>
            <p className="mt-1 text-xs text-emerald-100">{k.sub}</p>
          </div>
        ))}
      </div>
      <MissingPiecesCard />
      <SurveyStoryCard summary={summary} />
      <PublicThemePie />
      <Fold title="Results by question" summary={`${charts.length} questions · click to open`}>
        <div className="grid items-start gap-3 md:grid-cols-2">
          {charts.map((c) => <Bars key={c.key} n={c.n} title={c.title} t={c.t} />)}
        </div>
        <p className="mt-3 text-xs text-emerald-300">Ticket prices in these questions were proposed prices shown when the survey opened. Comments are shown without names, emails or phone numbers.</p>
      </Fold>
      <FrictionCard />
      {committee && <CommitteeDetails />}
    </div>
  );
}

/** My Hub panel (Hub editors and above): the full dashboard in an open/close card. */
export default function TbarSurveyResults({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const s = useTbarSurveySummary();
  const [open, setOpen] = useState(defaultOpen);
  const P = useEbnPrintMode();
  return (
    <section className="rounded-2xl border border-emerald-800 p-5" style={{ backgroundColor: CARD }}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left">
        <div>
          <h2 className="text-xl font-extrabold">T-BAR 2028 survey results</h2>
          <p className="text-sm text-emerald-300">{s.summary ? `${s.summary.total} responses · ${s.summary.volunteers + s.summary.sponsors > 0 ? `${s.summary.volunteers} volunteers, ${s.summary.sponsors} possible sponsors` : "no volunteers yet"}` : "Loading..."}</p>
        </div>
        <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>
      {(open || P) && (
        <div className="mt-4 space-y-3">
          <div className="ebn-no-print flex flex-wrap gap-2 text-sm">
            <a href="/ebn/tbar#survey-results" className="rounded-full border border-emerald-600 px-4 py-1.5 font-bold">View on the T-BAR page</a>
            <a href="/ebn/tbar/survey" target="_blank" rel="noopener noreferrer" className="rounded-full border border-emerald-600 px-4 py-1.5 font-bold">Open the survey</a>
          </div>
          <TbarSurveyDashboard {...s} committee />
        </div>
      )}
    </section>
  );
}
