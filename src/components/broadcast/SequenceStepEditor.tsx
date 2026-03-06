import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Eye, Save, ChevronLeft, ChevronRight, Mail, Clock,
  Loader2, ArrowLeft, Code, Send, MessageSquare,
} from "lucide-react";

type Step = {
  id: string;
  sequence_id: string;
  step_order: number;
  delay_hours: number;
  subject: string;
  html_body: string;
};

interface Props {
  sequenceId: string;
  sequenceName: string;
  onBack: () => void;
}

export default function SequenceStepEditor({ sequenceId, sequenceName, onBack }: Props) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<"preview" | "html">("preview");
  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [showTestInput, setShowTestInput] = useState(false);
  const [testPhone, setTestPhone] = useState("");
  const [sendingSms, setSendingSms] = useState(false);
  const [showSmsInput, setShowSmsInput] = useState(false);

  // Edit form state
  const [editSubject, setEditSubject] = useState("");
  const [editDelayHours, setEditDelayHours] = useState(0);
  const [editHtml, setEditHtml] = useState("");

  useEffect(() => {
    fetchSteps();
  }, [sequenceId]);

  const fetchSteps = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("broadcast_sequence_steps")
      .select("*")
      .eq("sequence_id", sequenceId)
      .order("step_order", { ascending: true });
    if (error) { toast.error(error.message); return; }
    setSteps((data || []) as Step[]);
    setLoading(false);
  };

  const currentStep = steps[selectedIdx];

  const startEditing = () => {
    if (!currentStep) return;
    setEditSubject(currentStep.subject);
    setEditDelayHours(currentStep.delay_hours);
    setEditHtml(currentStep.html_body);
    setEditing(true);
  };

  const saveStep = async () => {
    if (!currentStep) return;
    setSaving(true);
    const { error } = await supabase
      .from("broadcast_sequence_steps")
      .update({
        subject: editSubject,
        delay_hours: editDelayHours,
        html_body: editHtml,
      })
      .eq("id", currentStep.id);
    if (error) { toast.error(error.message); } else {
      toast.success("Step saved");
      setEditing(false);
      fetchSteps();
    }
    setSaving(false);
  };

  const cancelEdit = () => {
    setEditing(false);
  };

  const sendTestEmail = async () => {
    if (!currentStep || !testEmail.trim()) {
      toast.error("Enter a valid email address");
      return;
    }
    setSendingTest(true);
    try {
      const html = personalize(editing ? editHtml : currentStep.html_body);
      const subject = `[TEST] ${editing ? editSubject : currentStep.subject}`;
      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: {
          test: true,
          to: testEmail.trim(),
          subject,
          html_body: html,
        },
      });
      if (error) throw error;
      toast.success(`Test email sent to ${testEmail.trim()}`);
      setShowTestInput(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to send test email");
    } finally {
      setSendingTest(false);
    }
  };

  const sendTestSms = async () => {
    if (!currentStep || !testPhone.trim()) {
      toast.error("Enter a valid phone number");
      return;
    }
    setSendingSms(true);
    try {
      const subject = editing ? editSubject : currentStep.subject;
      const smsBody = `[TEST] ${subject} — This is a test of your email sequence step. View the full email at coachlyman.com/admin/broadcasts`;
      const { data, error } = await supabase.functions.invoke("send-sms", {
        body: {
          test: true,
          phone: testPhone.trim(),
          name: "Test",
          message: smsBody,
        },
      });
      if (error) throw error;
      toast.success(`Test SMS sent to ${testPhone.trim()}`);
      setShowSmsInput(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to send test SMS");
    } finally {
      setSendingSms(false);
    }
  };

  const personalize = (html: string) =>
    html
      .replace(/\{\{name\}\}/g, "Marcus")
      .replace(/\{\{agency\}\}/g, "Lyman Care Services")
      .replace(/\{\{email\}\}/g, "marcus@example.com");

  const delayToDay = (stepIdx: number): number => {
    let totalHours = 0;
    for (let i = 0; i <= stepIdx; i++) {
      totalHours += steps[i]?.delay_hours || 0;
    }
    return Math.round(totalHours / 24);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (steps.length === 0) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Sequences
        </Button>
        <p className="text-center text-muted-foreground py-12">No steps in this sequence yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div>
            <h3 className="font-semibold text-lg">{sequenceName}</h3>
            <p className="text-sm text-muted-foreground">{steps.length} emails in sequence</p>
          </div>
        </div>
      </div>

      {/* Step timeline */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {steps.map((step, idx) => (
          <button
            key={step.id}
            onClick={() => { setSelectedIdx(idx); setEditing(false); }}
            className={`flex-shrink-0 flex flex-col items-center gap-1 px-4 py-3 rounded-lg border transition-all text-left min-w-[140px] ${
              selectedIdx === idx
                ? "border-accent bg-accent/10 shadow-sm"
                : "border-border hover:border-accent/40"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-accent" />
              <span className="text-xs font-bold text-accent">Day {delayToDay(idx)}</span>
            </div>
            <span className="text-xs text-foreground font-medium truncate max-w-[120px]">
              {step.subject.length > 28 ? step.subject.slice(0, 28) + "…" : step.subject}
            </span>
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Clock className="h-2.5 w-2.5" /> {step.delay_hours}h delay
            </span>
          </button>
        ))}
      </div>

      {currentStep && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left: Step details & editor */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    Step {selectedIdx + 1}: Day {delayToDay(selectedIdx)}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      disabled={selectedIdx === 0}
                      onClick={() => { setSelectedIdx(selectedIdx - 1); setEditing(false); }}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      disabled={selectedIdx === steps.length - 1}
                      onClick={() => { setSelectedIdx(selectedIdx + 1); setEditing(false); }}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {!editing ? (
                  <>
                    <div>
                      <Label className="text-xs text-muted-foreground">Subject</Label>
                      <p className="font-medium text-sm mt-1">{currentStep.subject}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Delay</Label>
                      <p className="text-sm mt-1">{currentStep.delay_hours} hours after previous step</p>
                    </div>
                    <div className="flex gap-2 pt-2 flex-wrap">
                      <Button size="sm" onClick={startEditing}>
                        Edit Step
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline">
                            <Code className="h-3 w-3 mr-1" /> View HTML
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>HTML Source — Step {selectedIdx + 1}</DialogTitle>
                          </DialogHeader>
                          <Textarea
                            value={currentStep.html_body}
                            readOnly
                            rows={30}
                            className="font-mono text-xs"
                          />
                        </DialogContent>
                      </Dialog>
                      <Button size="sm" variant="outline" onClick={() => { setShowTestInput(!showTestInput); setShowSmsInput(false); }}>
                        <Send className="h-3 w-3 mr-1" /> Send Test Email
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => { setShowSmsInput(!showSmsInput); setShowTestInput(false); }}>
                        <MessageSquare className="h-3 w-3 mr-1" /> Send Test SMS
                      </Button>
                    </div>
                    {showTestInput && (
                      <div className="flex gap-2 items-end pt-2">
                        <div className="flex-1">
                          <Label className="text-xs">Recipient email</Label>
                          <Input
                            type="email"
                            placeholder="you@example.com"
                            value={testEmail}
                            onChange={e => setTestEmail(e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <Button size="sm" onClick={sendTestEmail} disabled={sendingTest}>
                          {sendingTest ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Send className="h-4 w-4 mr-1" />}
                          Send
                        </Button>
                      </div>
                    )}
                    {showSmsInput && (
                      <div className="flex gap-2 items-end pt-2">
                        <div className="flex-1">
                          <Label className="text-xs">Recipient phone</Label>
                          <Input
                            type="tel"
                            placeholder="+1 (555) 123-4567"
                            value={testPhone}
                            onChange={e => setTestPhone(e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <Button size="sm" onClick={sendTestSms} disabled={sendingSms}>
                          {sendingSms ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <MessageSquare className="h-4 w-4 mr-1" />}
                          Send
                        </Button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <Label>Subject Line</Label>
                      <Input
                        value={editSubject}
                        onChange={e => setEditSubject(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Delay (hours after previous step)</Label>
                      <Input
                        type="number"
                        value={editDelayHours}
                        onChange={e => setEditDelayHours(parseInt(e.target.value) || 0)}
                        className="mt-1 w-32"
                      />
                    </div>
                    <div>
                      <Label>Email Body (HTML)</Label>
                      <p className="text-xs text-muted-foreground mb-1">
                        Use {"{{name}}"}, {"{{agency}}"}, {"{{email}}"} for personalization
                      </p>
                      <Textarea
                        value={editHtml}
                        onChange={e => setEditHtml(e.target.value)}
                        rows={16}
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" onClick={saveStep} disabled={saving}>
                        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
                        Save Changes
                      </Button>
                      <Button size="sm" variant="outline" onClick={cancelEdit}>
                        Cancel
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Sequence overview */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Sequence Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {steps.map((step, idx) => (
                    <div
                      key={step.id}
                      className={`flex items-center gap-3 p-2 rounded text-sm cursor-pointer transition-colors ${
                        selectedIdx === idx ? "bg-accent/10 font-medium" : "hover:bg-muted/50"
                      }`}
                      onClick={() => { setSelectedIdx(idx); setEditing(false); }}
                    >
                      <Badge variant={selectedIdx === idx ? "default" : "outline"} className="text-[10px] min-w-[50px] justify-center">
                        Day {delayToDay(idx)}
                      </Badge>
                      <span className="truncate text-xs">{step.subject}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Live preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Email Preview</span>
              </div>
              <Badge variant="outline" className="text-xs">
                From: Dr. Marcus Lyman &lt;info@coachlyman.com&gt;
              </Badge>
            </div>

            <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
              <div className="bg-muted/50 px-4 py-2 border-b flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-3 h-3 rounded-full bg-destructive/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <span className="text-xs text-muted-foreground ml-2 truncate">
                  Subject: {editing ? editSubject : currentStep.subject}
                </span>
              </div>
              <iframe
                srcDoc={personalize(editing ? editHtml : currentStep.html_body)}
                className="w-full border-0"
                style={{ height: "680px" }}
                title="Email Preview"
                sandbox="allow-same-origin"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
