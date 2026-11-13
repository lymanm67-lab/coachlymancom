import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { createAIGuard, capHistory } from "../_shared/aiGuard.ts";
import { safeChat } from "../_shared/anonLimit.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

function supaAdmin() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
}

// ---------- DB tool implementations ----------

async function queryClients(params: { limit?: number; search?: string }) {
  const sb = supaAdmin();
  let q = sb.from("clients").select("id, name, company, email, phone, status, notes, created_at").order("created_at", { ascending: false });
  if (params.search) q = q.or(`name.ilike.%${params.search}%,company.ilike.%${params.search}%,email.ilike.%${params.search}%`);
  const { data } = await q.limit(params.limit || 20);
  return data || [];
}

async function queryRevenue(params: { period?: string }) {
  const sb = supaAdmin();
  const since = params.period === "week" ? "7 days" : params.period === "year" ? "365 days" : "30 days";
  const cutoff = new Date(Date.now() - parseDays(since) * 86400000).toISOString();
  const { data } = await sb.from("affiliate_conversions").select("sale_amount_cents, commission_cents, converted_at, product_name").gte("converted_at", cutoff).order("converted_at", { ascending: false });
  const total = (data || []).reduce((s, r) => s + (r.sale_amount_cents || 0), 0);
  return { total_cents: total, total_formatted: `$${(total / 100).toFixed(2)}`, count: data?.length || 0, period: since, conversions: (data || []).slice(0, 10) };
}

function parseDays(s: string): number {
  const m = s.match(/(\d+)/);
  return m ? parseInt(m[1]) : 30;
}

async function queryAffiliates(params: { top?: number }) {
  const sb = supaAdmin();
  const { data } = await sb.from("affiliates").select("id, name, email, tier, total_earned_cents, total_conversions, status").order("total_earned_cents", { ascending: false }).limit(params.top || 10);
  return data || [];
}

async function queryLeads(params: { limit?: number }) {
  const sb = supaAdmin();
  const { data } = await sb.from("funnel_leads").select("id, name, email, funnel_name, converted, created_at").order("created_at", { ascending: false }).limit(params.limit || 20);
  return data || [];
}

async function queryInvoices(params: { status?: string; limit?: number }) {
  const sb = supaAdmin();
  let q = sb.from("invoices").select("*").order("created_at", { ascending: false });
  if (params.status) q = q.eq("status", params.status);
  const { data } = await q.limit(params.limit || 20);
  return data || [];
}

async function queryContent(params: { status?: string; limit?: number }) {
  const sb = supaAdmin();
  let q = sb.from("blog_posts").select("id, title, status, category, published_at, seo_score, created_at").order("created_at", { ascending: false });
  if (params.status) q = q.eq("status", params.status);
  const { data } = await q.limit(params.limit || 10);
  return data || [];
}

async function queryBroadcastContacts(params: { limit?: number }) {
  const sb = supaAdmin();
  const { data, count } = await sb.from("broadcast_contacts").select("id, name, email, status, tags, engagement_score", { count: "exact" }).order("engagement_score", { ascending: false }).limit(params.limit || 10);
  return { total: count, top: data || [] };
}

// ---------- Tool definitions for AI ----------

const tools = [
  {
    type: "function",
    function: {
      name: "query_clients",
      description: "Search or list CRM clients. Returns name, company, email, phone, status.",
      parameters: {
        type: "object",
        properties: {
          search: { type: "string", description: "Search by name, company, or email" },
          limit: { type: "number", description: "Max results (default 20)" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_revenue",
      description: "Get revenue/sales data for a period. Returns total revenue, conversion count.",
      parameters: {
        type: "object",
        properties: {
          period: { type: "string", enum: ["week", "month", "year"], description: "Time period" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_affiliates",
      description: "Get top-performing affiliates by earnings.",
      parameters: {
        type: "object",
        properties: {
          top: { type: "number", description: "Number of top affiliates (default 10)" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_leads",
      description: "Get recent funnel leads.",
      parameters: {
        type: "object",
        properties: {
          limit: { type: "number", description: "Max results (default 20)" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_invoices",
      description: "Get invoices, optionally filtered by status (draft, sent, paid, overdue).",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", description: "Filter by status" },
          limit: { type: "number", description: "Max results (default 20)" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_content",
      description: "Get blog posts/content, optionally filtered by status.",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", description: "Filter by status (draft, published, scheduled)" },
          limit: { type: "number", description: "Max results (default 10)" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "query_broadcast_contacts",
      description: "Get email/broadcast contacts with engagement scores.",
      parameters: {
        type: "object",
        properties: {
          limit: { type: "number", description: "Max results (default 10)" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_content",
      description: "Generate marketing content: email copy, social posts, blog outlines, proposals.",
      parameters: {
        type: "object",
        properties: {
          content_type: { type: "string", enum: ["email", "social_post", "blog_outline", "proposal_draft", "follow_up"], description: "Type of content to generate" },
          topic: { type: "string", description: "Topic or subject" },
          tone: { type: "string", description: "Tone: professional, casual, urgent, inspirational" },
          audience: { type: "string", description: "Target audience description" },
        },
        required: ["content_type", "topic"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "suggest_tasks",
      description: "Generate actionable task suggestions based on current business state.",
      parameters: {
        type: "object",
        properties: {
          focus_area: { type: "string", enum: ["sales", "marketing", "content", "clients", "general"], description: "Area to focus suggestions on" },
        },
      },
    },
  },
];

const toolHandlers: Record<string, (params: any) => Promise<any>> = {
  query_clients: queryClients,
  query_revenue: queryRevenue,
  query_affiliates: queryAffiliates,
  query_leads: queryLeads,
  query_invoices: queryInvoices,
  query_content: queryContent,
  query_broadcast_contacts: queryBroadcastContacts,
  // generate_content and suggest_tasks are handled by the AI model itself
  generate_content: async (p: any) => ({ instruction: "Generate the requested content based on the parameters", ...p }),
  suggest_tasks: async (p: any) => {
    // Gather quick stats for context
    const sb = supaAdmin();
    const [{ count: clientCount }, { count: leadCount }, { count: draftCount }] = await Promise.all([
      sb.from("clients").select("id", { count: "exact", head: true }),
      sb.from("funnel_leads").select("id", { count: "exact", head: true }).eq("converted", false),
      sb.from("blog_posts").select("id", { count: "exact", head: true }).eq("status", "draft"),
    ]);
    return { focus_area: p.focus_area, stats: { total_clients: clientCount, unconverted_leads: leadCount, draft_posts: draftCount } };
  },
};

const SYSTEM_PROMPT = `You are the AI Business Assistant for Dr. Lyman Montgomery's Business Operating System. You have access to real business data through tools.

Your capabilities:
1. **Business Intelligence**: Query clients, revenue, affiliates, leads, invoices, content, and contacts
2. **Content Generation**: Create emails, social posts, blog outlines, proposals, and follow-up messages
3. **Task Suggestions**: Analyze business state and recommend prioritized actions
4. **Strategic Advice**: Provide data-driven business guidance

Rules:
- Always use tools to fetch real data before answering business questions
- Format responses with clear headers and bullet points
- Never use em dashes or en dashes
- Be concise, direct, and actionable
- When generating content, align with the brand voice: professional, empowering, faith-informed
- For revenue/financial data, always format in dollars
- Proactively suggest next steps after answering questions`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { messages: __rawMessages, mode } = await req.json();
    const messages = safeChat(__rawMessages, 8000);
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const guard = await createAIGuard({ req, functionName: "ai-assistant-center", model: "google/gemini-3-flash-preview" });
    if (guard.quotaExceeded) return guard.quotaResponse!;
    const cappedMessages = capHistory(messages || [], 10);
    await guard.logUsage(false);

    const modeContext = mode === "tasks" ? "\nFocus on suggesting actionable tasks and follow-ups."
      : mode === "content" ? "\nFocus on content generation. Ask what type of content the user needs."
      : mode === "insights" ? "\nFocus on business analytics. Proactively query relevant data."
      : "";

    // Initial AI call with tools
    const aiMessages = [
      { role: "system", content: SYSTEM_PROMPT + modeContext },
      ...cappedMessages,
    ];

    let response = await fetch(GATEWAY, {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "google/gemini-3-flash-preview", messages: aiMessages, tools, stream: false }),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (status === 402) return new Response(JSON.stringify({ error: "AI usage limit reached." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error(`AI gateway error: ${status}`);
    }

    let result = await response.json();
    let choice = result.choices?.[0];

    // Process tool calls (up to 3 rounds)
    let rounds = 0;
    while (choice?.finish_reason === "tool_calls" && choice?.message?.tool_calls && rounds < 3) {
      rounds++;
      const toolResults: any[] = [];

      for (const tc of choice.message.tool_calls) {
        const fn = tc.function.name;
        const args = typeof tc.function.arguments === "string" ? JSON.parse(tc.function.arguments) : tc.function.arguments;
        const handler = toolHandlers[fn];
        let toolResult: any;
        try {
          toolResult = handler ? await handler(args) : { error: `Unknown tool: ${fn}` };
        } catch (e) {
          toolResult = { error: e instanceof Error ? e.message : "Tool execution failed" };
        }
        toolResults.push({ role: "tool", tool_call_id: tc.id, content: JSON.stringify(toolResult) });
      }

      // Send tool results back to AI
      const updatedMessages = [...aiMessages, choice.message, ...toolResults];
      response = await fetch(GATEWAY, {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "google/gemini-3-flash-preview", messages: updatedMessages, tools, stream: true }),
      });

      if (!response.ok) throw new Error(`AI gateway error on tool follow-up: ${response.status}`);

      // Stream the final response
      return new Response(response.body, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    }

    // If no tool calls, stream directly
    // Re-do as streaming
    response = await fetch(GATEWAY, {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "google/gemini-3-flash-preview", messages: aiMessages, tools, stream: true }),
    });

    if (!response.ok) throw new Error(`AI gateway streaming error: ${response.status}`);

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });

  } catch (e) {
    console.error("ai-assistant-center error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
