import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Loader2, Plus, Trash2, Mail, Clock, Save, Play, Pause } from "lucide-react";
import { TemplatePreviewDialog, type OutreachTemplate } from "./TemplatePreviewDialog";
import { DemoModeProvider, DemoModeBar, useDemoMode, type DemoScenario } from "@/components/shared/DemoMode";
import { HowThisWorks } from "@/components/shared/HowThisWorks";

interface DemoData {
  sequences: Sequence[];
  stepsBySeq: Record<string, Step[]>;
}

const DEMO_SCENARIOS: DemoScenario<DemoData>[] = [
  {
    id: "cold-launch",
    label: "Cold launch (fresh sequence)",
    description: "A brand-new 7-touch cold sequence, paused, ready for first enrollments.",
    hints: [
      "Toggle the sequence Live to start enrolling prospects",
      "Edit any step's day, subject, or body — duplicates are blocked",
      "Token {{first_name}} personalizes per recipient",
    ],
    data: {
      sequences: [{ id: "demo-1", name: "Cold Coach Outreach (7-touch)", description: "Industry-standard cadence for cold prospects", is_active: false, created_at: new Date().toISOString() }],
      stepsBySeq: {
        "demo-1": [
          { id: "ds1", sequence_id: "demo-1", step_order: 1, channel: "email", delay_days: 0, subject: "{{first_name}}, quick idea for {{company}}", body: "Hi {{first_name}},\n\nSaw what {{company}} is building..." },
          { id: "ds2", sequence_id: "demo-1", step_order: 2, channel: "email", delay_days: 2, subject: "Re: quick idea", body: "Bumping this up..." },
          { id: "ds3", sequence_id: "demo-1", step_order: 3, channel: "email", delay_days: 5, subject: "Case study you might like", body: "Quick proof point..." },
          { id: "ds4", sequence_id: "demo-1", step_order: 4, channel: "email", delay_days: 9, subject: "One question, {{first_name}}", body: "No pitch this time..." },
        ],
      },
    },
  },
  {
    id: "mid-flight",
    label: "Mid-flight (live with enrollments)",
    description: "An active sequence with 47 prospects mid-cadence, 12 replies pausing them automatically.",
    hints: [
      "Live sequences auto-pause an enrollment when the prospect replies",
      "Editing steps only affects future sends, not in-flight messages",
      "The Save All Steps button is disabled when day numbers collide",
    ],
    data: {
      sequences: [
        { id: "demo-2", name: "Q2 Coach Outbound — Live", description: "47 enrolled / 12 replied / 8 booked", is_active: true, created_at: new Date(Date.now() - 12 * 86400000).toISOString() },
        { id: "demo-3", name: "Referral Warm Path (4-touch)", description: "Lighter cadence for warm intros", is_active: true, created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
      ],
      stepsBySeq: {
        "demo-2": [
          { id: "ds5", sequence_id: "demo-2", step_order: 1, channel: "email", delay_days: 0, subject: "{{first_name}}, idea for {{company}}", body: "Hi {{first_name}}..." },
          { id: "ds6", sequence_id: "demo-2", step_order: 2, channel: "email", delay_days: 2, subject: "Re: idea", body: "Bumping..." },
          { id: "ds7", sequence_id: "demo-2", step_order: 3, channel: "email", delay_days: 5, subject: "Quick case study", body: "Proof point..." },
          { id: "ds8", sequence_id: "demo-2", step_order: 4, channel: "email", delay_days: 9, subject: "One question", body: "No pitch..." },
          { id: "ds9", sequence_id: "demo-2", step_order: 5, channel: "email", delay_days: 14, subject: "Free playbook", body: "Here's the playbook..." },
          { id: "ds10", sequence_id: "demo-2", step_order: 6, channel: "email", delay_days: 21, subject: "Should I close your file?", body: "Final ask..." },
          { id: "ds11", sequence_id: "demo-2", step_order: 7, channel: "email", delay_days: 30, subject: "Last note", body: "Closing the loop..." },
        ],
        "demo-3": [
          { id: "ds12", sequence_id: "demo-3", step_order: 1, channel: "email", delay_days: 0, subject: "Quick question, {{first_name}}", body: "Warm intro from..." },
          { id: "ds13", sequence_id: "demo-3", step_order: 2, channel: "email", delay_days: 3, subject: "Re: quick question", body: "Floating back..." },
          { id: "ds14", sequence_id: "demo-3", step_order: 3, channel: "email", delay_days: 7, subject: "Last note", body: "Not wanting to clutter..." },
          { id: "ds15", sequence_id: "demo-3", step_order: 4, channel: "email", delay_days: 14, subject: "Sharing the playbook", body: "Here's the playbook..." },
        ],
      },
    },
  },
  {
    id: "reply-paused",
    label: "Reply-paused (auto-stopped)",
    description: "A sequence that auto-paused 18 enrollments after high reply volume — a good problem.",
    hints: [
      "Auto-pause keeps you from looking spammy when prospects engage",
      "Manually resume an enrollment only after you've replied personally",
      "High reply rates often mean your subject lines are working — clone the sequence",
    ],
    data: {
      sequences: [{ id: "demo-4", name: "Founder Outbound (paused — 18 replies)", description: "Auto-paused after surge of replies", is_active: false, created_at: new Date(Date.now() - 5 * 86400000).toISOString() }],
      stepsBySeq: {
        "demo-4": [
          { id: "ds16", sequence_id: "demo-4", step_order: 1, channel: "email", delay_days: 0, subject: "Founder-to-founder ask", body: "Hi {{first_name}}..." },
          { id: "ds17", sequence_id: "demo-4", step_order: 2, channel: "email", delay_days: 3, subject: "Re: founder-to-founder", body: "Bumping..." },
          { id: "ds18", sequence_id: "demo-4", step_order: 3, channel: "email", delay_days: 7, subject: "Final note", body: "Closing the loop..." },
        ],
      },
    },
  },
];

interface Sequence {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

interface Step {
  id: string;
  sequence_id: string;
  step_order: number;
  channel: string;
  delay_days: number;
  subject: string | null;
  body: string | null;
}

const STARTER_TEMPLATES = [
  {
    name: "7-Touch Cold Outreach",
    description: "Industry-standard Day 0 → 2 → 5 → 9 → 14 → 21 → 30 cadence for cold prospects",
    steps: [
      { delay_days: 0, subject: "{{first_name}}, quick idea for {{company}}", body: "Hi {{first_name}},\n\nSaw what {{company}} is building. I help leaders like you book 5-10 qualified discovery calls per month without paid ads.\n\nOpen to a 15-min look next week?\n\n— Coach Lyman" },
      { delay_days: 2, subject: "Re: {{first_name}}, quick idea for {{company}}", body: "Hi {{first_name}},\n\nBumping this up in case it got buried. One question: is booking more discovery calls a priority this quarter?\n\nIf yes, I'll send the 1-page playbook.\n\n— Coach Lyman" },
      { delay_days: 5, subject: "Case study you might like", body: "Hi {{first_name}},\n\nQuick proof point: a coach in your space went from 2 to 11 booked calls/month in 6 weeks using this exact framework.\n\nWant the breakdown?\n\n— Coach Lyman" },
      { delay_days: 9, subject: "One question, {{first_name}}", body: "Hi {{first_name}},\n\nNo pitch this time. Just curious: what's the #1 bottleneck in your client acquisition right now?\n\nHappy to share what's working for similar coaches if useful.\n\n— Coach Lyman" },
      { delay_days: 14, subject: "Free playbook (no strings)", body: "Hi {{first_name}},\n\nHere's the 1-page coach client acquisition playbook regardless: https://coachlyman.com/playbook\n\nUse it however you like.\n\n— Coach Lyman" },
      { delay_days: 21, subject: "Should I close your file?", body: "Hi {{first_name}},\n\nNot wanting to clutter your inbox. If now isn't the right time, just reply 'close' and I'll move on.\n\nIf timing changes later, my door's open.\n\n— Coach Lyman" },
      { delay_days: 30, subject: "Last note from me", body: "Hi {{first_name}},\n\nFinal check-in. Closing the loop on my end unless I hear back.\n\nWishing you and {{company}} continued momentum either way.\n\n— Coach Lyman" },
    ],
  },
  {
    name: "4-Touch Coach Outreach",
    description: "Lighter Day 0 → 3 → 7 → 14 cadence for warm or referral leads",
    steps: [
      { delay_days: 0, subject: "Quick question, {{first_name}}", body: "Hi {{first_name}},\n\nI noticed {{company}} works with leaders in your space. I help coaches book 5-10 qualified discovery calls per month without paid ads.\n\nWorth a 15-min look?\n\n— Coach Lyman" },
      { delay_days: 3, subject: "Re: Quick question, {{first_name}}", body: "Hi {{first_name}},\n\nFloating this back up. Just need a yes/no on whether booking more discovery calls is a priority this quarter.\n\nIf yes, I'll send you the 1-page playbook.\n\n— Coach Lyman" },
      { delay_days: 7, subject: "Last note from me", body: "Hi {{first_name}},\n\nNot wanting to clutter your inbox. If now isn't the right time, no worries — I'll close the loop on my end.\n\nIf you want the playbook anyway, just reply 'send'.\n\n— Coach Lyman" },
      { delay_days: 14, subject: "Sharing the playbook anyway", body: "Hi {{first_name}},\n\nHere's the 1-page coach client acquisition playbook regardless: https://coachlyman.com/playbook\n\nUse it as you see fit. Door's open if you want to talk.\n\n— Coach Lyman" },
    ],
  },
];

function OutreachSequencerInner() {
  const { toast } = useToast();
  const { enabled: demoEnabled, scenario } = useDemoMode<DemoData>();
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [activeSeq, setActiveSeq] = useState<Sequence | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<OutreachTemplate | null>(null);

  const loadSequences = async () => {
    if (demoEnabled) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase
      .from("outreach_sequences")
      .select("*")
      .eq("user_id", u.user.id)
      .order("created_at", { ascending: false });
    setSequences(data ?? []);
    if (data?.length && !activeSeq) loadSteps(data[0]);
  };

  const loadSteps = async (seq: Sequence) => {
    setActiveSeq(seq);
    if (demoEnabled && scenario) {
      setSteps(scenario.data.stepsBySeq[seq.id] ?? []);
      return;
    }
    const { data } = await supabase
      .from("outreach_steps")
      .select("*")
      .eq("sequence_id", seq.id)
      .order("step_order", { ascending: true });
    setSteps(data ?? []);
  };

  useEffect(() => { loadSequences(); }, []);

  // When demo mode toggles or scenario changes, swap data
  useEffect(() => {
    if (demoEnabled && scenario) {
      setSequences(scenario.data.sequences);
      const first = scenario.data.sequences[0];
      if (first) {
        setActiveSeq(first);
        setSteps(scenario.data.stepsBySeq[first.id] ?? []);
      } else {
        setActiveSeq(null);
        setSteps([]);
      }
    } else if (!demoEnabled) {
      setActiveSeq(null);
      setSteps([]);
      loadSequences();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoEnabled, scenario?.id]);

  const createSequence = async (template?: typeof STARTER_TEMPLATES[0]) => {
    setLoading(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data: seq, error } = await supabase
        .from("outreach_sequences")
        .insert({
          user_id: u.user.id,
          name: template?.name ?? "New Sequence",
          description: template?.description ?? null,
          is_active: false,
        })
        .select()
        .single();
      if (error) throw error;

      if (template) {
        const stepRows = template.steps.map((s, i) => ({
          sequence_id: seq.id,
          step_order: i + 1,
          channel: "email",
          delay_days: s.delay_days,
          subject: s.subject,
          body: s.body,
        }));
        await supabase.from("outreach_steps").insert(stepRows);
      }

      toast({ title: "Sequence created", description: template?.name ?? "Empty sequence ready to edit" });
      await loadSequences();
      loadSteps(seq);
    } catch (e: any) {
      toast({ title: "Failed", description: e.message, variant: "destructive" });
    } finally { setLoading(false); }
  };

  const addStep = async () => {
    if (!activeSeq) return;
    const nextOrder = (steps[steps.length - 1]?.step_order ?? 0) + 1;
    const lastDelay = steps[steps.length - 1]?.delay_days ?? 0;
    const { data, error } = await supabase
      .from("outreach_steps")
      .insert({
        sequence_id: activeSeq.id,
        step_order: nextOrder,
        channel: "email",
        delay_days: lastDelay + 3,
        subject: "",
        body: "",
      })
      .select()
      .single();
    if (error) return toast({ title: "Failed", description: error.message, variant: "destructive" });
    setSteps([...steps, data]);
  };

  const updateStep = (id: string, patch: Partial<Step>) => {
    setSteps(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const duplicateDays = (() => {
    const counts = new Map<number, number>();
    steps.forEach((s) => counts.set(s.delay_days, (counts.get(s.delay_days) ?? 0) + 1));
    return new Set(Array.from(counts.entries()).filter(([, n]) => n > 1).map(([d]) => d));
  })();
  const hasDuplicates = duplicateDays.size > 0;

  const saveSteps = async () => {
    if (hasDuplicates) {
      return toast({
        title: "Duplicate delay days",
        description: `Day ${Array.from(duplicateDays).join(", ")} used by multiple steps. Each step needs a unique day.`,
        variant: "destructive",
      });
    }
    setSaving(true);
    try {
      for (const s of steps) {
        await supabase
          .from("outreach_steps")
          .update({ delay_days: s.delay_days, subject: s.subject, body: s.body })
          .eq("id", s.id);
      }
      toast({ title: "Saved", description: `${steps.length} step(s) updated` });
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  const deleteStep = async (id: string) => {
    await supabase.from("outreach_steps").delete().eq("id", id);
    setSteps(steps.filter((s) => s.id !== id));
  };

  const toggleActive = async () => {
    if (!activeSeq) return;
    const next = !activeSeq.is_active;
    await supabase.from("outreach_sequences").update({ is_active: next }).eq("id", activeSeq.id);
    setActiveSeq({ ...activeSeq, is_active: next });
    setSequences(sequences.map((s) => (s.id === activeSeq.id ? { ...s, is_active: next } : s)));
  };

  const deleteSequence = async (id: string) => {
    if (!confirm("Delete sequence and all steps + enrollments?")) return;
    await supabase.from("outreach_sequences").delete().eq("id", id);
    if (activeSeq?.id === id) { setActiveSeq(null); setSteps([]); }
    loadSequences();
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Outreach Sequencer</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Build multi-touch email cadences. Auto-pause on reply. Tokens: <code>{`{{first_name}}`}</code> <code>{`{{company}}`}</code>
        </p>
      </div>

      <DemoModeBar />

      <HowThisWorks
        storageKey="outreach-sequencer"
        title="How the Outreach Sequencer works"
        steps={[
          "Pick a starter template (7-touch cold or 4-touch warm) or click New for a blank sequence.",
          "Customize each step's day offset, subject line, and body. Use {{first_name}} and {{company}} for personalization.",
          "Toggle the sequence Live to enroll prospects from the Prospects tab.",
          "Replies auto-pause that prospect's enrollment so you never look spammy.",
        ]}
        tips={[
          "Keep day offsets unique — duplicates are blocked from saving.",
          "7-touch is industry standard for cold outreach; 4-touch fits warm/referral leads.",
          "Edit steps anytime — changes only affect future sends, not in-flight messages.",
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
        {/* Sidebar */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">My Sequences</h3>
            <Button size="sm" variant="outline" onClick={() => createSequence()} disabled={loading}>
              <Plus className="w-3 h-3 mr-1" /> New
            </Button>
          </div>

          {sequences.length === 0 && (
            <div className="text-xs text-muted-foreground space-y-2">
              <p>No sequences yet. Start with a template:</p>
              {STARTER_TEMPLATES.map((t) => (
                <Button key={t.name} size="sm" variant="secondary" className="w-full justify-start text-left h-auto py-2 whitespace-normal" onClick={() => setPreviewTemplate(t)}>
                  <div className="min-w-0 w-full">
                    <div className="font-medium break-words">{t.name}</div>
                    <div className="text-[10px] text-secondary-foreground break-words leading-snug">{t.description}</div>
                  </div>
                </Button>
              ))}
            </div>
          )}

          <div className="space-y-1">
            {sequences.map((s) => (
              <button
                key={s.id}
                onClick={() => loadSteps(s)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${activeSeq?.id === s.id ? "bg-primary/10 border border-primary/30" : "hover:bg-muted"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">{s.name}</span>
                  {s.is_active && <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]">live</Badge>}
                </div>
                {s.description && <div className="text-[10px] text-muted-foreground truncate mt-0.5">{s.description}</div>}
              </button>
            ))}
          </div>
        </Card>

        {/* Editor */}
        <Card className="p-6 space-y-4">
          {!activeSeq ? (
            <div className="text-center text-muted-foreground py-12">
              <Mail className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p>Select or create a sequence to start editing.</p>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
                <div className="flex-1">
                  <Input
                    value={activeSeq.name}
                    onChange={(e) => setActiveSeq({ ...activeSeq, name: e.target.value })}
                    onBlur={async (e) => {
                      await supabase.from("outreach_sequences").update({ name: e.target.value }).eq("id", activeSeq.id);
                      loadSequences();
                    }}
                    className="font-semibold text-lg border-0 px-0 shadow-none focus-visible:ring-0"
                  />
                  <Input
                    value={activeSeq.description ?? ""}
                    placeholder="Add a description..."
                    onChange={(e) => setActiveSeq({ ...activeSeq, description: e.target.value })}
                    onBlur={async (e) => {
                      await supabase.from("outreach_sequences").update({ description: e.target.value }).eq("id", activeSeq.id);
                    }}
                    className="text-xs text-muted-foreground border-0 px-0 shadow-none focus-visible:ring-0 mt-1"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted">
                    <Switch checked={activeSeq.is_active} onCheckedChange={toggleActive} />
                    <span className="text-xs">{activeSeq.is_active ? <span className="text-emerald-400 flex items-center gap-1"><Play className="w-3 h-3" /> Live</span> : <span className="text-muted-foreground flex items-center gap-1"><Pause className="w-3 h-3" /> Paused</span>}</span>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => deleteSequence(activeSeq.id)}>
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {steps.map((s, i) => (
                  <Card key={s.id} className="p-4 bg-muted/30">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="font-mono">Step {i + 1}</Badge>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          <span>Day</span>
                          <Input
                            type="number"
                            value={s.delay_days}
                            onChange={(e) => updateStep(s.id, { delay_days: parseInt(e.target.value) || 0 })}
                            className={`w-16 h-7 text-xs ${duplicateDays.has(s.delay_days) ? "border-destructive ring-1 ring-destructive" : ""}`}
                            min={0}
                          />
                          {duplicateDays.has(s.delay_days) && (
                            <span className="text-[10px] text-destructive ml-1">duplicate</span>
                          )}
                        </div>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => deleteStep(s.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <Input
                        value={s.subject ?? ""}
                        onChange={(e) => updateStep(s.id, { subject: e.target.value })}
                        placeholder="Subject line..."
                        className="font-medium"
                      />
                      <Textarea
                        value={s.body ?? ""}
                        onChange={(e) => updateStep(s.id, { body: e.target.value })}
                        placeholder="Email body..."
                        rows={6}
                        className="font-mono text-xs"
                      />
                    </div>
                  </Card>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={addStep}>
                  <Plus className="w-3 h-3 mr-1" /> Add Step
                </Button>
                <Button size="sm" onClick={saveSteps} disabled={saving || steps.length === 0 || hasDuplicates}>
                  {saving ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Save className="w-3 h-3 mr-1" />}
                  {hasDuplicates ? "Fix duplicate days" : "Save All Steps"}
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>

      <TemplatePreviewDialog
        template={previewTemplate}
        open={!!previewTemplate}
        onOpenChange={(o) => { if (!o) setPreviewTemplate(null); }}
        saving={loading}
        onConfirm={async (edited) => {
          await createSequence(edited);
          setPreviewTemplate(null);
        }}
      />
    </div>
  );
}

export function OutreachSequencer() {
  return (
    <DemoModeProvider storageKey="demo:outreach-sequencer" scenarios={DEMO_SCENARIOS}>
      <OutreachSequencerInner />
    </DemoModeProvider>
  );
}

export default OutreachSequencer;
