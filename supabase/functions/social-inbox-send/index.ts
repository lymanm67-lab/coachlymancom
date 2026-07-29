// Sends an outbound message on the appropriate platform and records it.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-internal-secret",
};


const TG_GATEWAY = "https://connector-gateway.lovable.dev/telegram";

async function sendTelegram(chatId: string, text: string, lovableKey: string, tgKey: string) {
  const res = await fetch(`${TG_GATEWAY}/sendMessage`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": tgKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Telegram send failed [${res.status}]: ${JSON.stringify(data)}`);
  return String(data.result.message_id);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Admin session, or internal secret for automated triggers
  const auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!auth.ok) {
    return new Response(JSON.stringify({ error: auth.error }), {
      status: auth.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();

    const { conversation_id, text, sender_type = "admin", trigger_id = null } = body;
    if (!conversation_id || !text) throw new Error("conversation_id and text required");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: conv, error: convErr } = await supabase
      .from("social_conversations")
      .select("id, subscriber_id, channel_id, social_subscribers(platform_user_id, platform), social_channels(platform, account_id)")
      .eq("id", conversation_id)
      .single();
    if (convErr || !conv) throw new Error("conversation not found");

    const platform = (conv as any).social_channels.platform;
    const recipientId = (conv as any).social_subscribers.platform_user_id;

    let platformMsgId: string | null = null;
    if (platform === "telegram") {
      const lovableKey = Deno.env.get("LOVABLE_API_KEY");
      const tgKey = Deno.env.get("TELEGRAM_API_KEY");
      if (!lovableKey || !tgKey) throw new Error("Telegram credentials missing");
      platformMsgId = await sendTelegram(recipientId, text, lovableKey, tgKey);
    } else if (platform === "twitter") {
      throw new Error("Twitter/X DM send not yet wired (requires OAuth1.0a user-context)");
    } else {
      throw new Error(`Platform ${platform} not yet supported for sending`);
    }

    await supabase.from("social_messages").insert({
      conversation_id,
      direction: "outbound",
      sender_type,
      text,
      platform_message_id: platformMsgId,
      sent_via: platform,
      trigger_id,
    });

    await supabase
      .from("social_conversations")
      .update({
        last_message_at: new Date().toISOString(),
        last_message_preview: text.slice(0, 200),
      })
      .eq("id", conversation_id);

    return new Response(JSON.stringify({ ok: true, platform_message_id: platformMsgId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("send error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
