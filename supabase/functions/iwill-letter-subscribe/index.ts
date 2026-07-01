// The I WILL Letter — newsletter signup handler
// Logs to newsletter_signups (attribution) and forwards to Beehiiv (system of record).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const source = String(body.source || "i-will-letter").slice(0, 120);
    const honeypot = String(body.company || "");
    const utm = body.utm || {};
    const firstName = String(body.first_name || "").trim().slice(0, 80) || null;
    const challenge = String(body.challenge || "").trim().slice(0, 1000) || null;
    const ALLOWED_INTERESTS = new Set(["coaching", "leadership", "compliance", "sacred-greeks", "all"]);
    const interests: string[] = Array.isArray(body.interests)
      ? Array.from(new Set(body.interests.map((x: any) => String(x)).filter((x: string) => ALLOWED_INTERESTS.has(x)))).slice(0, 5)
      : [];

    // Honeypot — silently succeed for bots
    if (honeypot) return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    if (!EMAIL_RE.test(email) || email.length > 254) {
      return new Response(JSON.stringify({ error: "Please enter a valid email." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    let beehiivId: string | null = null;
    let beehiivStatus: string | null = null;
    let beehiivError: string | null = null;

    const apiKey = Deno.env.get("BEEHIIV_API_KEY");
    const rawPubId = Deno.env.get("BEEHIIV_PUBLICATION_ID") ?? "";
    const pubId = rawPubId.startsWith("pub_") ? rawPubId : `pub_${rawPubId}`;

    if (apiKey && pubId) {
      try {
        const resp = await fetch(
          `https://api.beehiiv.com/v2/publications/${pubId}/subscriptions`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email,
              reactivate_existing: true,
              send_welcome_email: true,
              utm_source: utm.source || source,
              utm_medium: utm.medium || "website",
              utm_campaign: utm.campaign || "i-will-letter",
              referring_site: req.headers.get("referer") || undefined,
              custom_fields: [
                ...(firstName ? [{ name: "First Name", value: firstName }] : []),
                ...(interests.length ? [{ name: "Interests", value: interests.join(",") }] : []),
                ...(challenge ? [{ name: "Challenge", value: challenge }] : []),
              ],
              tier: "free",
            }),
          },
        );
        const json = await resp.json().catch(() => ({}));
        if (resp.ok) {
          beehiivId = json?.data?.id ?? null;
          beehiivStatus = json?.data?.status ?? "active";
        } else {
          beehiivError = json?.errors?.[0]?.message || `Beehiiv ${resp.status}`;
          console.error("beehiiv error", resp.status, json);
        }
      } catch (e) {
        beehiivError = String(e);
        console.error("beehiiv fetch failed", e);
      }
    } else {
      beehiivStatus = "pending_beehiiv_config";
    }

    const { data: inserted } = await supabase.from("newsletter_signups").insert({
      email,
      first_name: firstName,
      interests,
      challenge,
      source,
      utm_source: utm.source ?? null,
      utm_medium: utm.medium ?? null,
      utm_campaign: utm.campaign ?? null,
      utm_term: utm.term ?? null,
      utm_content: utm.content ?? null,
      beehiiv_subscriber_id: beehiivId,
      beehiiv_status: beehiivStatus,
      user_agent: req.headers.get("user-agent"),
      referrer: req.headers.get("referer"),
    }).select("id").single();

    // Fire-and-forget welcome email with trial code (don't block response)
    try {
      const projectRef = (Deno.env.get("SUPABASE_URL") || "").match(/https:\/\/([^.]+)/)?.[1];
      if (projectRef && inserted?.id) {
        fetch(`https://${projectRef}.functions.supabase.co/iwill-letter-welcome`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
          },
          body: JSON.stringify({
            email,
            subscriber_id: inserted.id,
            first_name: body.first_name || "",
          }),
        }).catch((e) => console.error("welcome dispatch failed", e));
      }
    } catch (e) {
      console.error("welcome dispatch error", e);
    }

    return new Response(
      JSON.stringify({ ok: true, queued: !beehiivId, message: beehiivError }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("iwill-letter-subscribe failed", e);
    return new Response(JSON.stringify({ error: "Something went wrong. Try again." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
