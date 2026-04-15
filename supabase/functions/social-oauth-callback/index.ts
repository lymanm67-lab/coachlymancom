import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const META_APP_ID = "935763939154815";

serve(async (req) => {
  const url = new URL(req.url);

  // Handle the initial OAuth redirect (user clicks "Connect Facebook")
  if (url.searchParams.get("action") === "initiate") {
    const platform = url.searchParams.get("platform") || "facebook";
    const redirectUri = `${url.origin}/social-oauth-callback`;
    const state = url.searchParams.get("state") || "";

    if (platform === "facebook" || platform === "instagram") {
      const scopes = "pages_show_list,pages_manage_posts,pages_read_engagement,instagram_basic,instagram_content_publish";
      const authUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${META_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scopes}&state=${encodeURIComponent(state)}&response_type=code`;
      return Response.redirect(authUrl, 302);
    }

    if (platform === "linkedin") {
      const LINKEDIN_CLIENT_ID = Deno.env.get("LINKEDIN_CLIENT_ID");
      if (!LINKEDIN_CLIENT_ID) return new Response(JSON.stringify({ error: "LINKEDIN_CLIENT_ID not configured" }), { status: 500 });
      const scopes = "openid profile w_member_social";
      const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${LINKEDIN_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(state)}`;
      return Response.redirect(authUrl, 302);
    }

    return new Response(JSON.stringify({ error: "Unsupported platform" }), { status: 400 });
  }

  // Handle the OAuth callback from Meta
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error) {
    const appUrl = state ? JSON.parse(atob(state)).returnUrl : "/content-admin";
    return Response.redirect(`${appUrl}?social_error=${encodeURIComponent(error)}`, 302);
  }

  if (!code) {
    return new Response(JSON.stringify({ error: "Missing authorization code" }), { status: 400 });
  }

  try {
    const META_APP_SECRET = Deno.env.get("META_APP_SECRET");
    if (!META_APP_SECRET) throw new Error("META_APP_SECRET not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const redirectUri = `${url.origin}/social-oauth-callback`;

    // Exchange code for short-lived token
    const tokenResp = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${META_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${META_APP_SECRET}&code=${code}`
    );
    const tokenData = await tokenResp.json();

    if (tokenData.error) {
      console.error("Token exchange error:", tokenData.error);
      throw new Error(tokenData.error.message);
    }

    // Exchange for long-lived user token
    const longLivedResp = await fetch(
      `https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${META_APP_ID}&client_secret=${META_APP_SECRET}&fb_exchange_token=${tokenData.access_token}`
    );
    const longLivedData = await longLivedResp.json();
    const userAccessToken = longLivedData.access_token || tokenData.access_token;

    // Get user info
    const meResp = await fetch(`https://graph.facebook.com/v21.0/me?fields=id,name&access_token=${userAccessToken}`);
    const meData = await meResp.json();

    // Get pages the user manages (for posting)
    const pagesResp = await fetch(`https://graph.facebook.com/v21.0/me/accounts?access_token=${userAccessToken}`);
    const pagesData = await pagesResp.json();

    // Parse state to get user_id
    let userId: string;
    let returnUrl = "/content-admin";
    try {
      const stateData = JSON.parse(atob(state || ""));
      userId = stateData.userId;
      returnUrl = stateData.returnUrl || returnUrl;
    } catch {
      throw new Error("Invalid state parameter");
    }

    // Store Facebook connection
    const { error: fbError } = await supabase.from("social_connections").upsert({
      user_id: userId,
      platform: "facebook",
      platform_user_id: meData.id,
      platform_username: meData.name,
      access_token: userAccessToken,
      token_expires_at: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // ~60 days
      page_id: pagesData.data?.[0]?.id || null,
      page_access_token: pagesData.data?.[0]?.access_token || null,
      scopes: ["pages_show_list", "pages_manage_posts", "pages_read_engagement"],
      is_active: true,
      metadata_json: { pages: pagesData.data || [] },
    }, { onConflict: "user_id,platform,platform_user_id" });

    if (fbError) console.error("FB connection save error:", fbError);

    // If Instagram permissions granted, get Instagram business account
    if (pagesData.data?.length > 0) {
      for (const page of pagesData.data) {
        const igResp = await fetch(
          `https://graph.facebook.com/v21.0/${page.id}?fields=instagram_business_account&access_token=${page.access_token}`
        );
        const igData = await igResp.json();

        if (igData.instagram_business_account) {
          const igInfoResp = await fetch(
            `https://graph.facebook.com/v21.0/${igData.instagram_business_account.id}?fields=id,username&access_token=${page.access_token}`
          );
          const igInfo = await igInfoResp.json();

          await supabase.from("social_connections").upsert({
            user_id: userId,
            platform: "instagram",
            platform_user_id: igInfo.id,
            platform_username: igInfo.username || "Instagram Business",
            access_token: page.access_token, // Use page token for IG API
            page_id: page.id,
            page_access_token: page.access_token,
            scopes: ["instagram_basic", "instagram_content_publish"],
            is_active: true,
            metadata_json: { ig_business_account_id: igData.instagram_business_account.id },
          }, { onConflict: "user_id,platform,platform_user_id" });
          break; // Just first IG account
        }
      }
    }

    // Redirect back to the app
    return Response.redirect(`${returnUrl}?social_connected=facebook`, 302);
  } catch (err) {
    console.error("OAuth callback error:", err);
    const returnUrl = state ? JSON.parse(atob(state)).returnUrl : "/content-admin";
    return Response.redirect(`${returnUrl}?social_error=${encodeURIComponent(err.message)}`, 302);
  }
});
