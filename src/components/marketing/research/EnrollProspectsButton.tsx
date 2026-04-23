import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2, Send } from "lucide-react";
import type { ProspectResult } from "./ProspectResultsTable";

interface Sequence { id: string; name: string; is_active: boolean }

interface Props {
  prospects: ProspectResult[];
  disabled?: boolean;
}

export function EnrollProspectsButton({ prospects, disabled }: Props) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [selectedSeq, setSelectedSeq] = useState<string>("");
  const [enrolling, setEnrolling] = useState(false);

  const eligible = prospects.filter((p) => p.email && p.email_status !== "invalid" && p.email_status !== "disposable");

  useEffect(() => {
    if (!open) return;
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase
        .from("outreach_sequences")
        .select("id, name, is_active")
        .eq("user_id", u.user.id)
        .order("created_at", { ascending: false });
      setSequences(data ?? []);
      if (data?.length) setSelectedSeq(data[0].id);
    })();
  }, [open]);

  const enroll = async () => {
    if (!selectedSeq || eligible.length === 0) return;
    setEnrolling(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not authenticated");

      // 1. Upsert leads
      const leadRows = eligible.map((p) => ({
        user_id: u.user!.id,
        email: p.email,
        first_name: p.first_name ?? p.full_name?.split(" ")[0] ?? null,
        last_name: p.last_name ?? p.full_name?.split(" ").slice(1).join(" ") ?? null,
        company: p.company ?? null,
        source: "prospect_finder",
      }));
      const { data: leads, error: leadErr } = await supabase
        .from("outreach_leads")
        .insert(leadRows)
        .select("id");
      if (leadErr) throw leadErr;

      // 2. Get first step delay
      const { data: firstStep } = await supabase
        .from("outreach_steps")
        .select("delay_days")
        .eq("sequence_id", selectedSeq)
        .order("step_order", { ascending: true })
        .limit(1)
        .single();

      const nextSendAt = new Date();
      nextSendAt.setDate(nextSendAt.getDate() + (firstStep?.delay_days ?? 0));

      // 3. Create enrollments
      const enrollRows = (leads ?? []).map((l) => ({
        user_id: u.user!.id,
        lead_id: l.id,
        sequence_id: selectedSeq,
        current_step: 1,
        status: "active",
        next_step_at: nextSendAt.toISOString(),
      }));
      const { error: enrollErr } = await supabase.from("outreach_enrollments").insert(enrollRows);
      if (enrollErr) throw enrollErr;

      toast({
        title: "Enrolled",
        description: `${eligible.length} prospect(s) added to sequence. First touch ${firstStep?.delay_days === 0 ? "today" : `in ${firstStep?.delay_days} days`}.`,
      });
      setOpen(false);
    } catch (e: any) {
      toast({ title: "Enrollment failed", description: e.message, variant: "destructive" });
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" disabled={disabled || eligible.length === 0} className="gap-1.5">
          <Send className="w-3.5 h-3.5" /> Enroll in Sequence ({eligible.length})
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enroll {eligible.length} prospect(s) in outreach sequence</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          {sequences.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No sequences yet. Go to the <strong>Sequencer</strong> tab and create one first.
            </p>
          ) : (
            <>
              <Label>Sequence</Label>
              <Select value={selectedSeq} onValueChange={setSelectedSeq}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {sequences.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} {s.is_active ? "• live" : "• paused"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {eligible.length} of {prospects.length} prospect(s) have a usable email and will be enrolled. Invalid/disposable addresses are skipped automatically.
              </p>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={enroll} disabled={!selectedSeq || enrolling || eligible.length === 0}>
            {enrolling && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
            Enroll
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
