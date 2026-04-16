import { useState, useEffect } from "react";
import { Plus, Play, Pause, CheckCircle2, ArrowRight, Zap, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string | null;
  workflow_type: string;
  steps: any[];
  is_active: boolean;
}

interface WorkflowRun {
  id: string;
  workflow_id: string;
  record_label: string | null;
  current_step: number;
  status: string;
  started_at: string;
}

const PRESET_WORKFLOWS = [
  {
    name: "Lead to Client Pipeline",
    description: "Automate the journey from new lead to active client",
    workflow_type: "lead_to_client",
    steps: [
      { name: "Lead Captured", action: "log_lead", auto: true },
      { name: "Initial Outreach", action: "send_email", auto: false },
      { name: "Discovery Call Scheduled", action: "schedule_call", auto: false },
      { name: "Proposal Sent", action: "create_proposal", auto: false },
      { name: "Contract Signed", action: "create_agreement", auto: false },
      { name: "Onboarding Started", action: "start_project", auto: true },
      { name: "Client Active", action: "mark_active", auto: true },
    ],
  },
  {
    name: "Project Delivery Pipeline",
    description: "Track project from kickoff to completion",
    workflow_type: "project_delivery",
    steps: [
      { name: "Project Kickoff", action: "create_project", auto: true },
      { name: "Requirements Gathered", action: "log_requirements", auto: false },
      { name: "In Progress", action: "start_work", auto: false },
      { name: "Review & QA", action: "review", auto: false },
      { name: "Client Approval", action: "request_approval", auto: false },
      { name: "Delivered", action: "mark_delivered", auto: true },
    ],
  },
  {
    name: "Invoice Collection Pipeline",
    description: "Automate payment follow-ups and collection",
    workflow_type: "invoice_collection",
    steps: [
      { name: "Invoice Created", action: "create_invoice", auto: true },
      { name: "Invoice Sent", action: "send_invoice", auto: true },
      { name: "Payment Reminder (7 days)", action: "send_reminder", auto: true },
      { name: "Follow-up Call", action: "schedule_call", auto: false },
      { name: "Final Notice", action: "send_final_notice", auto: true },
      { name: "Payment Received", action: "mark_paid", auto: false },
    ],
  },
];

const WorkflowAutomations = () => {
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => { load(); }, []);

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const [{ data: t }, { data: r }] = await Promise.all([
      supabase.from("erp_workflow_templates").select("*").eq("user_id", user.id).order("created_at"),
      supabase.from("erp_workflow_runs").select("*").eq("user_id", user.id).eq("status", "active").order("started_at", { ascending: false }).limit(20),
    ]);
    setTemplates((t as WorkflowTemplate[]) || []);
    setRuns((r as WorkflowRun[]) || []);
  };

  const installPreset = async (preset: typeof PRESET_WORKFLOWS[0]) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const existing = templates.find(t => t.workflow_type === preset.workflow_type);
    if (existing) {
      toast({ title: "Already installed", description: `${preset.name} is already set up.` });
      return;
    }
    await supabase.from("erp_workflow_templates").insert({
      name: preset.name,
      description: preset.description,
      workflow_type: preset.workflow_type,
      steps: preset.steps as any,
      user_id: user.id,
    });
    toast({ title: "Workflow installed", description: `${preset.name} is ready to use.` });
    await load();
  };

  const typeColors: Record<string, string> = {
    lead_to_client: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    project_delivery: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    invoice_collection: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  };

  return (
    <div className="space-y-6">
      {/* Preset Workflows */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Workflow Templates</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {PRESET_WORKFLOWS.map(preset => {
            const installed = templates.find(t => t.workflow_type === preset.workflow_type);
            return (
              <Card key={preset.workflow_type} className="bg-card/60">
                <CardContent className="pt-4 pb-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className={cn("text-[10px]", typeColors[preset.workflow_type])}>
                      {preset.workflow_type.replace(/_/g, " ")}
                    </Badge>
                    {installed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <h4 className="text-sm font-medium">{preset.name}</h4>
                  <p className="text-[11px] text-muted-foreground">{preset.description}</p>
                  <p className="text-[10px] text-muted-foreground/60">{preset.steps.length} steps</p>
                  {!installed ? (
                    <Button size="sm" variant="outline" className="w-full text-xs mt-1" onClick={() => installPreset(preset)}>
                      <Plus className="w-3 h-3 mr-1" /> Install
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" className="w-full text-xs mt-1" onClick={() => setExpanded(expanded === preset.workflow_type ? null : preset.workflow_type)}>
                      {expanded === preset.workflow_type ? <ChevronUp className="w-3 h-3 mr-1" /> : <ChevronDown className="w-3 h-3 mr-1" />}
                      View Steps
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Expanded Steps */}
      {expanded && (() => {
        const tmpl = templates.find(t => t.workflow_type === expanded);
        if (!tmpl) return null;
        return (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{tmpl.name} Steps</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-2">
                {(tmpl.steps as any[]).map((step, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/50 border border-border/40">
                      <span className="text-[10px] font-bold text-muted-foreground">{i + 1}</span>
                      <span className="text-xs">{step.name}</span>
                      {step.auto && <Zap className="w-3 h-3 text-amber-400" title="Automated" />}
                    </div>
                    {i < (tmpl.steps as any[]).length - 1 && <ArrowRight className="w-3 h-3 text-muted-foreground/40" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })()}

      {/* Active Runs */}
      {runs.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-3">Active Workflow Runs</h3>
          <div className="space-y-2">
            {runs.map(run => {
              const tmpl = templates.find(t => t.id === run.workflow_id);
              const totalSteps = tmpl ? (tmpl.steps as any[]).length : 1;
              const progress = ((run.current_step / totalSteps) * 100).toFixed(0);
              return (
                <Card key={run.id} className="bg-card/60">
                  <CardContent className="py-3 flex items-center gap-3">
                    <Play className="w-4 h-4 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{run.record_label || "Unnamed"}</p>
                      <p className="text-[10px] text-muted-foreground">{tmpl?.name} · Step {run.current_step + 1}/{totalSteps}</p>
                    </div>
                    <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{progress}%</span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkflowAutomations;
