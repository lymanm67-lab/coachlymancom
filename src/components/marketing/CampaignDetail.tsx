import { useParams } from "react-router-dom";
import { useCampaign, useCampaignSteps } from "../marketing/hooks";
import { AI_AGENTS } from "../marketing/constants";
import AgentCard from "./AgentCard";
import WorkflowTracker from "./WorkflowTracker";
import { Button } from "@/components/ui/button";
import { Play, RefreshCw, Loader2, Copy, Download, PlayCircle } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import AIUsageBadge from "./AIUsageBadge";
import { useAIUsage } from "@/hooks/useAIUsage";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const CampaignDetail = () => {
  const { id } = useParams();
  const { data: campaign, isLoading: campLoading } = useCampaign(id);
  const { data: steps, isLoading: stepsLoading } = useCampaignSteps(id);
  const [runningStep, setRunningStep] = useState<number | null>(null);
  const [streamOutput, setStreamOutput] = useState("");
  const [confirmRunAll, setConfirmRunAll] = useState(false);
  const [runningAll, setRunningAll] = useState(false);
  const queryClient = useQueryClient();
  const { refresh: refreshUsage, remaining } = useAIUsage();

  const runStep = async (stepNumber: number) => {
    if (!campaign || !steps) return;
    const step = steps.find((s) => s.step_number === stepNumber);
    if (!step) return;

    setRunningStep(stepNumber);
    setStreamOutput("");

    try {
      // Update step status to running
      await supabase.from("marketing_campaign_steps").update({ status: "running" }).eq("id", step.id);

      // Gather input: campaign info + previous step outputs
      const previousOutputs = steps
        .filter((s) => s.step_number < stepNumber && s.status === "completed")
        .reduce((acc, s) => ({ ...acc, [s.agent_name]: s.output_data }), {});

      const agent = AI_AGENTS.find((a) => a.stepNumber === stepNumber);

      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/marketing-ai`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({
            campaign,
            agent: agent,
            previousOutputs,
            stepId: step.id,
          }),
        }
      );

      if (!resp.ok) {
        const errBody = await resp.json().catch(() => ({}));
        if (errBody.quota_exceeded) {
          toast.error(`Daily AI quota reached (${errBody.used}/${errBody.limit}). Resets at 00:00 UTC.`);
        } else {
          toast.error(errBody.error || "AI request failed");
        }
        await supabase.from("marketing_campaign_steps").update({ status: "pending" }).eq("id", step.id);
        throw new Error(errBody.error || "AI request failed");
      }

      const cacheStatus = resp.headers.get("X-Cache");
      if (cacheStatus === "HIT") toast.info("Loaded from cache (free)");

      // Stream response
      const reader = resp.body?.getReader();
      const decoder = new TextDecoder();
      let fullOutput = "";

      if (reader) {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let newlineIndex: number;
          while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
            const line = buffer.slice(0, newlineIndex).trim();
            buffer = buffer.slice(newlineIndex + 1);
            if (!line.startsWith("data: ")) continue;
            const jsonStr = line.slice(6);
            if (jsonStr === "[DONE]") break;
            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullOutput += content;
                setStreamOutput(fullOutput);
              }
            } catch {}
          }
        }
      }

      // Save output
      await supabase.from("marketing_campaign_steps").update({
        status: "completed",
        output_data: { content: fullOutput },
      }).eq("id", step.id);

      // Update campaign step counter
      await supabase.from("marketing_campaigns").update({
        current_step: stepNumber,
        status: "in_progress",
      }).eq("id", campaign.id);

      queryClient.invalidateQueries({ queryKey: ["marketing-campaign-steps", id] });
      queryClient.invalidateQueries({ queryKey: ["marketing-campaign", id] });
      refreshUsage();
      toast.success(`${agent?.name} completed!`);
    } catch (err: any) {
      await supabase.from("marketing_campaign_steps").update({ status: "failed" }).eq("id", step.id);
      if (!err.message?.includes("quota") && !err.message?.includes("AI request failed")) {
        toast.error(err.message || "Step failed");
      }
    } finally {
      setRunningStep(null);
    }
  };

  const runAllPending = async () => {
    if (!steps) return;
    setRunningAll(true);
    setConfirmRunAll(false);
    const pending = steps
      .filter((s) => s.status === "pending" || s.status === "failed")
      .sort((a, b) => a.step_number - b.step_number);
    for (const s of pending) {
      await runStep(s.step_number);
    }
    setRunningAll(false);
  };

  const pendingCount = steps?.filter((s) => s.status === "pending" || s.status === "failed").length ?? 0;

  const copyOutput = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard");
  };

  if (campLoading || stepsLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
  }

  if (!campaign) {
    return <div className="p-8 text-center text-muted-foreground">Campaign not found</div>;
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{campaign.brand}</p>
          <h1 className="font-heading text-2xl font-bold text-foreground">{campaign.campaign_name}</h1>
          <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
            {campaign.offer_type && <span>Offer: {campaign.offer_type}</span>}
            {campaign.audience && <span>· Audience: {campaign.audience}</span>}
            {campaign.goal && <span>· Goal: {campaign.goal}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AIUsageBadge />
          {pendingCount > 0 && (
            <Button
              size="sm"
              onClick={() => setConfirmRunAll(true)}
              disabled={runningAll || runningStep !== null}
              className="bg-accent hover:bg-accent/90 text-accent-foreground gap-1.5"
            >
              {runningAll ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PlayCircle className="w-3.5 h-3.5" />}
              Run All ({pendingCount})
            </Button>
          )}
        </div>
      </div>

      <AlertDialog open={confirmRunAll} onOpenChange={setConfirmRunAll}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Run {pendingCount} agents in sequence?</AlertDialogTitle>
            <AlertDialogDescription>
              This will use approximately <strong>{pendingCount} AI calls</strong> from your daily quota.
              You currently have <strong>{remaining} remaining</strong> today.
              Cached responses are free and won't count.
              {remaining < pendingCount && (
                <span className="block mt-2 text-destructive font-medium">
                  Warning: you may hit your daily quota before all agents finish.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={runAllPending} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Run All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


      {/* Progress tracker */}
      {steps && (
        <WorkflowTracker
          steps={steps.map((s) => ({ step_number: s.step_number, status: s.status, skipped: s.skipped }))}
          currentStep={campaign.current_step + 1}
        />
      )}

      {/* Streaming output */}
      {runningStep !== null && streamOutput && (
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-4">
          <p className="text-xs font-bold text-accent mb-2 flex items-center gap-2">
            <Loader2 className="w-3 h-3 animate-spin" />
            {AI_AGENTS.find((a) => a.stepNumber === runningStep)?.name} is working...
          </p>
          <div className="prose prose-sm dark:prose-invert max-w-none text-sm">
            <ReactMarkdown>{streamOutput}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Agent steps */}
      <div className="space-y-4">
        {AI_AGENTS.map((agent) => {
          const step = steps?.find((s) => s.step_number === agent.stepNumber);
          const status = step?.status || "pending";
          const output = (step?.output_data as any)?.content;
          const canRun = status === "pending" || status === "failed";
          const isRunning = runningStep === agent.stepNumber;

          return (
            <div key={agent.id} className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <AgentCard agent={agent} status={status} compact />
                </div>
                <div className="flex gap-2 shrink-0">
                  {canRun && (
                    <Button
                      size="sm"
                      onClick={() => runStep(agent.stepNumber)}
                      disabled={isRunning}
                      className="bg-accent hover:bg-accent/90 text-accent-foreground gap-1"
                    >
                      {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      Run
                    </Button>
                  )}
                  {status === "completed" && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => runStep(agent.stepNumber)} className="gap-1">
                        <RefreshCw className="w-3.5 h-3.5" /> Redo
                      </Button>
                      {output && (
                        <Button size="sm" variant="ghost" onClick={() => copyOutput(output)} className="gap-1">
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Output display */}
              {status === "completed" && output && runningStep !== agent.stepNumber && (
                <div className="ml-8 rounded-lg border border-border bg-muted/30 p-4">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{output}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Export */}
      {campaign.status === "completed" || (steps?.filter((s) => s.status === "completed").length || 0) > 0 ? (
        <div className="flex gap-3 pt-4 border-t border-border">
          <Button variant="outline" className="gap-2" onClick={() => {
            const allOutputs = steps?.filter((s) => s.status === "completed").map((s) => {
              const agent = AI_AGENTS.find((a) => a.stepNumber === s.step_number);
              return `## ${agent?.name} - ${agent?.title}\n\n${(s.output_data as any)?.content || "No output"}`;
            }).join("\n\n---\n\n");
            if (allOutputs) copyOutput(allOutputs);
          }}>
            <Download className="w-4 h-4" /> Export Full Campaign
          </Button>
        </div>
      ) : null}
    </div>
  );
};

export default CampaignDetail;
