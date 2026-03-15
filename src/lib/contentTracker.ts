import { supabase } from "@/integrations/supabase/client";

const VISITOR_KEY = "cl_visitor_id";

function getVisitorId(): string {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export interface TrackContentParams {
  contentType: "blog" | "podcast" | "video" | "assessment" | "webinar" | "course" | "lead_magnet";
  contentId: string;
  contentTitle?: string;
  contentCategory?: string;
  engagementType?: "view" | "complete" | "share" | "download" | "scroll_50" | "scroll_100";
  durationSeconds?: number;
  email?: string;
  metadata?: Record<string, unknown>;
}

export async function trackContent(params: TrackContentParams) {
  try {
    await supabase.from("content_engagements").insert({
      visitor_id: getVisitorId(),
      email: params.email || null,
      content_type: params.contentType,
      content_id: params.contentId,
      content_title: params.contentTitle || null,
      content_category: params.contentCategory || null,
      engagement_type: params.engagementType || "view",
      duration_seconds: params.durationSeconds || 0,
      metadata_json: (params.metadata || {}) as any,
    });
  } catch (e) {
    // Silent fail - tracking should never break UX
    console.debug("Content tracking failed:", e);
  }
}

export function getVisitor() {
  return getVisitorId();
}
