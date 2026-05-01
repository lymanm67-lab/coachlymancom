import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const META_APP_ID = "2155109835259444";

const SUPABASE_FUNCTION_URL = "https://vbslhjddwpnditniodwh.supabase.co/functions/v1/social-oauth-callback";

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
  const url = new URL(req.url);

  // Handle the initial OAuth redirect (user clicks "Connect")
  if (url.searchParams.get("action") === "initiate") {
    const platform = url.searchParams.get("platform") || "facebook";
    const redirectUri = SUPABASE_FUNCTION_URL;
    const state = url.searchParams.get("state") || "";

    if (platform === "facebook" || platform === "instagram") {
      const scopes = "pages_show_list,pages_manage_posts,pages_read_engagement,instagram_basic,instagram_content_publish";
      const authUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${META_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}&state=${encodeURIComponent(state)}&response_type=code`;
      return Response.redirect(authUrl, 302);
    }

    if (platform === "linkedin") {
      const LINKEDIN_CLIENT_ID = Deno.env.get("LINKEDIN_CLIENT_ID");
      if (!LINKEDIN_CLIENT_ID) return new Response(JSON.stringify({ error: "LINKEDIN_CLIENT_ID not configured" }), { status: 500 });
      const scopes = "openid profile w_member_social w_organization_social r_organization_social rw_organization_admin";
      const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${LINKEDIN_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(state)}`;
      return Response.redirect(authUrl, 302);
    }

    return new Response(JSON.stringify({ error: "Unsupported platform" }), { status: 400 });
  }

  // Handle the OAuth callback
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error") || url.searchParams.get("error_description");

  let returnUrl = "/content-admin";
  let userId = "";
  try {
    if (state) {
      const stateData = JSON.parse(atob(state));
      userId = stateData.userId;
      returnUrl = stateData.returnUrl || returnUrl;
    }
  } catch {}

  if (error) {
    return redirectWithStatus(returnUrl, "social_error", error);
  }

  if (!code || !userId) {
    return new Response(JSON.stringify({ error: "Missing authorization code or state" }), { status: 400 });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const redirectUri = SUPABASE_FUNCTION_URL;

  // Detect platform from state or from the presence of LinkedIn-specific params
  let platform = "facebook";
  try {
    if (state) {
      const stateData = JSON.parse(atob(state));
      platform = stateData.platform || "facebook";
    }
  } catch {}

  // ── LinkedIn callback ──
  if (platform === "linkedin") {
    try {
      const LINKEDIN_CLIENT_ID = Deno.env.get("LINKEDIN_CLIENT_ID")!;
      const LINKEDIN_CLIENT_SECRET = Deno.env.get("LINKEDIN_CLIENT_SECRET")!;

      // Exchange code for access token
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

      // Get user profile using userinfo endpoint (OpenID Connect)
      const profileResp = await fetch("https://api.linkedin.com/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const profileData = await profileResp.json();

      const linkedinSub = profileData.sub; // LinkedIn member URN sub
      const displayName = profileData.name || `${profileData.given_name || ""} ${profileData.family_name || ""}`.trim();

      // Store LinkedIn connection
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
      return redirectWithStatus(returnUrl, "social_error", err.message);
    }
  }

  // ── Meta (Facebook/Instagram) callback ──
  try {
    console.log("Processing Meta OAuth callback for user:", userId);
    const META_APP_SECRET = Deno.env.get("META_APP_SECRET");
    if (!META_APP_SECRET) throw new Error("META_APP_SECRET not configured");

    // Exchange code for short-lived token
    const tokenResp = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${META_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${META_APP_SECRET}&code=${code}`
    );
    const tokenData = await tokenResp.json();
    console.log("Token exchange result:", tokenData.error ? JSON.stringify(tokenData.error) : "success");
    if (tokenData.error) throw new Error(tokenData.error.message);

    const shortLivedToken = tokenData.access_token;

    // Get user info with short-lived token first
    const meResp = await fetch(`https://graph.facebook.com/v21.0/me?fields=id,name&access_token=${shortLivedToken}`);
    const meData = await meResp.json();
    console.log("User info:", meData.id, meData.name);

    // Get pages with SHORT-LIVED token (long-lived token sometimes loses page permissions)
    const pagesResp = await fetch(`https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=${shortLivedToken}`);
    const pagesData = await pagesResp.json();
    console.log("Pages data:", JSON.stringify(pagesData));
    console.log("Number of pages found:", pagesData.data?.length || 0);

    // Exchange for long-lived user token
    const longLivedResp = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${META_APP_ID}&client_secret=${META_APP_SECRET}&fb_exchange_token=${shortLivedToken}`
    );
    const longLivedData = await longLivedResp.json();
    const userAccessToken = longLivedData.access_token || shortLivedToken;

    // Store Facebook connection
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

    // Instagram business account - use data already fetched in pages call
    if (pagesData.data?.length > 0) {
      for (const page of pagesData.data) {
        const igBizAccount = page.instagram_business_account;
        console.log(`Page ${page.id} (${page.name}) instagram_business_account:`, JSON.stringify(igBizAccount));
        if (igBizAccount) {
          const igInfoResp = await fetch(
            `https://graph.facebook.com/v21.0/${igBizAccount.id}?fields=id,username&access_token=${page.access_token}`
          );
          const igInfo = await igInfoResp.json();
          console.log("Instagram info:", JSON.stringify(igInfo));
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
    return redirectWithStatus(returnUrl, "social_error", err.message);
  }
});
