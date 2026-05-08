import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const textEncoder = new TextEncoder();

const fromBase64Url = (value: string) => {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="));
};

const signState = async (payload: string, secret: string) => {
  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payload));
  return Array.from(new Uint8Array(signature)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

const verifyState = async (stateRaw: string) => {
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET");
  if (!clientSecret) throw new Error("Google OAuth credentials are not configured");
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
    if (!code || !stateRaw) return new Response("Missing code/state", { status: 400 });
    const state = await verifyState(stateRaw);
    const userId = state.user_id;
    const returnUrl = state.return_url || "/admin/scheduling";

    const redirectUri = `${Deno.env.get("SUPABASE_URL")}/functions/v1/scheduling-google-oauth-callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: Deno.env.get("GOOGLE_CLIENT_ID")!,
        client_secret: Deno.env.get("GOOGLE_CLIENT_SECRET")!,
        code, grant_type: "authorization_code", redirect_uri: redirectUri,
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokens.refresh_token) {
      return new Response(`No refresh token returned. Try removing app access at https://myaccount.google.com/permissions and retry. Detail: ${JSON.stringify(tokens)}`, { status: 400 });
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: existing } = await supabase.from("scheduling_hosts").select("id").eq("user_id", userId).maybeSingle();
    if (existing) {
      await supabase.from("scheduling_hosts").update({ google_refresh_token: tokens.refresh_token }).eq("id", existing.id);
    }

    const origin = state.return_origin || "https://www.coachlyman.com";
    return new Response(null, { status: 302, headers: { Location: `${origin}${returnUrl}?google_connected=1` } });
  } catch (e) {
    return new Response(`Error: ${String(e)}`, { status: 500 });
  }
});
