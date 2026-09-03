// Temporary helper: creates the Brett Penager partner-share A/B campaigns
// (Growth Tools + DODD) plus a host/partner copy campaign, queued for the
// broadcast scheduler. Service-role only.
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import {
  buildBrettGuideHtml,
  BRETT_SEGMENTS,
  BRETT_VARIANTS,
  BRETT_SUBJECT_A,
} from "./brettGuide.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const supabaseGuard = createClient(Deno.env.get("SUPABASE_URL") ?? "", serviceKey, {
    auth: { persistSession: false },
  });
  // One-shot guard: refuse if these campaigns already exist.
  const { count } = await supabaseGuard
    .from("broadcast_campaigns")
    .select("id", { count: "exact", head: true })
    .ilike("name", "Brett Penager guide%");
  if ((count ?? 0) > 0) {
    return new Response(JSON.stringify({ error: "Already created" }), {
      status: 409,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }


  const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", serviceKey, {
    auth: { persistSession: false },
  });

  const stamp = new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();
  const rows: Record<string, unknown>[] = [];

  for (const seg of BRETT_SEGMENTS) {
    for (const v of BRETT_VARIANTS) {
      rows.push({
        name: `Brett Penager guide - ${seg.label} - Variant ${v.value} (${stamp})`,
        subject: v.subject,
        html_body: buildBrettGuideHtml({ variant: v.value, segment: seg.value }),
        status: "scheduled",
        scheduled_at: nowIso,
        segment_filter: {
          tags: seg.tags,
          exclude_tags: seg.excludeTags,
          from_email: "lyman@coachlyman.com",
          from_name: "Dr. Lyman A. Montgomery",
          reply_to: "lymanm67@gmail.com",
          resend_campaign_tag: `brett-${seg.value}-${v.value.toLowerCase()}`,
          ab_test_id: `brett-${seg.value}-${stamp}`,
          ab_group: v.value,
          ab_split: 50,
        },
      });
    }
  }

  rows.push({
    name: `Brett Penager guide - Host + partner copies (${stamp})`,
    subject: BRETT_SUBJECT_A,
    html_body: buildBrettGuideHtml({ variant: "A", segment: "default" }),
    status: "scheduled",
    scheduled_at: nowIso,
    segment_filter: {
      tags: ["brett-copy"],
      exclude_tags: [],
      from_email: "lyman@coachlyman.com",
      from_name: "Dr. Lyman A. Montgomery",
      reply_to: "lymanm67@gmail.com",
      resend_campaign_tag: "brett-copy",
    },
  });

  const { data, error } = await supabase
    .from("broadcast_campaigns")
    .insert(rows)
    .select("id, name, status, scheduled_at");

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: true, campaigns: data }), {
    headers: { ...cors, "Content-Type": "application/json" },
  });
});
