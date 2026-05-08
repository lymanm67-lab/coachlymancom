import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

serve(async (req) => {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const stateRaw = url.searchParams.get("state");
    if (!code || !stateRaw) return new Response("Missing code/state", { status: 400 });
    const state = JSON.parse(atob(stateRaw));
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

    const origin = req.headers.get("referer") ? new URL(req.headers.get("referer")!).origin : "https://www.coachlyman.com";
    return new Response(null, { status: 302, headers: { Location: `${origin}${returnUrl}?google_connected=1` } });
  } catch (e) {
    return new Response(`Error: ${String(e)}`, { status: 500 });
  }
});
