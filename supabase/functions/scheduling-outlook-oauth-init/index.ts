import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const textEncoder = new TextEncoder();

const signState = async (payload: string, secret: string) => {
  const key = await crypto.subtle.importKey("raw", textEncoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payload));
  return Array.from(new Uint8Array(signature)).map((b) => b.toString(16).padStart(2, "0")).join("");
};

const toBase64Url = (value: string) => btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const cleanReturnUrl = (value: unknown) => {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/admin/scheduling";
  return value;
};

const cleanReturnOrigin = (value: unknown) => {
  if (typeof value !== "string") return null;
  try {
    const origin = new URL(value).origin;
    const hostname = new URL(origin).hostname;
    if (["coachlyman.com", "www.coachlyman.com", "coachlymancom.lovable.app"].includes(hostname)) return origin;
    if (hostname.endsWith(".lovable.app") || hostname.endsWith(".lovableproject.com")) return origin;
  } catch (_e) { return null; }
  return null;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData?.user) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const clientId = Deno.env.get("MICROSOFT_CLIENT_ID");
    const clientSecret = Deno.env.get("MICROSOFT_CLIENT_SECRET");
    if (!clientId || !clientSecret) return new Response(JSON.stringify({ error: "Microsoft OAuth credentials not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { return_url, return_origin } = await req.json().catch(() => ({}));
    const redirectUri = `${Deno.env.get("SUPABASE_URL")}/functions/v1/scheduling-outlook-oauth-callback`;
    const statePayload = JSON.stringify({
      user_id: userData.user.id,
      return_url: cleanReturnUrl(return_url),
      return_origin: cleanReturnOrigin(return_origin),
    });
    const state = toBase64Url(JSON.stringify({ payload: statePayload, sig: await signState(statePayload, clientSecret) }));

    const params = new URLSearchParams({
      client_id: clientId,
      response_type: "code",
      redirect_uri: redirectUri,
      response_mode: "query",
      scope: "offline_access User.Read Calendars.ReadWrite",
      prompt: "select_account",
      state,
    });
    return new Response(JSON.stringify({ url: `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params}` }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("outlook init error", e);
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
