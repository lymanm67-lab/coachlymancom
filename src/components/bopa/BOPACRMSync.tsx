import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { UserPlus, CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import { logActivity } from "./activityLog";
import { STAGE_LABELS, type Opportunity, type BrandLane } from "./types";

const laneTags = (laneIds: string[], lanes: BrandLane[]) =>
  laneIds.map((id) => lanes.find((l) => l.id === id)?.slug).filter(Boolean) as string[];

export const BOPACRMSync = ({ opportunity, lanes, onChange }: {
  opportunity: Opportunity; lanes: BrandLane[]; onChange: () => void;
}) => {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const synced = !!opportunity.synced_client_id;

  const toggleAuto = async (checked: boolean) => {
    const { error } = await supabase.from("bopa_opportunities")
      .update({ auto_sync_on_convert: checked }).eq("id", opportunity.id);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else { toast({ title: checked ? "Auto-sync enabled" : "Auto-sync disabled" }); onChange(); }
  };

  const sync = async () => {
    if (!opportunity.contact_email) {
      toast({ title: "Email required", description: "Add a contact email before syncing to CRM.", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const tags = ["bopa", `platform:${opportunity.platform_type}`, ...laneTags(opportunity.brand_lane_ids, lanes).map((s) => `lane:${s}`)];
      if (opportunity.is_warm) tags.push("warm-lead");

      const attribution = [
        `Source: BOPA Finder`,
        `Platform: ${opportunity.platform_type.replace(/_/g, " ")}`,
        opportunity.niche ? `Niche: ${opportunity.niche}` : null,
        opportunity.audience_size ? `Audience: ${opportunity.audience_size.toLocaleString()}` : null,
        `Stage when synced: ${STAGE_LABELS[opportunity.stage]}`,
        opportunity.booked_date ? `Booked: ${opportunity.booked_date}` : null,
        opportunity.outcome ? `Outcome: ${opportunity.outcome}` : null,
        opportunity.notes ? `\nNotes:\n${opportunity.notes}` : null,
      ].filter(Boolean).join("\n");

      const payload = {
        name: opportunity.contact_name || opportunity.name,
        email: opportunity.contact_email,
        company: opportunity.name,
        phone: opportunity.contact_phone,
        state: opportunity.location,
        notes: attribution,
        lead_source: "bopa",
        pipeline_stage: opportunity.stage === "converted" ? "client" : "lead",
        tags,
        last_contact_at: opportunity.date_contacted || new Date().toISOString(),
      };

      const { data: existing } = await supabase.from("clients")
        .select("id").eq("email", opportunity.contact_email).maybeSingle();

      let clientId: string;
      if (existing) {
        const { error } = await supabase.from("clients").update(payload).eq("id", existing.id);
        if (error) throw error;
        clientId = existing.id;
      } else {
        const { data, error } = await supabase.from("clients").insert(payload).select("id").single();
        if (error) throw error;
        clientId = data.id;
      }

      const { error: linkErr } = await supabase.from("bopa_opportunities")
        .update({ synced_client_id: clientId, synced_at: new Date().toISOString() })
        .eq("id", opportunity.id);
      if (linkErr) throw linkErr;

      await logActivity({
        opportunityId: opportunity.id, userId: opportunity.user_id, type: "crm_synced",
        summary: existing ? `Re-synced to existing client (${opportunity.contact_email})` : `Created new client from opportunity (${opportunity.contact_email})`,
        metadata: { client_id: clientId, existed: !!existing },
      });
      toast({ title: existing ? "Client updated" : "Client created", description: "Opportunity pushed to CRM with attribution." });
      onChange();
    } catch (e: any) {
      toast({ title: "Sync failed", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="bg-card/30 border border-border/40 rounded-lg p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-lg">CRM Sync</h3>
        {synced && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
      </div>

      {synced ? (
        <div className="text-xs text-muted-foreground space-y-1.5">
          <p>Synced {opportunity.synced_at ? new Date(opportunity.synced_at).toLocaleString() : ""}.</p>
          <Link to={`/admin/clients/${opportunity.synced_client_id}`} className="text-primary inline-flex items-center gap-1 hover:underline">
            <ExternalLink className="w-3 h-3" /> View client record
          </Link>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Push this opportunity into your clients table with full attribution (source, platform, lane, audience).</p>
      )}

      <Button onClick={sync} disabled={busy} size="sm" className="w-full">
        {busy ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5 mr-1.5" />}
        {synced ? "Re-sync to CRM" : "Push to CRM"}
      </Button>

      <div className="flex items-center justify-between pt-2 border-t border-border/30">
        <Label htmlFor="auto-sync" className="text-xs text-muted-foreground cursor-pointer">
          Auto-sync when converted
        </Label>
        <Switch id="auto-sync" checked={opportunity.auto_sync_on_convert} onCheckedChange={toggleAuto} />
      </div>
    </section>
  );
};
