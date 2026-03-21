import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AI_AGENTS } from "./constants";

export function useCampaigns() {
  return useQuery({
    queryKey: ["marketing-campaigns"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_campaigns")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCampaign(id: string | undefined) {
  return useQuery({
    queryKey: ["marketing-campaign", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_campaigns")
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data;
    },
  });
}

export function useCampaignSteps(campaignId: string | undefined) {
  return useQuery({
    queryKey: ["marketing-campaign-steps", campaignId],
    enabled: !!campaignId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_campaign_steps")
        .select("*")
        .eq("campaign_id", campaignId!)
        .order("step_number", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      brand: string;
      campaign_name: string;
      offer_type?: string;
      audience?: string;
      goal?: string;
      cta?: string;
      notes?: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Create campaign
      const { data: campaign, error } = await supabase
        .from("marketing_campaigns")
        .insert({ ...input, user_id: user.id, status: "draft" })
        .select()
        .single();
      if (error) throw error;

      // Create steps for all agents
      const steps = AI_AGENTS.map((agent) => ({
        campaign_id: campaign.id,
        step_number: agent.stepNumber,
        agent_name: agent.name,
        agent_role: agent.role,
        status: "pending" as const,
        skipped: false,
      }));

      const { error: stepsError } = await supabase
        .from("marketing_campaign_steps")
        .insert(steps);
      if (stepsError) throw stepsError;

      return campaign;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketing-campaigns"] });
      toast.success("Campaign created!");
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useWeeklyPlans() {
  return useQuery({
    queryKey: ["marketing-weekly-plans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_weekly_plans")
        .select("*")
        .order("week_start", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });
}

export function useFeedback() {
  return useQuery({
    queryKey: ["marketing-feedback"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_feedback")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });
}
