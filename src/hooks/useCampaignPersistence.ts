import { supabase } from "@/integrations/supabase/client";
import { CampaignDraft } from "@/components/campaign-launchpad/types";
import { CampaignScore } from "@/components/campaign-launchpad/scoring";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export function useCampaignPersistence() {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const saveCampaign = async (draft: CampaignDraft, score: CampaignScore) => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Sign in required", description: "Log in to save your campaign simulations.", variant: "destructive" });
        return null;
      }

      const payload = {
        user_id: user.id,
        title: draft.strategy.campaignName || "Untitled Campaign",
        platform: draft.simulator.platform || "",
        mode: draft.simulatorMode,
        draft_data: draft as any,
        score: score.overall,
        grade: score.grade,
        is_completed: score.launchReady,
        updated_at: new Date().toISOString(),
      };

      // Upsert by draft id
      const { data, error } = await supabase
        .from("campaign_simulations")
        .upsert({ id: draft.id, ...payload }, { onConflict: "id" })
        .select()
        .single();

      if (error) throw error;

      toast({ title: "Campaign saved!", description: `Score: ${score.overall}% (${score.grade})` });
      return data;
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const loadCampaigns = async () => {
    const { data, error } = await supabase
      .from("campaign_simulations")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      toast({ title: "Load failed", description: error.message, variant: "destructive" });
      return [];
    }
    return data || [];
  };

  const deleteCampaign = async (id: string) => {
    const { error } = await supabase
      .from("campaign_simulations")
      .delete()
      .eq("id", id);

    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Campaign deleted" });
    return true;
  };

  return { saveCampaign, loadCampaigns, deleteCampaign, saving };
}
