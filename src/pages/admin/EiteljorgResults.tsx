import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { ExternalLink, Loader2, RefreshCw, Download, Bell } from "lucide-react";
import EiteljorgReportDialog, { type ReportSummary } from "@/components/admin/EiteljorgReportDialog";


type Question = {
  id: string;
  title: string;
  type: string;
  kind: "scale" | "text" | "choice";
  responses: number;
  average: number | null;
  distribution: { label: string; count: number }[];
  answers: string[];
};

type FormResult = {
  formId: string;
  name: string;
  url: string;
  counts: { all: number; completed: number; partial: number };
  latestSubmissionAt: string | null;
  questions: Question[];
  submissions: {
    id: string;
    submittedAt: string;
    isCompleted: boolean;
    answers: { questionId: string; value: string }[];
  }[];
};

function fmtDate(value: string | null) {
  if (!value) return "No responses yet";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function csvEscape(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function downloadCsv(form: FormResult) {
  const header = ["Submitted", "Completed", ...form.questions.map((q) => q.title)];
  const rows = form.submissions.map((s) => {
    const map = new Map(s.answers.map((a) => [a.questionId, a.value]));
    return [
      s.submittedAt,
      s.isCompleted ? "yes" : "no",
      ...form.questions.map((q) => map.get(q.id) ?? ""),
    ];
  });
  const csv = [header, ...rows]
    .map((r) => r.map((cell) => csvEscape(String(cell ?? ""))).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${form.name.replace(/\s+/g, "-").toLowerCase()}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function ScaleCard({ q }: { q: Question }) {
  const max = q.title.includes("0 = ") || q.title.includes("10 =") ? 10 : 5;
  const pct = q.average ? (q.average / max) * 100 : 0;
  return (
    <Card className="p-4 space-y-2">
      <p className="text-sm text-muted-foreground leading-snug">{q.title}</p>
      <div className="flex items-end gap-2">
        <span className="text-3xl font-semibold">{q.average ?? "—"}</span>
        <span className="text-sm text-muted-foreground">/ {max}</span>
      </div>
      <Progress value={pct} />
      <p className="text-xs text-muted-foreground">{q.responses} responses</p>
    </Card>
  );
}

function ChoiceCard({ q }: { q: Question }) {
  const total = q.distribution.reduce((a, b) => a + b.count, 0) || 1;
  return (
    <Card className="p-4 space-y-3">
      <p className="text-sm font-medium leading-snug">{q.title}</p>
      <div className="space-y-2">
        {q.distribution.map((d) => (
          <div key={d.label} className="space-y-1">
            <div className="flex justify-between gap-3 text-xs">
              <span className="truncate">{d.label}</span>
              <span className="text-muted-foreground shrink-0">
                {d.count} ({Math.round((d.count / total) * 100)}%)
              </span>
            </div>
            <Progress value={(d.count / total) * 100} />
          </div>
        ))}
      </div>
    </Card>
  );
}

function TextCard({ q }: { q: Question }) {
  const [open, setOpen] = useState(false);
  const shown = open ? q.answers : q.answers.slice(0, 4);
  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium leading-snug">{q.title}</p>
        <Badge variant="secondary" className="shrink-0">{q.responses}</Badge>
      </div>
      <ul className="space-y-2">
        {shown.map((a, i) => (
          <li key={i} className="text-sm text-muted-foreground border-l-2 border-border pl-3">
            {a}
          </li>
        ))}
      </ul>
      {q.answers.length > 4 && (
        <Button variant="ghost" size="sm" onClick={() => setOpen((v) => !v)}>
          {open ? "Show less" : `Show all ${q.answers.length}`}
        </Button>
      )}
    </Card>
  );
}

function FormView({ form }: { form: FormResult }) {
  const scales = form.questions.filter((q) => q.kind === "scale");
  const choices = form.questions.filter((q) => q.kind === "choice");
  const texts = form.questions.filter((q) => q.kind === "text" && q.answers.length > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge>{form.counts.completed} completed</Badge>
        <Badge variant="secondary">{form.counts.partial} partial</Badge>
        <span className="text-sm text-muted-foreground">
          Latest: {fmtDate(form.latestSubmissionAt)}
        </span>
        <div className="flex gap-2 ml-auto">
          <Button variant="outline" size="sm" onClick={() => downloadCsv(form)}>
            <Download className="h-4 w-4 mr-2" /> CSV
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href={form.url} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" /> Open form
            </a>
          </Button>
        </div>
      </div>

      {scales.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Scores</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {scales.map((q) => <ScaleCard key={q.id} q={q} />)}
          </div>
        </section>
      )}

      {choices.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Breakdowns</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {choices.map((q) => <ChoiceCard key={q.id} q={q} />)}
          </div>
        </section>
      )}

      {texts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Written feedback</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {texts.map((q) => <TextCard key={q.id} q={q} />)}
          </div>
        </section>
      )}
    </div>
  );
}

export default function EiteljorgResults() {
  useRequireAdmin();
  const [forms, setForms] = useState<FormResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("tally-results");
    if (error) {
      console.error("tally-results failed:", error);
      toast.error("Could not load questionnaire results");
    } else if (data?.error) {
      toast.error(data.details ? `${data.error}: ${data.details}` : data.error);
    } else {
      setForms(data?.forms ?? []);
      setFetchedAt(data?.fetchedAt ?? null);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const [alertsBusy, setAlertsBusy] = useState(false);
  const enableAlerts = useCallback(async () => {
    setAlertsBusy(true);
    const { data, error } = await supabase.functions.invoke("tally-webhook-setup", { body: {} });
    if (error) {
      console.error("tally-webhook-setup failed:", error);
      toast.error("Could not enable email alerts");
    } else if (data?.error) {
      toast.error(data.details ? `${data.error}: ${data.details}` : data.error);
    } else if (data?.ok) {
      toast.success("Email alerts are on. You will get an email for every new response.");
    } else {
      toast.error("Some forms could not be connected. Check the function logs.");
    }
    setAlertsBusy(false);
  }, []);


  const totals = useMemo(
    () => forms.reduce((sum, f) => sum + (f.counts?.completed ?? 0), 0),
    [forms],
  );

  const reportSummary = useMemo<ReportSummary>(
    () => ({
      organization: "Eiteljorg Museum",
      forms: forms.map((f) => ({
        name: f.name,
        completed: f.counts?.completed ?? 0,
        partial: f.counts?.partial ?? 0,
        latestSubmissionAt: f.latestSubmissionAt,
        questions: f.questions.map((q) => ({
          title: q.title,
          kind: q.kind,
          responses: q.responses,
          average: q.average,
          distribution: q.distribution,
          answers: q.answers,
        })),
      })),
    }),
    [forms],
  );


  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Eiteljorg Questionnaire Results | Admin</title>
        <meta name="description" content="Live staff and leadership questionnaire results for the Eiteljorg Museum engagement." />
      </Helmet>

      <div className="container mx-auto px-4 py-10 max-w-6xl space-y-8">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Eiteljorg Questionnaire Results</h1>
            <p className="text-muted-foreground mt-1">
              {totals} completed responses across the staff and leadership surveys
              {fetchedAt ? ` · updated ${fmtDate(fetchedAt)}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <EiteljorgReportDialog summary={reportSummary} disabled={loading || forms.length === 0} />
            <EiteljorgReportDialog
              summary={reportSummary}
              disabled={loading || forms.length === 0}
              mode="alignment"
              label="Staff + leadership alignment report"
            />
            <Button variant="outline" onClick={() => void enableAlerts()} disabled={alertsBusy}>

              {alertsBusy
                ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                : <Bell className="h-4 w-4 mr-2" />}
              Enable email alerts
            </Button>
            <Button onClick={() => void load()} disabled={loading}>
              {loading
                ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                : <RefreshCw className="h-4 w-4 mr-2" />}
              Refresh
            </Button>
          </div>

        </header>

        {loading && forms.length === 0 ? (
          <Card className="p-10 flex items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" /> Pulling responses...
          </Card>
        ) : forms.length === 0 ? (
          <Card className="p-10 text-center text-muted-foreground">
            No results available yet.
          </Card>
        ) : (
          <Tabs defaultValue={forms[0].formId}>
            <TabsList>
              {forms.map((f) => (
                <TabsTrigger key={f.formId} value={f.formId}>
                  {f.name.replace("Eiteljorg ", "")} ({f.counts.completed})
                </TabsTrigger>
              ))}
            </TabsList>
            {forms.map((f) => (
              <TabsContent key={f.formId} value={f.formId} className="mt-6">
                <FormView form={f} />
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </div>
  );
}
