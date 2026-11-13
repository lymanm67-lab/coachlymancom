// Seeds the current week's content cadence tasks (idempotent).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Task = {
  day: string;
  day_order: number;
  tier: number;
  feature_key: string;
  title: string;
  description?: string;
  link?: string;
};

const TEMPLATE: Task[] = [
  // MON
  { day: "MON", day_order: 1, tier: 1, feature_key: "ai_content_worker", title: "Review & publish Worker blog draft", description: "Confirm CTA points to the active monthly hero funnel.", link: "/admin/workers" },
  { day: "MON", day_order: 1, tier: 2, feature_key: "image_gen_batch", title: "Batch images for the week", description: "1 hero image per blog, broadcast, social carousel.", link: "/image-generator" },
  { day: "MON", day_order: 1, tier: 2, feature_key: "social_hooks_pull", title: "Pull 5 social hooks from Monday's blog", description: "Drop into Social Creator queue.", link: "/admin/social-creator" },
  // TUE
  { day: "TUE", day_order: 2, tier: 1, feature_key: "email_broadcast", title: "Send weekly email broadcast", description: "Must link to the active monthly hero funnel. No homepage links.", link: "/admin/email-marketing" },
  { day: "TUE", day_order: 2, tier: 1, feature_key: "quick_send_tue", title: "Send 3 Quick Send videos", description: "Warm leads, no-shows, proposal follow-ups.", link: "/quick-send" },
  // WED
  { day: "WED", day_order: 3, tier: 2, feature_key: "social_schedule", title: "Schedule 5 social posts (Mon's blog)", description: "LinkedIn, X, IG, Threads, Mastodon via Social Workflow Builder.", link: "/admin/social-creator" },
  { day: "WED", day_order: 3, tier: 1, feature_key: "quick_send_wed", title: "Send 3 Quick Send videos", link: "/quick-send" },
  // THU
  { day: "THU", day_order: 4, tier: 1, feature_key: "ai_content_worker_thu", title: "Review & publish 2nd Worker blog", link: "/admin/workers" },
  { day: "THU", day_order: 4, tier: 1, feature_key: "email_followup", title: "Send Tuesday broadcast follow-up", link: "/admin/email-marketing" },
  { day: "THU", day_order: 4, tier: 1, feature_key: "quick_send_thu", title: "Send 3 Quick Send videos", link: "/quick-send" },
  // FRI
  { day: "FRI", day_order: 5, tier: 1, feature_key: "clair_audit", title: "Audit Clair chat transcripts", description: "Log top 5 questions for next week's content.", link: "/admin/dashboard" },
  { day: "FRI", day_order: 5, tier: 2, feature_key: "review_pulls", title: "Trigger review requests for the week's wins", link: "/admin/reputation" },
  // WEEKEND
  { day: "WKND", day_order: 6, tier: 3, feature_key: "podcast_or_reels", title: "Podcast record (bi-weekly) or reels batch", description: "Cut 4 reels per podcast episode.", link: "/admin/video-reels" },
];

function getMondayOfThisWeek(d = new Date()): string {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = date.getUTCDay(); // 0 Sun ... 6 Sat
  const diff = dow === 0 ? -6 : 1 - dow;
  date.setUTCDate(date.getUTCDate() + diff);
  return date.toISOString().slice(0, 10);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(url, serviceKey);

    const week_start = getMondayOfThisWeek();
    const rows = TEMPLATE.map(t => ({ ...t, day_of_week: t.day, week_start }));
    // strip 'day' field
    const insertable = rows.map(({ day, ...rest }) => rest);

    const { data, error } = await supabase
      .from("content_cadence_tasks")
      .upsert(insertable, { onConflict: "week_start,day_of_week,feature_key", ignoreDuplicates: true })
      .select("id");

    if (error) throw error;

    return new Response(JSON.stringify({ ok: true, week_start, seeded: data?.length ?? 0, total: insertable.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
