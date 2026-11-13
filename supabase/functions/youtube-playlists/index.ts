import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function getAccessToken() {
  const clientId = Deno.env.get("GOOGLE_CLIENT_ID")!;
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET")!;
  const refreshToken = Deno.env.get("GOOGLE_REFRESH_TOKEN")!;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(
      data.error === "invalid_grant"
        ? "YouTube connection expired. Save a new GOOGLE_REFRESH_TOKEN."
        : `Token error: ${JSON.stringify(data)}`
    );
  }
  return data.access_token as string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);
  try {
    const token = await getAccessToken();
    const items: Array<{ id: string; title: string; itemCount: number }> = [];
    let pageToken = "";
    for (let i = 0; i < 10; i++) {
      const url = new URL("https://www.googleapis.com/youtube/v3/playlists");
      url.searchParams.set("part", "snippet,contentDetails");
      url.searchParams.set("mine", "true");
      url.searchParams.set("maxResults", "50");
      if (pageToken) url.searchParams.set("pageToken", pageToken);
      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));
      for (const p of data.items ?? []) {
        items.push({
          id: p.id,
          title: p.snippet?.title ?? "",
          itemCount: p.contentDetails?.itemCount ?? 0,
        });
      }
      if (!data.nextPageToken) break;
      pageToken = data.nextPageToken;
    }
    return new Response(JSON.stringify({ playlists: items }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
