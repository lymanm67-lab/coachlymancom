import { supabase } from "@/integrations/supabase/client";

export type ActivityType =
  | "score_changed"
  | "ai_generated"
  | "draft_saved"
  | "pitch_logged"
  | "pitch_sent"
  | "stage_changed"
  | "crm_synced"
  | "note_added"
  | "opportunity_created"
  | "opportunity_updated"
  | "booking_reminder"
  | "follow_up_scheduled"
  | "follow_up_completed";

export const logActivity = async (params: {
  opportunityId: string;
  userId: string;
  type: ActivityType;
  summary: string;
  metadata?: Record<string, unknown>;
}) => {
  await supabase.from("bopa_activity_log").insert([{
    opportunity_id: params.opportunityId,
    user_id: params.userId,
    actor_id: params.userId,
    activity_type: params.type,
    summary: params.summary,
    metadata: (params.metadata ?? {}) as any,
  }]);
};
