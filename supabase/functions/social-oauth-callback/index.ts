import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const META_APP_ID = "2155109835259444";
const SUPABASE_FUNCTION_URL = "https://vbslhjddwpnditniodwh.supabase.co/functions/v1/social-oauth-callback";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

const textEncoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(v: string): Uint8Array {
  const b64 = v.replace(/-/g, "+").replace(/_/g, "/").padEnd(v.length + ((4 - (v.length % 4)) % 4), "=");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function hmac(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", textEncoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payload));
  return toBase64Url(new Uint8Array(sig));
}
function timingSafeEq(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function signState(obj: Record<string, unknown>): Promise<string> {
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const payloadJson = JSON.stringify(obj);
  const payloadB64 = toBase64Url(textEncoder.encode(payloadJson));
  const sig = await hmac(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}
async function verifyState(state: string): Promise<Record<string, unknown> | null> {
  try {
    const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const [payloadB64, sig] = state.split(".");
    if (!payloadB64 || !sig) return null;
    const expected = await hmac(payloadB64, secret);
    if (!timingSafeEq(expected, sig)) return null;
    const json = new TextDecoder().decode(fromBase64Url(payloadB64));
    const obj = JSON.parse(json);
    if (typeof obj?.ts === "number" && Date.now() - obj.ts > 15 * 60 * 1000) return null; // 15 min expiry
    return obj;
  } catch { return null; }
}

const redirectWithStatus = (returnUrl: string, key: string, value: string) => {
  try {
    const targetUrl = new URL(returnUrl);
    targetUrl.searchParams.set(key, value);
    return Response.redirect(targetUrl.toString(), 302);
  } catch {
    const separator = returnUrl.includes("?") ? "&" : "?";
    return Response.redirect(`${returnUrl}${separator}${key}=${encodeURIComponent(value)}`, 302);
  }
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const url = new URL(req.url);

  // Handle initiate (must be authenticated). Accepts GET (?action=initiate) or POST body.
  const isInitiate =
    url.searchParams.get("action") === "initiate" ||
    (req.method === "POST" && !url.searchParams.get("code"));

  if (isInitiate) {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const anonClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userData, error: userErr } = await anonClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    let platform = url.searchParams.get("platform") || "facebook";
    let returnUrl = "";
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      platform = body.platform || platform;
      returnUrl = typeof body.returnUrl === "string" ? body.returnUrl : "";
    } else {
      returnUrl = url.searchParams.get("returnUrl") || "";
    }
    // Only accept same-origin return URLs from allowed hosts
    let safeReturnUrl = "/content-admin?mode=brand";
    try {
      const u = new URL(returnUrl);
      const allowed = ["coachlyman.com", "www.coachlyman.com", "coachlymancom.lovable.app"];
      if (allowed.includes(u.hostname) || u.hostname.endsWith(".lovable.app") || u.hostname.endsWith(".lovableproject.com")) {
        safeReturnUrl = u.toString();
      }
    } catch { /* keep default */ }

    const state = await signState({ userId, returnUrl: safeReturnUrl, platform, ts: Date.now() });
    const redirectUri = SUPABASE_FUNCTION_URL;

    if (platform === "facebook" || platform === "instagram") {
      const scopes = "pages_show_list,pages_manage_posts,pages_read_engagement,instagram_basic,instagram_content_publish";
      const authUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${META_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}&state=${encodeURIComponent(state)}&response_type=code`;
      if (req.method === "POST") {
        return new Response(JSON.stringify({ url: authUrl }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      return Response.redirect(authUrl, 302);
    }
    if (platform === "linkedin") {
      const LINKEDIN_CLIENT_ID = Deno.env.get("LINKEDIN_CLIENT_ID");
      if (!LINKEDIN_CLIENT_ID) return new Response(JSON.stringify({ error: "LINKEDIN_CLIENT_ID not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const scopes = "openid profile w_member_social w_organization_social r_organization_social rw_organization_admin";
      const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${LINKEDIN_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(state)}`;
      if (req.method === "POST") {
        return new Response(JSON.stringify({ url: authUrl }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      return Response.redirect(authUrl, 302);
    }
    return new Response(JSON.stringify({ error: "Unsupported platform" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  // Handle the OAuth callback (state is HMAC-signed)
  const code = url.searchParams.get("code");
  const stateRaw = url.searchParams.get("state");
  const error = url.searchParams.get("error") || url.searchParams.get("error_description");

  let returnUrl = "/content-admin";
  let userId = "";
  let platform = "facebook";
  const stateData = stateRaw ? await verifyState(stateRaw) : null;
  if (!stateData) {
    return new Response("Invalid or expired OAuth state", { status: 400 });
  }
  userId = String(stateData.userId || "");
  returnUrl = String(stateData.returnUrl || returnUrl);
  platform = String(stateData.platform || "facebook");

  if (error) return redirectWithStatus(returnUrl, "social_error", error);
  if (!code || !userId) return new Response(JSON.stringify({ error: "Missing authorization code or state" }), { status: 400 });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const redirectUri = SUPABASE_FUNCTION_URL;

  // ── LinkedIn callback ──
  if (platform === "linkedin") {
    try {
      const LINKEDIN_CLIENT_ID = Deno.env.get("LINKEDIN_CLIENT_ID")!;
      const LINKEDIN_CLIENT_SECRET = Deno.env.get("LINKEDIN_CLIENT_SECRET")!;
      const tokenResp = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri,
          client_id: LINKEDIN_CLIENT_ID,
          client_secret: LINKEDIN_CLIENT_SECRET,
        }),
      });
      const tokenData = await tokenResp.json();
      if (tokenData.error) throw new Error(tokenData.error_description || tokenData.error);

      const profileResp = await fetch("https://api.linkedin.com/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const profileData = await profileResp.json();
      const linkedinSub = profileData.sub;
      const displayName = profileData.name || `${profileData.given_name || ""} ${profileData.family_name || ""}`.trim();

      await supabase.from("social_connections").upsert({
        user_id: userId,
        platform: "linkedin",
        platform_user_id: linkedinSub,
        platform_username: displayName,
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token || null,
        token_expires_at: new Date(Date.now() + (tokenData.expires_in || 5184000) * 1000).toISOString(),
        scopes: ["openid", "profile", "w_member_social"],
        is_active: true,
        metadata_json: { sub: linkedinSub, picture: profileData.picture || null },
      }, { onConflict: "user_id,platform,platform_user_id" });

      return redirectWithStatus(returnUrl, "social_connected", "LinkedIn");
    } catch (err) {
      console.error("LinkedIn OAuth error:", err);
      return redirectWithStatus(returnUrl, "social_error", (err as Error).message);
    }
  }

  // ── Meta (Facebook/Instagram) callback ──
  try {
    const META_APP_SECRET = Deno.env.get("META_APP_SECRET");
    if (!META_APP_SECRET) throw new Error("META_APP_SECRET not configured");

    const tokenResp = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${META_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${META_APP_SECRET}&code=${code}`
    );
    const tokenData = await tokenResp.json();
    if (tokenData.error) throw new Error(tokenData.error.message);

    const shortLivedToken = tokenData.access_token;
    const meResp = await fetch(`https://graph.facebook.com/v21.0/me?fields=id,name&access_token=${shortLivedToken}`);
    const meData = await meResp.json();
    const pagesResp = await fetch(`https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=${shortLivedToken}`);
    const pagesData = await pagesResp.json();

    const longLivedResp = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${META_APP_ID}&client_secret=${META_APP_SECRET}&fb_exchange_token=${shortLivedToken}`
    );
    const longLivedData = await longLivedResp.json();
    const userAccessToken = longLivedData.access_token || shortLivedToken;

    await supabase.from("social_connections").upsert({
      user_id: userId,
      platform: "facebook",
      platform_user_id: meData.id,
      platform_username: meData.name,
      access_token: userAccessToken,
      token_expires_at: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      page_id: pagesData.data?.[0]?.id || null,
      page_access_token: pagesData.data?.[0]?.access_token || null,
      scopes: ["pages_show_list", "pages_manage_posts", "pages_read_engagement"],
      is_active: true,
      metadata_json: { pages: pagesData.data || [] },
    }, { onConflict: "user_id,platform,platform_user_id" });

    if (pagesData.data?.length > 0) {
      for (const page of pagesData.data) {
        const igBizAccount = page.instagram_business_account;
        if (igBizAccount) {
          const igInfoResp = await fetch(
            `https://graph.facebook.com/v21.0/${igBizAccount.id}?fields=id,username&access_token=${page.access_token}`
          );
          const igInfo = await igInfoResp.json();
          await supabase.from("social_connections").upsert({
            user_id: userId,
            platform: "instagram",
            platform_user_id: igInfo.id,
            platform_username: igInfo.username || "Instagram Business",
            access_token: page.access_token,
            page_id: page.id,
            page_access_token: page.access_token,
            scopes: ["instagram_basic", "instagram_content_publish"],
            is_active: true,
            metadata_json: { ig_business_account_id: igBizAccount.id },
          }, { onConflict: "user_id,platform,platform_user_id" });
          break;
        }
      }
    }

    return redirectWithStatus(returnUrl, "social_connected", "facebook");
  } catch (err) {
    console.error("OAuth callback error:", err);
    return redirectWithStatus(returnUrl, "social_error", (err as Error).message);
  }
});
