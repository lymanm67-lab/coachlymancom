import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-internal-secret, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};


const MANYCHAT_BASE = "https://api.manychat.com/fb";

async function mcFetch(path: string, method = "GET", body?: unknown) {
  const token = Deno.env.get("MANYCHAT_API_KEY");
  if (!token) throw new Error("MANYCHAT_API_KEY is not configured");

  const opts: RequestInit = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${MANYCHAT_BASE}${path}`, opts);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`ManyChat API error [${res.status}]: ${JSON.stringify(data)}`);
  }
  return data;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Admin-only: exposes subscriber PII and outbound messaging
  const guard = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!guard.ok) {
    return new Response(JSON.stringify({ error: guard.error }), {
      status: guard.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { action, ...params } = await req.json();


    let result: unknown;

    switch (action) {
      // ─── Subscriber Management ───
      case "get_subscriber": {
        result = await mcFetch(`/subscriber/getInfo?subscriber_id=${params.subscriber_id}`);
        break;
      }
      case "find_by_name": {
        result = await mcFetch(`/subscriber/findByName?name=${encodeURIComponent(params.name)}`);
        break;
      }
      case "get_subscribers": {
        result = await mcFetch("/subscriber/getSubscribers", "POST", {
          ...(params.has_tag_id && { has_tag_id: params.has_tag_id }),
          ...(params.page && { page: params.page }),
        });
        break;
      }
      case "add_tag": {
        result = await mcFetch("/subscriber/addTag", "POST", {
          subscriber_id: params.subscriber_id,
          tag_id: params.tag_id,
        });
        break;
      }
      case "remove_tag": {
        result = await mcFetch("/subscriber/removeTag", "POST", {
          subscriber_id: params.subscriber_id,
          tag_id: params.tag_id,
        });
        break;
      }
      case "set_custom_field": {
        result = await mcFetch("/subscriber/setCustomField", "POST", {
          subscriber_id: params.subscriber_id,
          field_id: params.field_id,
          field_value: params.field_value,
        });
        break;
      }

      // ─── Send Messages ───
      case "send_content": {
        result = await mcFetch("/sending/sendContent", "POST", {
          subscriber_id: params.subscriber_id,
          data: {
            version: "v2",
            content: {
              messages: params.messages || [{ type: "text", text: params.text }],
            },
          },
          ...(params.message_tag && { message_tag: params.message_tag }),
        });
        break;
      }
      case "send_flow": {
        result = await mcFetch("/sending/sendFlow", "POST", {
          subscriber_id: params.subscriber_id,
          flow_ns: params.flow_ns,
        });
        break;
      }

      // ─── Flows ───
      case "get_flows": {
        result = await mcFetch("/flows/getFlows");
        break;
      }

      // ─── Tags ───
      case "get_tags": {
        result = await mcFetch("/page/getTags");
        break;
      }
      case "create_tag": {
        result = await mcFetch("/page/createTag", "POST", { name: params.name });
        break;
      }

      // ─── Custom Fields ───
      case "get_custom_fields": {
        result = await mcFetch("/page/getCustomFields");
        break;
      }

      // ─── Growth Tools / Widgets ───
      case "get_widgets": {
        result = await mcFetch("/page/getWidgets");
        break;
      }

      // ─── Bot Info ───
      case "get_bot_info": {
        result = await mcFetch("/page/getInfo");
        break;
      }

      default:
        return new Response(
          JSON.stringify({ error: `Unknown action: ${action}` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    return new Response(JSON.stringify({ data: result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("manychat-integration error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
