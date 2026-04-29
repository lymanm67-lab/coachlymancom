import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function callAI(prompt: string, systemPrompt: string): Promise<string> {
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    }),
  });
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const __guard = await createAIGuard({ req, functionName: "backlink-engine", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const authHeader = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Verify admin
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);
      if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
      const { data: role } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (!role) return new Response(JSON.stringify({ error: "Admin required" }), { status: 403, headers: corsHeaders });
    }

    const { action, ...params } = await req.json();

    // ── Get backlink dashboard stats ──
    if (action === "get_stats") {
      const { data: targets } = await supabase.from("backlink_targets").select("*").eq("active", true);
      const { data: submissions } = await supabase.from("backlink_submissions").select("*, backlink_targets(name, url, domain_authority, category)");
      
      const totalDA = submissions?.filter(s => s.status === "verified").reduce((sum, s) => sum + (s.backlink_targets?.domain_authority || 0), 0) || 0;
      const pending = submissions?.filter(s => s.status === "pending").length || 0;
      const submitted = submissions?.filter(s => s.status === "submitted").length || 0;
      const verified = submissions?.filter(s => s.status === "verified").length || 0;
      const thisMonth = submissions?.filter(s => {
        const d = new Date(s.created_at);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && s.status === "verified";
      }).reduce((sum, s) => sum + (s.backlink_targets?.domain_authority || 0), 0) || 0;

      return new Response(JSON.stringify({
        targets: targets || [],
        submissions: submissions || [],
        stats: { totalDA, pending, submitted, verified, monthlyDA: thisMonth, targetDA: 100 },
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── Submit to a target ──
    if (action === "submit") {
      const { target_id } = params;
      const { data: existing } = await supabase.from("backlink_submissions")
        .select("id").eq("target_id", target_id).in("status", ["pending", "submitted", "verified"]).maybeSingle();
      
      if (existing) {
        return new Response(JSON.stringify({ error: "Already submitted to this target" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const { data, error } = await supabase.from("backlink_submissions").insert({
        target_id,
        status: "submitted",
        submitted_at: new Date().toISOString(),
      }).select("*, backlink_targets(name)").single();

      if (error) throw error;
      return new Response(JSON.stringify({ submission: data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── Bulk auto-submit to all non-approval targets ──
    if (action === "auto_submit_batch") {
      const { data: targets } = await supabase.from("backlink_targets")
        .select("id, name, requires_approval")
        .eq("active", true)
        .eq("requires_approval", false);

      const { data: existingSubs } = await supabase.from("backlink_submissions")
        .select("target_id").in("status", ["pending", "submitted", "verified"]);

      const existingTargetIds = new Set((existingSubs || []).map(s => s.target_id));
      const newTargets = (targets || []).filter(t => !existingTargetIds.has(t.id));

      if (newTargets.length === 0) {
        return new Response(JSON.stringify({ message: "All targets already submitted", count: 0 }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const inserts = newTargets.map(t => ({
        target_id: t.id,
        status: "submitted",
        submitted_at: new Date().toISOString(),
        notes: "Auto-submitted via backlink engine",
      }));

      const { data, error } = await supabase.from("backlink_submissions").insert(inserts).select("*");
      if (error) throw error;

      return new Response(JSON.stringify({ message: `Submitted to ${data?.length} targets`, count: data?.length, submissions: data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── Verify a submission (mark as live) ──
    if (action === "verify") {
      const { submission_id, live_url } = params;
      const { data, error } = await supabase.from("backlink_submissions")
        .update({ status: "verified", verified_at: new Date().toISOString(), live_url })
        .eq("id", submission_id).select("*").single();
      if (error) throw error;
      return new Response(JSON.stringify({ submission: data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── SEO Chat Assistant ──
    if (action === "seo_chat") {
      const { message, user_id } = params;

      // Get chat history
      const { data: history } = await supabase.from("seo_chat_messages")
        .select("role, content").eq("user_id", user_id)
        .order("created_at", { ascending: true }).limit(20);

      // Save user message
      await supabase.from("seo_chat_messages").insert({ user_id, role: "user", content: message });

      // Get site context
      const { data: recentPosts } = await supabase.from("blog_posts")
        .select("title, slug, category, target_keyword, status, published_at")
        .order("created_at", { ascending: false }).limit(10);

      const { data: plans } = await supabase.from("content_plans")
        .select("site_url, site_analysis, status")
        .order("created_at", { ascending: false }).limit(1);

      const { data: backlinkStats } = await supabase.from("backlink_submissions")
        .select("status, backlink_targets(domain_authority)");

      const verifiedDA = (backlinkStats || [])
        .filter(s => s.status === "verified")
        .reduce((sum, s) => sum + ((s.backlink_targets as any)?.domain_authority || 0), 0);

      const systemPrompt = `You are an expert SEO strategist and consultant for CoachLyman.com — a coaching, compliance, and faith-based leadership brand run by Dr. Lyman Montgomery.

SITE CONTEXT:
- Domain: www.coachlyman.com
- Brand pillars: Focused Driven Coaching, Sacred Greeks, Focused Driven Compliance
- Target audience: professionals, faith-driven leaders, HR/compliance officers
- Recent posts: ${JSON.stringify(recentPosts?.slice(0, 5))}
- Active content plan: ${plans?.[0]?.site_analysis ? "Yes" : "No"}
- Backlink DA accumulated: ${verifiedDA}

CAPABILITIES:
- Keyword research & search term suggestions (long-tail focus)
- Competitor gap analysis
- Content strategy recommendations
- Backlink opportunity identification
- Technical SEO advice
- On-page optimization tips

Always be specific, data-driven, and actionable. Reference CoachLyman's niche when giving advice.`;

      const chatMessages = (history || []).map(h => ({ role: h.role, content: h.content }));
      chatMessages.push({ role: "user", content: message });

      const response = await callAI(
        chatMessages.map(m => `${m.role}: ${m.content}`).join("\n"),
        systemPrompt,
      );

      // Save assistant response
      await supabase.from("seo_chat_messages").insert({ user_id, role: "assistant", content: response });

      return new Response(JSON.stringify({ response }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── Keyword Research ──
    if (action === "keyword_research") {
      const { topic } = params;
      
      const firecrawlKey = Deno.env.get("FIRECRAWL_API_KEY");
      let searchContext = "";
      
      if (firecrawlKey) {
        try {
          const searchRes = await fetch("https://api.firecrawl.dev/v1/search", {
            method: "POST",
            headers: { "Authorization": `Bearer ${firecrawlKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({ query: `${topic} coaching compliance leadership`, limit: 5 }),
          });
          const searchData = await searchRes.json();
          searchContext = (searchData.data || []).map((r: any) => `${r.title}: ${r.description}`).join("\n");
        } catch { /* skip */ }
      }

      const result = await callAI(
        `Research keywords for: "${topic}"\n\nWeb context:\n${searchContext}`,
        `You are an SEO keyword research expert for CoachLyman.com (coaching, compliance, faith-based leadership).
Return a JSON object with:
{
  "primary_keyword": "main keyword",
  "long_tail_keywords": ["keyword 1", "keyword 2", ...],
  "questions_people_ask": ["question 1", "question 2", ...],
  "content_angles": ["angle 1", "angle 2", ...],
  "difficulty": "low|medium|high",
  "estimated_monthly_searches": "range",
  "recommended_title": "SEO title",
  "recommended_meta": "meta description"
}
Return ONLY valid JSON.`,
      );

      const cleaned = result.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      let parsed;
      try { parsed = JSON.parse(cleaned); } catch { parsed = { raw: result }; }

      return new Response(JSON.stringify({ research: parsed }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── Competitor Analysis ──
    if (action === "competitor_analysis") {
      const { competitor_url } = params;
      const firecrawlKey = Deno.env.get("FIRECRAWL_API_KEY");
      
      let siteContent = "";
      if (firecrawlKey) {
        try {
          const scrapeRes = await fetch("https://api.firecrawl.dev/v1/scrape", {
            method: "POST",
            headers: { "Authorization": `Bearer ${firecrawlKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({ url: competitor_url, formats: ["markdown"], onlyMainContent: true }),
          });
          const scrapeData = await scrapeRes.json();
          siteContent = (scrapeData.data?.markdown || scrapeData.markdown || "").substring(0, 5000);
        } catch { /* skip */ }
      }

      const analysis = await callAI(
        `Analyze this competitor site for CoachLyman.com:\nURL: ${competitor_url}\n\nContent:\n${siteContent}`,
        `You are a competitive SEO analyst. Compare this competitor against CoachLyman.com (coaching, compliance, faith-based leadership).
Return JSON:
{
  "competitor_name": "",
  "competitor_niche": "",
  "strengths": [""],
  "weaknesses": [""],
  "keyword_gaps": ["keywords they rank for that CoachLyman should target"],
  "content_opportunities": ["topics CoachLyman could create to compete"],
  "backlink_strategies": ["ways to outperform them"],
  "threat_level": "low|medium|high",
  "action_items": ["specific actions to take"]
}
Return ONLY valid JSON.`,
      );

      const cleaned = analysis.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      let parsed;
      try { parsed = JSON.parse(cleaned); } catch { parsed = { raw: analysis }; }

      return new Response(JSON.stringify({ analysis: parsed }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    console.error("Backlink engine error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
