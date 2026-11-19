import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { CalendarCheck, Loader2, Mail, Undo2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  buildNovemberHtml, novemberCampaignRows, FALLBACK_STATS, NL_COPY, NL_SEGMENTS, SEND_AT_ISO, TEST_RECIPIENT,
  type NlSegment, type NlStats, type NlVariant,
} from "@/lib/ebnNovember2026Newsletter";
import { surveyKeyNumbers, type SurveySummary } from "@/lib/tbarSurvey";

type Saved = { id: string; name: string; status: string; scheduled_at: string | null };
const NAME_PREFIX = "EBN November 2026 Newsletter";
const sendLabel = new Date(SEND_AT_ISO).toLocaleString("en-US", {
  timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit",
});

export default function EBNNovemberNewsletter() {
  const { checking, isAdmin } = useRequireAdmin();
  const [seg, setSeg] = useState<NlSegment>("local");
  const [variant, setVariant] = useState<NlVariant>("A");
  const [stats, setStats] = useState<NlStats>(FALLBACK_STATS);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [counts, setCounts] = useState<{ local: number; out: number } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadSaved = useCallback(async () => {
    const { data } = await supabase.from("broadcast_campaigns").select("id, name, status, scheduled_at")
      .like("name", `${NAME_PREFIX}%`).order("name");
    setSaved((data as Saved[]) ?? []);
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    void loadSaved();
    supabase.rpc("ebn_tbar_survey_summary").then(({ data }) => {
      if (!data) return;
      const k = surveyKeyNumbers(data as unknown as SurveySummary);
      const v = (label: string) => k.find((x) => x.label === label)?.value ?? "";
      const s = data as unknown as SurveySummary;
      setStats((p) => ({ ...p, responses: s.total, volunteers: s.volunteers, firstReunion: v("First reunion"), paymentPlan: v("Payment plan"), vip: v("VIP interest"), tailgate: v("Want a tailgate") }));
    });
    supabase.rpc("ebn_tbar_committee_daily").then(({ data }) => {
      const total = ((data as { requests: number }[]) ?? []).reduce((n, r) => n + (Number(r.requests) || 0), 0);
      setStats((p) => ({ ...p, committeeRequests: total }));
    });
    (async () => {
      const base = () => supabase.from("broadcast_contacts").select("id", { count: "exact", head: true })
        .eq("status", "active").or("is_unsubscribed.is.null,is_unsubscribed.eq.false");
      const [all, out, both] = await Promise.all([
        base().overlaps("tags", ["ebn-akron-canton"]),
        base().overlaps("tags", ["ebn-out-of-state"]),
        base().contains("tags", ["ebn-akron-canton", "ebn-out-of-state"]),
      ]);
      setCounts({ local: (all.count ?? 0) - (both.count ?? 0), out: out.count ?? 0 });
    })();
  }, [isAdmin, loadSaved]);

  const html = useMemo(() => buildNovemberHtml(seg, variant, stats), [seg, variant, stats]);
  const scheduled = saved.length === 4 && saved.every((s) => s.status === "scheduled");
  const sent = saved.some((s) => ["sending", "sent", "completed"].includes(s.status));

  /** Writes all four versions with the latest numbers; returns ids keyed by name. */
  async function saveRows(approved: boolean) {
    const rows = novemberCampaignRows(stats, approved);
    const { data: auth } = await supabase.auth.getUser();
    const ids: Record<string, string> = {};
    for (const r of rows) {
      const existing = saved.find((s) => s.name === r.name);
      if (existing) {
        const { error } = await supabase.from("broadcast_campaigns").update({ ...r, segment_filter: r.segment_filter as never, updated_at: new Date().toISOString() }).eq("id", existing.id);
        if (error) throw error;
        ids[r.name] = existing.id;
      } else {
        const { data, error } = await supabase.from("broadcast_campaigns").insert({ ...r, segment_filter: r.segment_filter as never, created_by: auth.user?.id ?? null }).select("id").single();
        if (error) throw error;
        ids[r.name] = data.id;
      }
    }
    await loadSaved();
    return { rows, ids };
  }

  async function sendTest(which: "this" | "all") {
    setBusy(which);
    try {
      const { rows, ids } = await saveRows(scheduled);
      const pick = rows.filter((r) => which === "all" || (r.segment_filter.segment === seg && r.segment_filter.ab_group === variant));
      for (const r of pick) {
        const { data, error } = await supabase.functions.invoke("broadcast-send", {
          body: { action: "send_campaign", campaign_id: ids[r.name], test_recipients: [TEST_RECIPIENT] },
        });
        if (error) throw error;
        const failed = (data?.results ?? []).find((x: { error?: string }) => x.error);
        if (failed) throw new Error(failed.error);
      }
      toast.success(`Test ${pick.length === 1 ? "copy" : "copies"} sent to ${TEST_RECIPIENT}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send the test");
    } finally {
      setBusy(null);
    }
  }

  async function approve() {
    if (!window.confirm(`Schedule all four versions for ${sendLabel} Eastern?`)) return;
    setBusy("approve");
    try {
      await saveRows(true);
      toast.success(`Scheduled for ${sendLabel} Eastern`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not schedule");
    } finally {
      setBusy(null);
    }
  }

  async function unschedule() {
    setBusy("undo");
    try {
      const { error } = await supabase.from("broadcast_campaigns").update({ status: "draft", scheduled_at: null })
        .in("id", saved.map((s) => s.id)).eq("status", "scheduled");
      if (error) throw error;
      await loadSaved();
      toast.success("Schedule removed. The newsletter is back to draft.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not undo");
    } finally {
      setBusy(null);
    }
  }

  if (checking || !isAdmin) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  const copy = NL_COPY[seg][variant];
  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <Helmet>
        <title>November EBN Newsletter | Preview and approve</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="container mx-auto max-w-5xl space-y-5 px-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">November 2026 EBN Newsletter</h1>
          <p className="text-sm text-muted-foreground">
            Goes to EBN members only on {sendLabel} Eastern, after you approve. Each group is split in half between two subject lines and opening lines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-4">
          <span className="text-sm font-semibold">Status:</span>
          {sent ? <Badge>Sending or sent</Badge> : scheduled ? <Badge>Scheduled for {sendLabel}</Badge> : <Badge variant="outline">{saved.length ? "Draft, not scheduled" : "Not saved yet, not scheduled"}</Badge>}
          {counts && <span className="text-sm text-muted-foreground">Recipients: {counts.local} Akron/Canton, {counts.out} out of state</span>}
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(NL_SEGMENTS) as NlSegment[]).map((k) => (
            <Button key={k} size="sm" variant={seg === k ? "default" : "outline"} onClick={() => setSeg(k)}>{NL_SEGMENTS[k].label}</Button>
          ))}
          <span className="mx-2 border-l" />
          {(["A", "B"] as NlVariant[]).map((v) => (
            <Button key={v} size="sm" variant={variant === v ? "default" : "outline"} onClick={() => setVariant(v)}>Version {v}</Button>
          ))}
        </div>

        <div className="rounded-xl border bg-card p-4 text-sm">
          <p><span className="font-semibold">Subject:</span> {copy.subject}</p>
          <p className="mt-1"><span className="font-semibold">Opening line:</span> {copy.opening}</p>
        </div>

        <iframe title={`November newsletter ${seg} version ${variant}`} srcDoc={html} className="h-[75vh] w-full rounded-xl border bg-white" />

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" disabled={!!busy || sent} onClick={() => sendTest("this")}>
            {busy === "this" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
            Send me a test of this version
          </Button>
          <Button variant="outline" disabled={!!busy || sent} onClick={() => sendTest("all")}>
            {busy === "all" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
            Send me all 4 versions
          </Button>
          {scheduled ? (
            <Button variant="secondary" disabled={!!busy} onClick={unschedule}>
              {busy === "undo" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Undo2 className="mr-2 h-4 w-4" />}
              Undo schedule
            </Button>
          ) : (
            <Button disabled={!!busy || sent} onClick={approve}>
              {busy === "approve" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CalendarCheck className="mr-2 h-4 w-4" />}
              Approve and schedule for {sendLabel}
            </Button>
          )}
        </div>
        <p className="text-right text-xs text-muted-foreground">Test copies go to {TEST_RECIPIENT} with [PREVIEW] in the subject. Survey numbers refresh each time you save or approve.</p>
      </div>
    </div>
  );
}
