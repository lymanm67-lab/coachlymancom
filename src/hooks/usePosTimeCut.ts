import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { PosSegment } from "@/lib/podcastos";
import { planCut } from "@/lib/posTimeCut";

interface UndoRecord {
  restores: { id: string; patch: Partial<PosSegment> }[];
  insertedIds: string[];
}

/** Applies time cuts to the transcript and remembers the last one so it can be undone. */
export function usePosTimeCut(projectId: string, segments: PosSegment[]) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [undoStack, setUndoStack] = useState<UndoRecord[]>([]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });

  const apply = async (from: number | null, to: number | null, label: string) => {
    if (from === null || to === null || to <= from) {
      toast({ title: "Check the times", description: "Use minutes:seconds, like 2:35. The end must be after the start.", variant: "destructive" });
      return false;
    }
    const plan = planCut(segments, from, to);
    if (!plan.updates.length) {
      toast({ title: "Nothing to cut", description: "Nothing is left in that stretch to cut." });
      return false;
    }
    setBusy(true);
    const record: UndoRecord = { restores: [], insertedIds: [] };
    try {
      for (const u of plan.updates) {
        const orig = segments.find((s) => s.id === u.id);
        if (orig) record.restores.push({ id: u.id, patch: { start_time: orig.start_time, end_time: orig.end_time, removed: orig.removed } });
        const { error } = await supabase.from("pos_transcript_segments").update(u.patch).eq("id", u.id);
        if (error) throw error;
      }
      for (const ins of plan.inserts) {
        const { id: _id, ...rest } = ins.from as PosSegment & Record<string, unknown>;
        const { data, error } = await supabase
          .from("pos_transcript_segments")
          .insert({ ...rest, project_id: projectId, start_time: ins.start_time } as never)
          .select("id")
          .single();
        if (error) throw error;
        if (data?.id) record.insertedIds.push(data.id as string);
      }
      setUndoStack((s) => [...s, record]);
      await refresh();
      toast({ title: label, description: "Export the episode again to hear the change." });
      return true;
    } catch (e) {
      toast({ title: "Cut failed", description: (e as Error).message, variant: "destructive" });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const undo = async () => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    setBusy(true);
    try {
      for (const r of last.restores) {
        const { error } = await supabase.from("pos_transcript_segments").update(r.patch).eq("id", r.id);
        if (error) throw error;
      }
      if (last.insertedIds.length) {
        const { error } = await supabase.from("pos_transcript_segments").delete().in("id", last.insertedIds);
        if (error) throw error;
      }
      setUndoStack((s) => s.slice(0, -1));
      await refresh();
      toast({ title: "Cut undone" });
    } catch (e) {
      toast({ title: "Undo failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return { apply, undo, canUndo: undoStack.length > 0, busy };
}
