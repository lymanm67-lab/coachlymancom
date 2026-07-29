import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, Sparkles, Target, Trash2, ArrowRightToLine } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PARTNER_BLOCK_EVENT, PARTNER_BLOCK_KEY, type PartnerBlock } from "./partnerBlock";

const QUESTIONS: { key: string; label: string; help: string }[] = [
  { key: "personal_value", label: "Personal value first", help: "Would a direct support professional or family caregiver get value at home, not just at work?" },
  { key: "accessible", label: "Accessible price", help: "Is there a free or low cost entry point someone on a tight budget can actually use?" },
  { key: "trust", label: "Trust and follow through", help: "Would I put my name on this partner and answer for how they treat my people?" },
  { key: "audience_overlap", label: "Audience overlap", help: "Does their audience look like mine: mostly women, caregiving and helping roles, stretched thin?" },
  { key: "proof", label: "Proof of results", help: "Do they have real stories, numbers, or credentials I can point to?" },
];

const AUDIENCES = [
  { value: "both", label: "Both lists" },
  { value: "growth", label: "Growth Tools only" },
  { value: "dodd", label: "DODD only" },
  { value: "none", label: "Do not promote" },
];

interface PartnerRow {
  id: string;
  partner_name: string;
  company: string | null;
  email: string | null;
  offer: string | null;
  offer_url: string | null;
  fit_score: number;
  routing: string;
  approved_audience: string;
  dodd_angle: string | null;
  answers: Record<string, number> | null;
  pitch: string | null;
}

function routeFor(score: number, answers: Record<string, number>) {
  if ((answers.trust ?? 0) <= 2) return "Pass for now. Low trust score outweighs everything else.";
  if (score >= 20) return "Promote to both lists. Lead with the personal angle for DODD.";
  if (score >= 14) return "Growth Tools only. Revisit DODD once there is a low cost entry point.";
  if (score >= 8) return "Test with a small DODD segment before a full send.";
  return "Pass. Not a fit for either list right now.";
}

const EMPTY = {
  partner_name: "",
  company: "",
  email: "",
  website: "",
  offer: "",
  offer_url: "",
  pitch: "",
  dodd_angle: "",
  blurb: "",
  cta: "Take a look",
  approved_audience: "both",
};

export default function PartnerFitScorecard() {
  const [f, setF] = useState({ ...EMPTY });
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [rows, setRows] = useState<PartnerRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const score = QUESTIONS.reduce((s, q) => s + (answers[q.key] ?? 0), 0);
  const routing = routeFor(score, answers);

  const load = async () => {
    const { data } = await supabase
      .from("growth_partners")
      .select("id,partner_name,company,email,offer,offer_url,fit_score,routing,approved_audience,dodd_angle,answers,pitch")
      .order("fit_score", { ascending: false })
      .limit(100);
    setRows((data as unknown as PartnerRow[]) || []);
  };

  useEffect(() => { load(); }, []);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  async function generateAngle() {
    if (!f.partner_name || !f.pitch) {
      toast.error("Add the partner name and their pitch first");
      return;
    }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("partner-dodd-angle", {
        body: { partner_name: f.partner_name, offer: f.offer, pitch: f.pitch },
      });
      if (error) throw error;
      setF((p) => ({
        ...p,
        dodd_angle: data.angle || p.dodd_angle,
        blurb: data.blurb || p.blurb,
        cta: data.cta || p.cta,
      }));
      toast.success("DODD angle generated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not generate the angle");
    } finally {
      setGenerating(false);
    }
  }

  async function save() {
    if (!f.partner_name) {
      toast.error("Partner name is required");
      return;
    }
    setSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const { error } = await supabase.from("growth_partners").insert({
        partner_name: f.partner_name,
        company: f.company || null,
        email: f.email || null,
        website: f.website || null,
        offer: f.offer || null,
        offer_url: f.offer_url || null,
        pitch: f.pitch || null,
        answers,
        fit_score: score,
        routing,
        approved_audience: f.approved_audience,
        dodd_angle: f.dodd_angle || null,
        created_by: auth.user?.id ?? null,
      });
      if (error) throw error;
      toast.success(`Saved ${f.partner_name} with a fit score of ${score} out of 25`);
      setF({ ...EMPTY });
      setAnswers({});
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save the partner");
    } finally {
      setSaving(false);
    }
  }

  function insertIntoNewsletter(block: PartnerBlock) {
    if (!block.angle) {
      toast.error("Generate or write a DODD angle line first");
      return;
    }
    sessionStorage.setItem(PARTNER_BLOCK_KEY, JSON.stringify(block));
    window.dispatchEvent(new CustomEvent(PARTNER_BLOCK_EVENT, { detail: block }));
    toast.success(`${block.name} added to the weekly newsletter. Open the Builder tab to preview.`);
  }

  async function remove(id: string) {
    const { error } = await supabase.from("growth_partners").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  }

  return (
    <div className="space-y-4">
      <Card className="border-primary/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" /> Partner Fit Scorecard
          </CardTitle>
          <CardDescription>
            Score a partner on five questions before you put them in front of your lists. The score drives the routing
            recommendation and the DODD facing angle line.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <Label>Partner name</Label>
              <Input value={f.partner_name} onChange={set("partner_name")} placeholder="Kelly Orchard" />
            </div>
            <div className="space-y-1">
              <Label>Company</Label>
              <Input value={f.company} onChange={set("company")} placeholder="Kelly Orchard Coaching" />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input value={f.email} onChange={set("email")} placeholder="kelly@kellyorchard.com" />
            </div>
            <div className="space-y-1">
              <Label>Website</Label>
              <Input value={f.website} onChange={set("website")} placeholder="https://" />
            </div>
            <div className="space-y-1">
              <Label>Offer</Label>
              <Input value={f.offer} onChange={set("offer")} placeholder="Free burnout reset guide" />
            </div>
            <div className="space-y-1">
              <Label>Offer link</Label>
              <Input value={f.offer_url} onChange={set("offer_url")} placeholder="https://" />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Their business pitch (paste it)</Label>
            <Textarea rows={4} value={f.pitch} onChange={set("pitch")} placeholder="Paste the partner's own description of what they do and who they serve." />
          </div>

          <div className="space-y-3 rounded-md border p-3">
            <p className="text-sm font-semibold">The five questions (0 to 5 each)</p>
            {QUESTIONS.map((q) => (
              <div key={q.key} className="space-y-1">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{q.label}</p>
                    <p className="text-[11px] text-muted-foreground">{q.help}</p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">{answers[q.key] ?? 0}</span>
                </div>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.key]: n }))}
                      className={`h-8 w-8 rounded-md border text-xs font-semibold transition ${
                        (answers[q.key] ?? 0) === n
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border hover:border-primary"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-md border bg-muted/40 p-3 space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-2xl font-extrabold tabular-nums">{score}</span>
              <span className="text-xs text-muted-foreground">out of 25</span>
              <Badge variant={score >= 20 ? "default" : score >= 14 ? "secondary" : "outline"}>
                {score >= 20 ? "Strong fit" : score >= 14 ? "Partial fit" : score >= 8 ? "Test first" : "Weak fit"}
              </Badge>
            </div>
            <p className="text-sm">{routing}</p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1 md:col-span-2">
              <div className="flex items-center justify-between">
                <Label>DODD facing angle line</Label>
                <Button size="sm" variant="outline" onClick={generateAngle} disabled={generating}>
                  {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                  Generate DODD angle
                </Button>
              </div>
              <Textarea rows={2} value={f.dodd_angle} onChange={set("dodd_angle")} placeholder="One caregiver facing sentence." />
            </div>
            <div className="space-y-1 md:col-span-2">
              <Label>Caregiver blurb (used in the newsletter block)</Label>
              <Textarea rows={3} value={f.blurb} onChange={set("blurb")} />
            </div>
            <div className="space-y-1">
              <Label>Button label</Label>
              <Input value={f.cta} onChange={set("cta")} />
            </div>
            <div className="space-y-1">
              <Label>Approved audience</Label>
              <div className="flex flex-wrap gap-1">
                {AUDIENCES.map((a) => (
                  <button
                    key={a.value}
                    type="button"
                    onClick={() => setF((p) => ({ ...p, approved_audience: a.value }))}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                      f.approved_audience === a.value
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border hover:border-primary"
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              onClick={() =>
                insertIntoNewsletter({
                  name: f.partner_name,
                  angle: f.dodd_angle,
                  blurb: f.blurb,
                  cta: f.cta,
                  url: f.offer_url,
                  offer: f.offer,
                })
              }
            >
              <ArrowRightToLine className="h-4 w-4 mr-2" /> Insert into newsletter
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              Save partner
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Scored partners</CardTitle>
          <CardDescription>Highest fit first. Insert any approved partner straight into the weekly newsletter.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No partners scored yet.</p>
          ) : (
            rows.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-md border p-3">
                <span className="text-lg font-bold tabular-nums w-10">{r.fit_score}</span>
                <div className="flex-1 min-w-[200px]">
                  <p className="text-sm font-semibold">
                    {r.partner_name} {r.company ? <span className="text-muted-foreground font-normal">· {r.company}</span> : null}
                  </p>
                  <p className="text-xs text-muted-foreground">{r.routing}</p>
                  {r.dodd_angle && <p className="text-xs italic mt-1">{r.dodd_angle}</p>}
                </div>
                <Badge variant="outline">{AUDIENCES.find((a) => a.value === r.approved_audience)?.label ?? r.approved_audience}</Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    insertIntoNewsletter({
                      name: r.partner_name,
                      angle: r.dodd_angle || "",
                      blurb: "",
                      cta: "Take a look",
                      url: r.offer_url || "",
                      offer: r.offer || "",
                    })
                  }
                >
                  <ArrowRightToLine className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(r.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
