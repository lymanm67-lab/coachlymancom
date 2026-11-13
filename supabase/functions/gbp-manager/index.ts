import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GBP_API = "https://mybusiness.googleapis.com/v4";
const GBP_ACCOUNT_API = "https://mybusinessaccountmanagement.googleapis.com/v1";
const GBP_BIZ_INFO_API = "https://mybusinessbusinessinformation.googleapis.com/v1";
const GBP_QA_API = "https://mybusinessqanda.googleapis.com/v1";
const GBP_PERF_API = "https://businessprofileperformance.googleapis.com/v1";

async function getAccessToken(): Promise<string> {
  const clientId = Deno.env.get("GOOGLE_CLIENT_ID");
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET");
  const refreshToken = Deno.env.get("GOOGLE_REFRESH_TOKEN");

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Google OAuth credentials not configured");
  }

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

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to refresh Google token: ${err}`);
  }

  const data = await res.json();
  return data.access_token;
}

async function gbpFetch(url: string, token: string, options: RequestInit = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.text();
    console.error(`GBP API error [${res.status}]: ${err}`);
    throw new Error(`GBP API error [${res.status}]: ${err}`);
  }
  return res.json();
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: { user }, error: authError } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // The connected Google Business Profile belongs to the business, so only admins may use it.
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (isAdmin !== true) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { action, ...params } = await req.json();
    const token = await getAccessToken();

    let result: unknown;

    switch (action) {
      case "list-accounts": {
        const data = await gbpFetch(`${GBP_ACCOUNT_API}/accounts`, token);
        result = data.accounts || [];
        break;
      }

      case "list-locations": {
        const { accountId } = params;
        if (!accountId) throw new Error("accountId required");
        const data = await gbpFetch(
          `${GBP_BIZ_INFO_API}/accounts/${accountId}/locations?readMask=name,title,storefrontAddress,phoneNumbers,websiteUri,categories`,
          token
        );
        result = data.locations || [];
        break;
      }

      case "create-post": {
        const { accountId, locationId, summary, callToAction, mediaUrl } = params;
        if (!accountId || !locationId || !summary) throw new Error("accountId, locationId, summary required");

        const body: Record<string, unknown> = {
          languageCode: "en",
          summary,
          topicType: "STANDARD",
        };
        if (callToAction) {
          body.callToAction = callToAction;
        }
        if (mediaUrl) {
          body.media = [{ mediaFormat: "PHOTO", sourceUrl: mediaUrl }];
        }

        const data = await gbpFetch(
          `${GBP_API}/accounts/${accountId}/locations/${locationId}/localPosts`,
          token,
          { method: "POST", body: JSON.stringify(body) }
        );

        // Save to DB
        await supabase.from("gbp_posts").insert({
          user_id: user.id,
          location_id: params.dbLocationId,
          google_post_id: data.name,
          content: summary,
          post_type: "STANDARD",
          media_url: mediaUrl || null,
          call_to_action_type: callToAction?.actionType || null,
          call_to_action_url: callToAction?.url || null,
          status: "published",
          published_at: new Date().toISOString(),
        });

        result = data;
        break;
      }

      case "list-reviews": {
        const { accountId, locationId } = params;
        if (!accountId || !locationId) throw new Error("accountId, locationId required");
        const data = await gbpFetch(
          `${GBP_API}/accounts/${accountId}/locations/${locationId}/reviews`,
          token
        );
        result = data.reviews || [];
        break;
      }

      case "reply-review": {
        const { accountId, locationId, reviewId, comment } = params;
        if (!accountId || !locationId || !reviewId || !comment) {
          throw new Error("accountId, locationId, reviewId, comment required");
        }
        const data = await gbpFetch(
          `${GBP_API}/accounts/${accountId}/locations/${locationId}/reviews/${reviewId}/reply`,
          token,
          { method: "PUT", body: JSON.stringify({ comment }) }
        );
        result = data;
        break;
      }

      case "list-questions": {
        const { locationId } = params;
        if (!locationId) throw new Error("locationId required");
        const data = await gbpFetch(
          `${GBP_QA_API}/locations/${locationId}/questions`,
          token
        );
        result = data.questions || [];
        break;
      }

      case "answer-question": {
        const { locationId, questionId, answerText } = params;
        if (!locationId || !questionId || !answerText) {
          throw new Error("locationId, questionId, answerText required");
        }
        const data = await gbpFetch(
          `${GBP_QA_API}/locations/${locationId}/questions/${questionId}/answers`,
          token,
          { method: "POST", body: JSON.stringify({ text: answerText }) }
        );
        result = data;
        break;
      }

      case "get-performance": {
        const { locationId } = params;
        if (!locationId) throw new Error("locationId required");
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);

        const data = await gbpFetch(
          `${GBP_PERF_API}/locations/${locationId}:getDailyMetricsTimeSeries?dailyMetric=WEBSITE_CLICKS&dailyMetric=CALL_CLICKS&dailyMetric=BUSINESS_DIRECTION_REQUESTS&dailyMetric=BUSINESS_IMPRESSIONS_DESKTOP_MAPS&dailyMetric=BUSINESS_IMPRESSIONS_MOBILE_MAPS&dailyRange.startDate.year=${startDate.getFullYear()}&dailyRange.startDate.month=${startDate.getMonth() + 1}&dailyRange.startDate.day=${startDate.getDate()}&dailyRange.endDate.year=${endDate.getFullYear()}&dailyRange.endDate.month=${endDate.getMonth() + 1}&dailyRange.endDate.day=${endDate.getDate()}`,
          token
        );
        result = data;
        break;
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify({ data: result }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("GBP function error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
