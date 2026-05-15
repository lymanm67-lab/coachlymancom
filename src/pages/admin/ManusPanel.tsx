import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Loader2, Play, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type TaskResult = {
  ok: boolean;
  status: number;
  data: unknown;
};

export default function ManusPanel() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [taskId, setTaskId] = useState("");
  const [result, setResult] = useState<TaskResult | null>(null);
  const [polling, setPolling] = useState(false);
  const [iframeBlocked, setIframeBlocked] = useState(false);

  const extractTaskId = (data: unknown): string | null => {
    if (!data || typeof data !== "object") return null;
    const obj = data as Record<string, unknown>;
    const candidates = [obj.taskId, obj.task_id, obj.id, (obj.data as Record<string, unknown> | undefined)?.taskId];
    for (const c of candidates) if (typeof c === "string" && c) return c;
    return null;
  };

  const launch = async () => {
    if (!prompt.trim()) {
      toast({ title: "Add a prompt first", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("manus-task", {
        body: { action: "create", prompt: prompt.trim() },
      });
      if (error) throw error;
      const r = data as TaskResult;
      setResult(r);
      const id = extractTaskId(r.data);
      if (id) setTaskId(id);
      if (r.ok) toast({ title: "Task submitted", description: id ? `Task ID: ${id}` : "Sent to Manus" });
      else toast({ title: `Manus error (${r.status})`, description: "See response below", variant: "destructive" });
    } catch (e) {
      toast({ title: "Failed", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const checkStatus = async () => {
    if (!taskId.trim()) {
      toast({ title: "Enter a task ID", variant: "destructive" });
      return;
    }
    setPolling(true);
    try {
      const { data, error } = await supabase.functions.invoke("manus-task", {
        body: { action: "status", taskId: taskId.trim() },
      });
      if (error) throw error;
      setResult(data as TaskResult);
    } catch (e) {
      toast({ title: "Failed", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally {
      setPolling(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-lg">Manus Cloud Computer</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Embedded Manus workspace plus a task launcher that hits the Manus API with your stored key.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <a href="https://manus.im" target="_blank" rel="noopener noreferrer">
              Open in new tab <ExternalLink className="h-3 w-3 ml-1" />
            </a>
          </Button>
        </CardHeader>
        <CardContent>
          {iframeBlocked ? (
            <div className="rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">
              Manus blocks embedding from third party sites. Use the task launcher below, or open Manus in a new tab.
            </div>
          ) : (
            <div className="relative w-full overflow-hidden rounded-md border border-border bg-muted/20" style={{ height: "70vh" }}>
              <iframe
                src="https://manus.im"
                title="Manus Cloud Computer"
                className="h-full w-full"
                onError={() => setIframeBlocked(true)}
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
              />
            </div>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            If the embed is blank, Manus refused the iframe. Use Open in new tab.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Launch a task via API</CardTitle>
          <p className="text-sm text-muted-foreground">
            Sends a prompt to Manus using your stored MANUS_API_KEY. Returns a task ID you can poll.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Describe the task for Manus to run. Example: Research the top 5 Greek life leadership programs and summarize positioning angles."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={5}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={launch} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Play className="h-4 w-4 mr-2" />}
              Launch task
            </Button>
            <span className="text-xs text-muted-foreground">Cost: charged to your Manus account.</span>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Task ID</label>
            <div className="flex gap-2">
              <Input
                placeholder="task_..."
                value={taskId}
                onChange={(e) => setTaskId(e.target.value)}
              />
              <Button variant="outline" onClick={checkStatus} disabled={polling}>
                {polling ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                Check status
              </Button>
            </div>
          </div>

          {result && (
            <div className="rounded-md border border-border bg-muted/30 p-3">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={result.ok ? "outline" : "destructive"}>
                  HTTP {result.status}
                </Badge>
                <span className="text-xs text-muted-foreground">Manus response</span>
              </div>
              <pre className="text-xs overflow-auto max-h-72 whitespace-pre-wrap break-words">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
