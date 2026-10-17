import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Scissors } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { PosSegment } from "@/lib/podcastos";
import { parseTime, planCut } from "@/lib/posTimeCut";

interface Props {
  projectId: string;
  segments: PosSegment[];
}

export default function TimeCutBox({ projectId, segments }: Props) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [startAt, setStartAt] = useState("");
  const [cutFrom, setCutFrom] = useState("");
  const [cutTo, setCutTo] = useState("");
  const [busy, setBusy] = useState(false);

  const apply = async (from: number | null, to: number | null, label: string) => {
    if (from === null || to === null || to <= from) {
      toast({ title: "Check the times", description: "Use minutes:seconds, like 2:35. The end must be after the start.", variant: "destructive" });
      return;
    }
    const plan = planCut(segments, from, to);
    if (!plan.updates.length) {
      toast({ title: "Nothing to cut", description: "No talking was found in that stretch." });
      return;
    }
    setBusy(true);
    try {
      for (const u of plan.updates) {
        const { error } = await supabase.from("pos_transcript_segments").update(u.patch).eq("id", u.id);
        if (error) throw error;
      }
      for (const ins of plan.inserts) {
        const { id: _id, ...rest } = ins.from as PosSegment & Record<string, unknown>;
        const { error } = await supabase
          .from("pos_transcript_segments")
          .insert({ ...rest, project_id: projectId, start_time: ins.start_time } as never);
        if (error) throw error;
      }
      await qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });
      toast({ title: label, description: "Export the episode again to hear the change." });
      setStartAt(""); setCutFrom(""); setCutTo("");
    } catch (e) {
      toast({ title: "Cut failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-3 rounded-lg border bg-card p-3 sm:grid-cols-2">
      <div className="space-y-1">
        <p className="text-sm font-medium">Start the episode at</p>
        <div className="flex gap-2">
          <Input value={startAt} onChange={(e) => setStartAt(e.target.value)} placeholder="2:35" />
          <Button size="sm" disabled={busy || !startAt} onClick={() => apply(0, parseTime(startAt), "Episode start moved")}>
            Set start
          </Button>
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">Cut a stretch of time</p>
        <div className="flex gap-2">
          <Input value={cutFrom} onChange={(e) => setCutFrom(e.target.value)} placeholder="From 7:40" />
          <Input value={cutTo} onChange={(e) => setCutTo(e.target.value)} placeholder="To 7:48" />
          <Button size="sm" variant="outline" disabled={busy || !cutFrom || !cutTo} onClick={() => apply(parseTime(cutFrom), parseTime(cutTo), "Stretch cut")}>
            <Scissors className="mr-1 h-4 w-4" /> Cut
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground sm:col-span-2">Times are from the original recording. Undo a cut by turning removed lines back on below.</p>
    </div>
  );
}
