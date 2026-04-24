import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, Loader2, Check } from "lucide-react";

export interface TemplateStep {
  delay_days: number;
  subject: string;
  body: string;
}

export interface OutreachTemplate {
  name: string;
  description: string;
  steps: TemplateStep[];
}

interface Props {
  template: OutreachTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (template: OutreachTemplate) => Promise<void> | void;
  saving?: boolean;
}

export function TemplatePreviewDialog({ template, open, onOpenChange, onConfirm, saving }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState<TemplateStep[]>([]);

  useEffect(() => {
    if (template) {
      setName(template.name);
      setDescription(template.description);
      setSteps(template.steps.map((s) => ({ ...s })));
    }
  }, [template]);

  const updateStep = (i: number, patch: Partial<TemplateStep>) => {
    setSteps((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  };

  const duplicateDays = (() => {
    const counts = new Map<number, number>();
    steps.forEach((s) => counts.set(s.delay_days, (counts.get(s.delay_days) ?? 0) + 1));
    return new Set(Array.from(counts.entries()).filter(([, n]) => n > 1).map(([d]) => d));
  })();
  const hasDuplicates = duplicateDays.size > 0;

  const handleConfirm = async () => {
    if (hasDuplicates || !template) return;
    await onConfirm({ name, description, steps });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Preview & Customize Template</DialogTitle>
          <DialogDescription>
            Edit the subject lines and body copy for each step before creating your sequence. Tokens like{" "}
            <code className="text-xs">{`{{first_name}}`}</code> and <code className="text-xs">{`{{company}}`}</code> are personalized at send time.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pb-2">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Sequence Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Description</label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1" />
          </div>
        </div>

        <ScrollArea className="flex-1 -mx-6 px-6">
          <div className="space-y-3 pb-4">
            {steps.map((s, i) => (
              <Card key={i} className="p-4 bg-muted/30">
                <div className="flex items-center gap-3 mb-3">
                  <Badge variant="outline" className="font-mono">Step {i + 1}</Badge>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>Day</span>
                    <Input
                      type="number"
                      min={0}
                      value={s.delay_days}
                      onChange={(e) => updateStep(i, { delay_days: parseInt(e.target.value) || 0 })}
                      className={`w-16 h-7 text-xs ${duplicateDays.has(s.delay_days) ? "border-destructive ring-1 ring-destructive" : ""}`}
                    />
                    {duplicateDays.has(s.delay_days) && (
                      <span className="text-[10px] text-destructive">duplicate</span>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Input
                    value={s.subject}
                    onChange={(e) => updateStep(i, { subject: e.target.value })}
                    placeholder="Subject line..."
                    className="font-medium"
                  />
                  <Textarea
                    value={s.body}
                    onChange={(e) => updateStep(i, { body: e.target.value })}
                    placeholder="Email body..."
                    rows={6}
                    className="font-mono text-xs"
                  />
                </div>
              </Card>
            ))}
          </div>
        </ScrollArea>

        <DialogFooter className="border-t pt-4">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={saving || hasDuplicates || !name.trim()}>
            {saving ? (
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            ) : (
              <Check className="w-3 h-3 mr-1" />
            )}
            {hasDuplicates ? "Fix duplicate days" : `Create sequence (${steps.length} steps)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default TemplatePreviewDialog;
