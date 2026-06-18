// Meta (Instagram) webhook receiver.
// GET  -> verifies subscription using webhook_verify_token from meta_pages
// POST -> processes Instagram comment events; matches social_triggers (type=instagram_comment),
//         posts a public reply via Graph API, and sends a private DM via the messages endpoint.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createHmac, timingSafeEqual } from "node:crypto";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-hub-signature-256",
};

const GRAPH = "https://graph.facebook.com/v21.0";

function maskSignature(value: string | null) {
  if (!value) return null;
  if (value.length <= 16) return value;
  return `${value.slice(0, 8)}…${value.slice(-8)}`;
}

function verifySignature(appSecret: string, signature: string | null, body: string): boolean {
  if (!signature || !signature.startsWith("sha256=")) {
    console.error("missing or malformed X-Hub-Signature-256", JSON.stringify({ hasSignature: Boolean(signature) }));
    return false;
  }

  const normalizedSecret = appSecret.trim();
  const received = signature.slice("sha256=".length).trim();
  const expected = createHmac("sha256", normalizedSecret).update(body).digest("hex");
  const valid = received.length === expected.length && timingSafeEqual(new TextEncoder().encode(received), new TextEncoder().encode(expected));

  if (!valid) {
    console.error("invalid X-Hub-Signature-256", JSON.stringify({
      received: maskSignature(received),
      expected: maskSignature(expected),
      bodyLength: body.length,
      secretLength: normalizedSecret.length,
      secretWasTrimmed: normalizedSecret.length !== appSecret.length,
    }));
  }

  return valid;
}

async function postJSON(url: string, body: unknown) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  return { ok: r.ok, status: r.status, body: text };
}

async function replyToComment(token: string, commentId: string, message: string) {
  return postJSON(`${GRAPH}/${commentId}/replies?access_token=${token}`, { message });
}

async function sendPrivateDmFromComment(token: string, igUserId: string, commentId: string, message: string) {
  // Private replies to comments use the messages endpoint with comment_id as recipient
  return postJSON(`${GRAPH}/${igUserId}/messages?access_token=${token}`, {
    recipient: { comment_id: commentId },
    message: { text: message },
  });
}

async function processCommentEvent(supabase: any, page: any, value: any) {
  const commentId = value.id;
  const text: string = value.text ?? "";
  const fromId: string = value.from?.id ?? "unknown";
  const fromName: string = value.from?.username ?? value.from?.name ?? "Instagram User";
  const mediaId: string = value.media?.id ?? "";

  // Upsert subscriber + conversation + inbound message (mirrors social-inbox-ingest)
  const { data: sub } = await supabase
    .from("social_subscribers")
    .upsert({
      platform: "instagram",
      platform_user_id: fromId,
      channel_id: page.channel_id,
      name: fromName,
      username: value.from?.username ?? null,
      last_seen_at: new Date().toISOString(),
    }, { onConflict: "platform,platform_user_id" })
    .select("id, tags")
    .single();
  if (!sub) return;

  const { data: conv } = await supabase
    .from("social_conversations")
    .upsert({
      subscriber_id: sub.id,
      channel_id: page.channel_id,
      last_message_at: new Date().toISOString(),
      last_message_preview: text.slice(0, 200),
    }, { onConflict: "subscriber_id,channel_id" })
    .select("id, unread_count")
    .single();
  if (!conv) return;

  await supabase.from("social_messages").insert({
    conversation_id: conv.id,
    direction: "inbound",
    sender_type: "subscriber",
    text,
    platform_message_id: commentId,
    meta_comment_id: commentId,
    meta_post_id: mediaId,
  });
  await supabase.from("social_conversations")
    .update({ unread_count: (conv.unread_count ?? 0) + 1 })
    .eq("id", conv.id);

  // Match instagram_comment triggers
  const { data: triggers } = await supabase
    .from("social_triggers")
    .select("*")
    .eq("active", true)
    .eq("trigger_type", "instagram_comment")
    .or(`channel_id.eq.${page.channel_id},channel_id.is.null`)
    .order("priority", { ascending: true });

  for (const t of triggers ?? []) {
    const a = t.case_sensitive ? text : text.toLowerCase();
    const b = t.case_sensitive ? (t.match_pattern ?? "") : (t.match_pattern ?? "").toLowerCase();
    if (!b || !a.includes(b)) continue;

    // Public reply
    if (t.response_text) {
      const r1 = await replyToComment(page.page_access_token, commentId, t.response_text);
      if (!r1.ok) console.error("comment reply failed", r1);
    }

    // Private DM (if configured + we have IG business account id)
    const dmText: string | null = t.config?.dm_text ?? null;
    if (dmText && page.ig_business_account_id) {
      const r2 = await sendPrivateDmFromComment(page.page_access_token, page.ig_business_account_id, commentId, dmText);
      if (r2.ok) {
        await supabase.from("social_messages").insert({
          conversation_id: conv.id,
          direction: "outbound",
          sender_type: "trigger",
          text: dmText,
          meta_comment_id: commentId,
        });
      } else {
        console.error("private DM failed", r2);
      }
    }

    // Tag updates
    const newTags = [...new Set([...(sub.tags ?? []).filter((x: string) => !t.remove_tags.includes(x)), ...t.add_tags])];
    if (JSON.stringify(newTags) !== JSON.stringify(sub.tags ?? [])) {
      await supabase.from("social_subscribers").update({ tags: newTags }).eq("id", sub.id);
    }

    await supabase.from("social_triggers").update({
      fire_count: (t.fire_count ?? 0) + 1,
      last_fired_at: new Date().toISOString(),
    }).eq("id", t.id);
    break;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // GET: webhook verification (Meta sends hub.mode=subscribe, hub.verify_token, hub.challenge)
  if (req.method === "GET") {
    const url = new URL(req.url);
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");
    if (mode === "subscribe" && token) {
      const { data: page } = await supabase
        .from("meta_pages")
        .select("id")
        .eq("webhook_verify_token", token)
        .eq("active", true)
        .maybeSingle();
      if (page) return new Response(challenge ?? "ok", { status: 200, headers: corsHeaders });
    }
    return new Response("forbidden", { status: 403, headers: corsHeaders });
  }

  // POST: event delivery
  const raw = await req.text();
  const appSecret = Deno.env.get("META_APP_SECRET");
  if (!appSecret) {
    console.error("META_APP_SECRET is not configured; refusing to process webhook");
    return new Response("webhook not configured", { status: 503, headers: corsHeaders });
  }
  const sig = req.headers.get("x-hub-signature-256");
  if (!verifySignature(appSecret, sig, raw)) {
    console.error("invalid X-Hub-Signature-256");
    return new Response("invalid signature", { status: 401, headers: corsHeaders });
  }

  let payload: any;
  try { payload = JSON.parse(raw); } catch { return new Response("bad json", { status: 400, headers: corsHeaders }); }

  // Instagram delivers entries with changes[].field === 'comments'
  for (const entry of payload.entry ?? []) {
    const igAccountId = entry.id;
    const { data: page } = await supabase
      .from("meta_pages")
      .select("*")
      .eq("ig_business_account_id", igAccountId)
      .maybeSingle();
    if (!page) {
      console.warn("no meta_page for ig account", igAccountId);
      continue;
    }
    await supabase.from("meta_pages").update({ last_webhook_at: new Date().toISOString(), last_error: null }).eq("id", page.id);

    for (const change of entry.changes ?? []) {
      if (change.field === "comments") {
        try {
          await processCommentEvent(supabase, page, change.value);
        } catch (e) {
          console.error("comment processing error", e);
          await supabase.from("meta_pages").update({ last_error: String(e instanceof Error ? e.message : e) }).eq("id", page.id);
        }
      }
    }
  }

  // Always 200 quickly so Meta doesn't retry
  return new Response("ok", { status: 200, headers: corsHeaders });
});
