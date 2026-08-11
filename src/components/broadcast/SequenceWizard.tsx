import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ArrowLeft, ArrowRight, Check, Clock, Loader2, Mail, Plus, Trash2, Zap,
} from "lucide-react";
import { wrapPlainText } from "./emailLayout";

interface Props {
  onDone: () => void;
  onCancel: () => void;
}

type DraftStep = {
  subject: string;
  body: string;
  delayValue: number;
  delayUnit: "hours" | "days";
};

const TRIGGERS = [
  { value: "signup", label: "Signup / Welcome", help: "Starts when a new contact joins a list or fills a form." },
  { value: "webinar_registration", label: "Webinar Registration", help: "Starts when someone registers for a webinar or event." },
  { value: "event_attendance", label: "Event Attendance", help: "Starts after a contact attends an event." },
  { value: "manual", label: "Manual Enrollment", help: "You add contacts to this sequence yourself." },
];

const PRESETS: Record<string, DraftStep[]> = {
  welcome: [
    { subject: "Welcome aboard", body: "Hi {{first_name}},\n\nThanks for joining. Here is what to expect over the next few days.", delayValue: 0, delayUnit: "hours" },
    { subject: "The one thing most people skip", body: "Hi {{first_name}},\n\nQuick idea you can use today.", delayValue: 2, delayUnit: "days" },
    { subject: "Ready for the next step?", body: "Hi {{first_name}},\n\nHere is how we can work together.", delayValue: 5, delayUnit: "days" },
  ],
  followup: [
    { subject: "Did you grab the guide?", body: "Hi {{first_name}},\n\nJust making sure you saw this.", delayValue: 3, delayUnit: "days" },
    { subject: "Last call", body: "Hi {{first_name}},\n\nClosing the loop on this one.", delayValue: 7, delayUnit: "days" },
  ],
  blank: [
    { subject: "", body: "", delayValue: 0, delayUnit: "hours" },
  ],
};

const toHours = (s: DraftStep) => (s.delayUnit === "days" ? s.delayValue * 24 : s.delayValue);

export default function SequenceWizard({ onDone, onCancel }: Props) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState("signup");
  const [activate, setActivate] = useState(false);
  const [steps, setSteps] = useState<DraftStep[]>(PRESETS.welcome);

  const updateStep = (i: number, patch: Partial<DraftStep>) =>
    setSteps((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));

  const addStep = () =>
    setSteps((prev) => [...prev, { subject: "", body: "", delayValue: 3, delayUnit: "days" }]);

  const removeStep = (i: number) =>
    setSteps((prev) => (prev.length === 1 ? prev : prev.filter((_, idx) => idx !== i)));

  const canContinue =
    step === 1 ? name.trim().length > 1 : step === 2 ? steps.every((s) => s.subject.trim() && s.body.trim()) : true;

  const cumulative = steps.reduce<number[]>((acc, s, i) => {
    const prev = i === 0 ? 0 : acc[i - 1];
    acc.push(prev + toHours(s));
    return acc;
  }, []);

  const formatWhen = (hours: number) =>
    hours === 0 ? "Immediately" : hours % 24 === 0 ? `Day ${hours / 24}` : `${hours}h after trigger`;

  const save = async () => {
    setSaving(true);
    try {
      const { data: seq, error } = await supabase
        .from("broadcast_sequences")
        .insert({ name: name.trim(), trigger_type: trigger, is_active: activate })
        .select("id, name")
        .single();
      if (error) throw error;

      const rows = steps.map((s, i) => ({
        sequence_id: seq.id,
        step_order: i + 1,
        delay_hours: toHours(s),
        subject: s.subject.trim(),
        html_body: wrapPlainText(s.subject.trim(), s.body),
      }));
      const { error: stepErr } = await supabase.from("broadcast_sequence_steps").insert(rows);
      if (stepErr) throw stepErr;

      toast.success(`Sequence "${seq.name}" created with ${rows.length} steps`);
      onDone();
    } catch (err: any) {
      toast.error(err.message || "Could not create sequence");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-accent/30">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5" /> Automation wizard</CardTitle>
            <CardDescription>Set the trigger, write the follow-ups, choose the delays.</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>Close</Button>
        </div>
        <div className="flex items-center gap-2 pt-4">
          {["Trigger", "Follow-ups", "Review"].map((label, i) => {
            const n = i + 1;
            const active = step === n;
            const done = step > n;
            return (
              <div key={label} className="flex items-center gap-2">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    active ? "bg-primary text-primary-foreground" : done ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : n}
                </div>
                <span className={`text-sm ${active ? "font-semibold" : "text-muted-foreground"}`}>{label}</span>
                {n < 3 && <div className="h-px w-6 bg-border" />}
              </div>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <Label>Sequence name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Webinar follow-up (21 days)" />
            </div>
            <div>
              <Label>What starts this sequence?</Label>
              <Select value={trigger} onValueChange={setTrigger}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TRIGGERS.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                {TRIGGERS.find((t) => t.value === trigger)?.help}
              </p>
            </div>
            <div>
              <Label>Start from a shape</Label>
              <div className="grid gap-2 sm:grid-cols-3 mt-2">
                {[
                  { key: "welcome", label: "Welcome (3 emails)" },
                  { key: "followup", label: "Follow-up (2 emails)" },
                  { key: "blank", label: "Blank (1 email)" },
                ].map((p) => (
                  <Button key={p.key} type="button" variant="outline" size="sm" onClick={() => setSteps(PRESETS[p.key].map((s) => ({ ...s })))}>
                    {p.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {steps.map((s, i) => (
              <Card key={i} className="bg-muted/30">
                <CardContent className="pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="gap-1"><Mail className="h-3 w-3" /> Email {i + 1}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => removeStep(i)} disabled={steps.length === 1}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                    <div>
                      <Label>Subject</Label>
                      <Input value={s.subject} onChange={(e) => updateStep(i, { subject: e.target.value })} placeholder="Did you grab the guide?" />
                    </div>
                    <div>
                      <Label>Wait</Label>
                      <Input
                        type="number"
                        min={0}
                        className="w-24"
                        value={s.delayValue}
                        onChange={(e) => updateStep(i, { delayValue: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </div>
                    <div>
                      <Label className="sr-only">Unit</Label>
                      <Select value={s.delayUnit} onValueChange={(v) => updateStep(i, { delayUnit: v as DraftStep["delayUnit"] })}>
                        <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hours">hours</SelectItem>
                          <SelectItem value="days">days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>Message</Label>
                    <Textarea
                      rows={5}
                      value={s.body}
                      onChange={(e) => updateStep(i, { body: e.target.value })}
                      placeholder={"Hi {{first_name}},\n\n..."}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Merge tags: {"{{first_name}}"}, {"{{name}}"}, {"{{email}}"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" size="sm" onClick={addStep}>
              <Plus className="h-4 w-4 mr-1" /> Add follow-up email
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="rounded-lg border p-4">
              <p className="font-semibold">{name || "Untitled sequence"}</p>
              <p className="text-sm text-muted-foreground">
                Trigger: {TRIGGERS.find((t) => t.value === trigger)?.label}
              </p>
            </div>
            <div className="space-y-2">
              {steps.map((s, i) => (
                <div key={i} className="flex items-start gap-3 rounded-lg border p-3">
                  <Badge variant="secondary" className="gap-1 shrink-0">
                    <Clock className="h-3 w-3" /> {formatWhen(cumulative[i])}
                  </Badge>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{s.subject || "(no subject)"}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{s.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="font-medium">Activate now</p>
                <p className="text-xs text-muted-foreground">Leave off to save it paused and review the steps first.</p>
              </div>
              <Switch checked={activate} onCheckedChange={setActivate} />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <Button variant="ghost" onClick={() => (step === 1 ? onCancel() : setStep(step - 1))}>
            <ArrowLeft className="h-4 w-4 mr-1" /> {step === 1 ? "Cancel" : "Back"}
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep(step + 1)} disabled={!canContinue}>
              Continue <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={save} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
              {activate ? "Create and activate" : "Create sequence"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
