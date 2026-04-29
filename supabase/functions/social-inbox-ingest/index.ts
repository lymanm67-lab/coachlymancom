// Polls connected social channels (Telegram, Twitter/X) and ingests messages
// into the unified social_messages / social_conversations tables.
// Auto-evaluates triggers and sends auto-replies via social-inbox-send.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const TG_GATEWAY = "https://connector-gateway.lovable.dev/telegram";
const X_API = "https://api.x.com/2";
const MAX_RUNTIME_MS = 50_000;

interface Channel {
  id: string;
  platform: string;
  account_id: string;
  display_name: string;
  config: Record<string, unknown>;
}

async function pollTelegram(supabase: any, channel: Channel, lovableKey: string, tgKey: string) {
  const { data: state } = await supabase
    .from("social_bot_state")
    .select("update_offset")
    .eq("channel_id", channel.id)
    .maybeSingle();
  let offset = state?.update_offset ?? 0;
  let processed = 0;
  const start = Date.now();

  while (Date.now() - start < MAX_RUNTIME_MS - 5_000) {
    const remainingSec = Math.floor((MAX_RUNTIME_MS - (Date.now() - start)) / 1000) - 5;
    const timeout = Math.max(1, Math.min(45, remainingSec));

    const res = await fetch(`${TG_GATEWAY}/getUpdates`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": tgKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ offset, timeout, allowed_updates: ["message"] }),
    });
    const data = await res.json();
    if (!res.ok) {
      console.error("TG getUpdates failed", data);
      break;
    }
    const updates = data.result ?? [];
    if (updates.length === 0) continue;

    for (const u of updates) {
      const msg = u.message;
      if (!msg) continue;
      await ingestMessage(supabase, {
        platform: "telegram",
        channel_id: channel.id,
        platform_user_id: String(msg.from?.id ?? msg.chat?.id),
        name: [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" ") || msg.chat?.title || "Telegram User",
        username: msg.from?.username ?? null,
        platform_message_id: String(msg.message_id),
        text: msg.text ?? null,
        attachments: extractTgAttachments(msg),
      });
      processed++;
    }

    offset = Math.max(...updates.map((u: any) => u.update_id)) + 1;
    await supabase
      .from("social_bot_state")
      .upsert({ channel_id: channel.id, update_offset: offset, last_polled_at: new Date().toISOString() });
  }
  return processed;
}

function extractTgAttachments(msg: any): any[] {
  const out: any[] = [];
  if (msg.photo) out.push({ type: "photo", file_id: msg.photo[msg.photo.length - 1].file_id });
  if (msg.voice) out.push({ type: "voice", file_id: msg.voice.file_id });
  if (msg.document) out.push({ type: "document", file_id: msg.document.file_id, name: msg.document.file_name });
  return out;
}

async function pollTwitter(supabase: any, channel: Channel) {
  // Twitter/X DM polling uses OAuth1.0a. For v1, we read mentions timeline as a lightweight proof.
  // Real DM ingestion requires Account Activity API or the v2 DM lookup endpoint with user-context auth.
  // We mark this channel polled and return 0 — wired for future expansion.
  await supabase
    .from("social_bot_state")
    .upsert({ channel_id: channel.id, last_polled_at: new Date().toISOString(), last_error: "X DM polling pending OAuth user-context setup" });
  return 0;
}

async function ingestMessage(supabase: any, m: {
  platform: string;
  channel_id: string;
  platform_user_id: string;
  name: string;
  username: string | null;
  platform_message_id: string;
  text: string | null;
  attachments: any[];
}) {
  // Upsert subscriber
  const { data: sub, error: subErr } = await supabase
    .from("social_subscribers")
    .upsert({
      platform: m.platform,
      platform_user_id: m.platform_user_id,
      channel_id: m.channel_id,
      name: m.name,
      username: m.username,
      last_seen_at: new Date().toISOString(),
    }, { onConflict: "platform,platform_user_id" })
    .select("id, tags")
    .single();
  if (subErr) {
    console.error("subscriber upsert error", subErr);
    return;
  }

  // Upsert conversation
  const { data: conv, error: convErr } = await supabase
    .from("social_conversations")
    .upsert({
      subscriber_id: sub.id,
      channel_id: m.channel_id,
      last_message_at: new Date().toISOString(),
      last_message_preview: (m.text ?? "(attachment)").slice(0, 200),
    }, { onConflict: "subscriber_id,channel_id" })
    .select("id, unread_count")
    .single();
  if (convErr) {
    console.error("conversation upsert error", convErr);
    return;
  }

  // Insert message
  const { error: msgErr } = await supabase.from("social_messages").insert({
    conversation_id: conv.id,
    direction: "inbound",
    sender_type: "subscriber",
    text: m.text,
    attachments: m.attachments,
    platform_message_id: m.platform_message_id,
  });
  if (msgErr && !msgErr.message?.includes("duplicate")) {
    console.error("message insert error", msgErr);
    return;
  }

  // Increment unread
  await supabase
    .from("social_conversations")
    .update({ unread_count: (conv.unread_count ?? 0) + 1 })
    .eq("id", conv.id);

  // Evaluate triggers
  await evaluateTriggers(supabase, m.channel_id, conv.id, sub.id, sub.tags ?? [], m.text ?? "");
}

async function evaluateTriggers(supabase: any, channelId: string, convId: string, subId: string, currentTags: string[], text: string) {
  const { data: triggers } = await supabase
    .from("social_triggers")
    .select("*")
    .eq("active", true)
    .or(`channel_id.eq.${channelId},channel_id.is.null`)
    .order("priority", { ascending: true });
  if (!triggers || triggers.length === 0) return;

  const haystack = text ?? "";
  for (const t of triggers) {
    const needle = t.match_pattern ?? "";
    const a = t.case_sensitive ? haystack : haystack.toLowerCase();
    const b = t.case_sensitive ? needle : needle.toLowerCase();
    let matched = false;
    if (t.trigger_type === "keyword" || t.trigger_type === "contains") matched = b.length > 0 && a.includes(b);
    else if (t.trigger_type === "exact_match") matched = a.trim() === b.trim();
    else if (t.trigger_type === "first_message") {
      const { count } = await supabase.from("social_messages").select("id", { count: "exact", head: true }).eq("conversation_id", convId).eq("direction", "inbound");
      matched = (count ?? 0) <= 1;
    }
    if (!matched) continue;

    // Apply tags
    const newTags = [...new Set([...currentTags.filter((x) => !t.remove_tags.includes(x)), ...t.add_tags])];
    if (JSON.stringify(newTags) !== JSON.stringify(currentTags)) {
      await supabase.from("social_subscribers").update({ tags: newTags }).eq("id", subId);
    }

    // Send response
    if (t.response_text) {
      await supabase.functions.invoke("social-inbox-send", {
        body: { conversation_id: convId, text: t.response_text, sender_type: "trigger", trigger_id: t.id },
      });
    }

    await supabase.from("social_triggers").update({
      fire_count: (t.fire_count ?? 0) + 1,
      last_fired_at: new Date().toISOString(),
    }).eq("id", t.id);

    // Stop at first match (priority order)
    break;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const __guard = await createAIGuard({ req, functionName: "social-inbox-ingest", model: "telegram-proxy" });
  __guard.logUsage(false).catch(() => {});

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const tgKey = Deno.env.get("TELEGRAM_API_KEY");

  const { data: channels } = await supabase
    .from("social_channels")
    .select("id, platform, account_id, display_name, config")
    .eq("active", true);

  let total = 0;
  const results: Record<string, number> = {};
  for (const ch of channels ?? []) {
    try {
      if (ch.platform === "telegram" && lovableKey && tgKey) {
        const n = await pollTelegram(supabase, ch as Channel, lovableKey, tgKey);
        results[`telegram:${ch.account_id}`] = n;
        total += n;
      } else if (ch.platform === "twitter") {
        const n = await pollTwitter(supabase, ch as Channel);
        results[`twitter:${ch.account_id}`] = n;
        total += n;
      }
    } catch (e) {
      console.error(`poll error for ${ch.platform}`, e);
      await supabase.from("social_bot_state").upsert({
        channel_id: ch.id,
        last_error: String(e instanceof Error ? e.message : e),
        last_polled_at: new Date().toISOString(),
      });
    }
  }

  return new Response(JSON.stringify({ ok: true, total, results }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
