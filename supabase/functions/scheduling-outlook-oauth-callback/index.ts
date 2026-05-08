import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const textEncoder = new TextEncoder();

const fromBase64Url = (value: string) => {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="));
};

const signState = async (payload: string, secret: string) => {
  const key = await crypto.subtle.importKey("raw", textEncoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payload));
  return Array.from(new Uint8Array(signature)).map((b) => b.toString(16).padStart(2, "0")).join("");
};

const verifyState = async (stateRaw: string) => {
  const clientSecret = Deno.env.get("MICROSOFT_CLIENT_SECRET");
  if (!clientSecret) throw new Error("Microsoft OAuth credentials not configured");
  const parsed = JSON.parse(fromBase64Url(stateRaw));
  if (!parsed?.payload || !parsed?.sig) throw new Error("Invalid OAuth state");
  const expected = await signState(parsed.payload, clientSecret);
  if (expected !== parsed.sig) throw new Error("Invalid OAuth state signature");
  return JSON.parse(parsed.payload);
};

serve(async (req) => {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const stateRaw = url.searchParams.get("state");
    const errParam = url.searchParams.get("error_description") || url.searchParams.get("error");
    if (errParam) return new Response(`Microsoft OAuth error: ${errParam}`, { status: 400 });
    if (!code || !stateRaw) return new Response("Missing code/state", { status: 400 });

    const state = await verifyState(stateRaw);
    const userId = state.user_id;
    const returnUrl = state.return_url || "/admin/scheduling";

    const redirectUri = `${Deno.env.get("SUPABASE_URL")}/functions/v1/scheduling-outlook-oauth-callback`;
    const tokenRes = await fetch("https://login.microsoftonline.com/common/oauth2/v2.0/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: Deno.env.get("MICROSOFT_CLIENT_ID")!,
        client_secret: Deno.env.get("MICROSOFT_CLIENT_SECRET")!,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
        scope: "offline_access User.Read Calendars.ReadWrite",
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokens.refresh_token) {
      return new Response(`No refresh token returned: ${JSON.stringify(tokens)}`, { status: 400 });
    }

    // Fetch the connected Microsoft account email
    let outlookEmail = "unknown";
    try {
      const meRes = await fetch("https://graph.microsoft.com/v1.0/me", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      if (meRes.ok) {
        const me = await meRes.json();
        outlookEmail = me.mail || me.userPrincipalName || "unknown";
      }
    } catch (_e) { /* ignore */ }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: existing } = await supabase.from("scheduling_hosts").select("id").eq("user_id", userId).maybeSingle();
    if (existing) {
      const { data: existingAccounts } = await supabase
        .from("host_outlook_accounts")
        .select("id")
        .eq("host_id", existing.id);
      const isPrimary = !existingAccounts || existingAccounts.length === 0;

      await supabase.from("host_outlook_accounts").upsert({
        host_id: existing.id,
        outlook_email: outlookEmail,
        refresh_token: tokens.refresh_token,
        calendar_id: "primary",
        is_primary: isPrimary,
        connected_at: new Date().toISOString(),
      }, { onConflict: "host_id,outlook_email" });

      // Keep legacy single-account fields synced for primary
      if (isPrimary) {
        await supabase.from("scheduling_hosts").update({
          outlook_refresh_token: tokens.refresh_token,
          outlook_email: outlookEmail,
          outlook_connected_at: new Date().toISOString(),
        }).eq("id", existing.id);
      }
    }

    const origin = state.return_origin || "https://www.coachlyman.com";
    return new Response(null, { status: 302, headers: { Location: `${origin}${returnUrl}?outlook_connected=1` } });
  } catch (e) {
    return new Response(`Error: ${String(e)}`, { status: 500 });
  }
});
