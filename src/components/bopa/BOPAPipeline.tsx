import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { BOPAScoreBadge } from "./BOPAScoreBadge";
import { logActivity } from "./activityLog";
import { buildGoogleCalendarUrl } from "./calendar";
import { BOPARescheduleDialog } from "./BOPARescheduleDialog";
import { STAGES, STAGE_LABELS, type Opportunity, type Score } from "./types";

export const BOPAPipeline = ({ opps, scores, onChange }: {
  opps: Opportunity[]; scores: Record<string, Score>; onChange: () => void;
}) => {
  const { toast } = useToast();
  const [rescheduleOpp, setRescheduleOpp] = useState<Opportunity | null>(null);

  const move = async (oppId: string, stage: string) => {
    const opp = opps.find((o) => o.id === oppId);
    if (!opp || opp.stage === stage) return;

    // Already booked? Offer reschedule instead of silently re-applying stage.
    if (stage === "booked" && opp.booked_date) {
      setRescheduleOpp(opp);
      return;
    }

    const update: Record<string, unknown> = { stage };
    let bookedNow: string | null = null;
    if (stage === "booked" && !opp.booked_date) {
      bookedNow = new Date().toISOString();
      update.booked_date = bookedNow;
    }

    const { error } = await supabase.from("bopa_opportunities").update(update).eq("id", oppId);
    if (error) { toast({ title: "Move failed", description: error.message, variant: "destructive" }); return; }

    await logActivity({
      opportunityId: oppId, userId: opp.user_id, type: "stage_changed",
      summary: `Moved from ${STAGE_LABELS[opp.stage]} to ${STAGE_LABELS[stage as keyof typeof STAGE_LABELS]}${bookedNow ? ` (booked ${new Date(bookedNow).toLocaleString()})` : ""}`,
      metadata: { from: opp.stage, to: stage, booked_date: bookedNow },
    });

    if (stage === "booked") {
      const calUrl = buildGoogleCalendarUrl({ ...opp, booked_date: bookedNow ?? opp.booked_date });
      window.open(calUrl, "_blank", "noopener,noreferrer");
      toast({ title: "Booked logged", description: "Google Calendar draft opened in a new tab." });
    }

    // Auto-sync to CRM when reaching "converted" if enabled and not already synced
    if (stage === "converted" && opp?.auto_sync_on_convert && !opp.synced_client_id && opp.contact_email) {
      const tags = ["bopa", `platform:${opp.platform_type}`];
      if (opp.is_warm) tags.push("warm-lead");
      const { data: existing } = await supabase.from("clients").select("id").eq("email", opp.contact_email).maybeSingle();
      const payload = {
        name: opp.contact_name || opp.name,
        email: opp.contact_email,
        company: opp.name,
        phone: opp.contact_phone,
        state: opp.location,
        notes: `Source: PASS\nPlatform: ${opp.platform_type}\nAuto-synced on conversion.${opp.notes ? `\n\n${opp.notes}` : ""}`,
        lead_source: "bopa",
        pipeline_stage: "client",
        tags,
      };
      let clientId = existing?.id;
      if (existing) {
        await supabase.from("clients").update(payload).eq("id", existing.id);
      } else {
        const { data } = await supabase.from("clients").insert(payload).select("id").single();
        clientId = data?.id;
      }
      if (clientId) {
        await supabase.from("bopa_opportunities").update({ synced_client_id: clientId, synced_at: new Date().toISOString() }).eq("id", oppId);
        toast({ title: "Auto-synced to CRM", description: `${opp.name} pushed to clients.` });
      }
    }
    onChange();
  };

  return (
    <>
    <div className="grid grid-flow-col auto-cols-[minmax(240px,1fr)] gap-3 overflow-x-auto pb-4">
      {STAGES.map((stage) => {
        const items = opps.filter((o) => o.stage === stage);
        return (
          <div key={stage} className="bg-card/30 border border-border/40 rounded-lg p-3 min-h-[300px]">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-sm">{STAGE_LABELS[stage]}</h4>
              <span className="text-xs text-muted-foreground">{items.length}</span>
            </div>
            <div className="space-y-2">
              {items.map((o) => (
                <div
                  key={o.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", o.id)}
                  className="bg-background/60 border border-border/40 rounded-md p-2 text-xs hover:border-primary/40 transition"
                >
                  <Link to={`/admin/pass/opportunity/${o.id}`} className="font-medium text-foreground hover:text-primary block truncate">{o.name}</Link>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-muted-foreground capitalize">{o.platform_type.replace(/_/g, " ")}</span>
                    <BOPAScoreBadge total={scores[o.id]?.total ?? 0} />
                  </div>
                </div>
              ))}
            </div>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const id = e.dataTransfer.getData("text/plain");
                if (id) void move(id, stage);
              }}
              className="mt-2 border-2 border-dashed border-border/40 rounded text-center py-3 text-[10px] text-muted-foreground"
            >
              Drop here
            </div>
          </div>
        );
      })}
    </div>
    <BOPARescheduleDialog
      opp={rescheduleOpp}
      open={!!rescheduleOpp}
      onOpenChange={(o) => { if (!o) setRescheduleOpp(null); }}
      onUpdated={onChange}
    />
    </>
  );
};
