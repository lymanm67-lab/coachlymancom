import { useState } from "react";
import { Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PosSegment } from "@/lib/podcastos";
import { parseTime } from "@/lib/posTimeCut";
import { usePosTimeCut } from "@/hooks/usePosTimeCut";

interface Props {
  projectId: string;
  segments: PosSegment[];
}

export default function TimeCutBox({ projectId, segments }: Props) {
  const { apply, busy } = usePosTimeCut(projectId, segments);
  const [startAt, setStartAt] = useState("");
  const [cutFrom, setCutFrom] = useState("");
  const [cutTo, setCutTo] = useState("");

  const run = async (from: number | null, to: number | null, label: string) => {
    if (await apply(from, to, label)) {
      setStartAt(""); setCutFrom(""); setCutTo("");
    }
  };

  return (
    <div className="grid gap-3 rounded-lg border bg-card p-3 sm:grid-cols-2">
      <div className="space-y-1">
        <p className="text-sm font-medium">Start the episode at</p>
        <div className="flex gap-2">
          <Input value={startAt} onChange={(e) => setStartAt(e.target.value)} placeholder="2:35" />
          <Button size="sm" disabled={busy || !startAt} onClick={() => run(0, parseTime(startAt), "Episode start moved")}>
            Set start
          </Button>
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">Cut a stretch of time</p>
        <div className="flex gap-2">
          <Input value={cutFrom} onChange={(e) => setCutFrom(e.target.value)} placeholder="From 7:40" />
          <Input value={cutTo} onChange={(e) => setCutTo(e.target.value)} placeholder="To 7:48" />
          <Button size="sm" variant="outline" disabled={busy || !cutFrom || !cutTo} onClick={() => run(parseTime(cutFrom), parseTime(cutTo), "Stretch cut")}>
            <Scissors className="mr-1 h-4 w-4" /> Cut
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground sm:col-span-2">Times are from the original recording. Undo a cut by turning removed lines back on below.</p>
    </div>
  );
}
