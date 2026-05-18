import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const DAILY_QUOTA = 100;

async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const auth = req.headers.get('Authorization');
    if (!auth) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      global: { headers: { Authorization: auth } },
    });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const { data: roleRow } = await supabase.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
    if (!roleRow) return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const body = await req.json();
    const { page_url, business_lane = 'shared' } = body;
    if (!page_url || typeof page_url !== 'string') {
      return new Response(JSON.stringify({ error: 'page_url required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Quota
    const { data: usage } = await admin.rpc('get_daily_ai_usage', { _user_id: user.id });
    if ((usage ?? 0) >= DAILY_QUOTA) {
      return new Response(JSON.stringify({ error: 'daily AI quota reached' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Cache
    const cacheKey = await sha256(`page-audit:${page_url}:${business_lane}`);
    const { data: cached } = await admin.from('ai_response_cache').select('response, expires_at').eq('cache_key', cacheKey).maybeSingle();
    let analysis: any;
    let cacheHit = false;
    if (cached && new Date(cached.expires_at) > new Date()) {
      analysis = cached.response;
      cacheHit = true;
    } else {
      // Fetch page HTML
      let html = '';
      try {
        const r = await fetch(page_url, { headers: { 'User-Agent': 'CoachLymanSEOBot/1.0' } });
        html = (await r.text()).slice(0, 12000);
      } catch (e) {
        html = `[fetch failed: ${(e as Error).message}]`;
      }

      const prompt = `You are an E-E-A-T and AI-search readiness auditor for Dr. Lyman Montgomery's website (coaching, DODD compliance, and Sacred Greeks/Christian Greek life lanes).

Business lane: ${business_lane}
URL: ${page_url}

Rubric (score each 0-100):
- seo_score: title, meta description, headings, canonical, internal links, keyword targeting
- ai_score: AI-citation readiness (direct answer in first 150 words, FAQ, clear topic, author credentials visible, structured data hints)
- trust_score: E-E-A-T signals (author bio, credentials, proof, dates, references)
- conversion_score: clarity of CTA, audience fit, friction

Return ONLY valid JSON, no markdown:
{
  "page_title": "...",
  "seo_score": 0-100,
  "ai_score": 0-100,
  "trust_score": 0-100,
  "conversion_score": 0-100,
  "overall_score": 0-100,
  "strengths": ["...", "..."],
  "recommendations": [
    {"category": "seo|ai|trust|conversion", "severity": "red|yellow|green", "action": "..."}
  ]
}

PAGE HTML (truncated):
${html}`;

      const aiRes = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${LOVABLE_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
        }),
      });
      if (!aiRes.ok) {
        const t = await aiRes.text();
        return new Response(JSON.stringify({ error: `ai_gateway: ${aiRes.status} ${t}` }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      const aiJson = await aiRes.json();
      const text = aiJson.choices?.[0]?.message?.content ?? '{}';
      analysis = JSON.parse(text);

      await admin.from('ai_response_cache').upsert({
        cache_key: cacheKey,
        function_name: 'seo-page-audit', response: analysis,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
    }

    // Log usage
    await admin.from('ai_usage_log').insert({
      user_id: user.id,
      function_name: 'seo-page-audit',
      call_count: 1,
      cache_hit: cacheHit,
    });

    // Upsert audit
    const { data: saved, error: upErr } = await admin.from('seo_page_audits').upsert({
      page_url,
      business_lane,
      page_title: analysis.page_title,
      seo_score: analysis.seo_score,
      ai_score: analysis.ai_score,
      trust_score: analysis.trust_score,
      conversion_score: analysis.conversion_score,
      overall_score: analysis.overall_score,
      strengths: analysis.strengths ?? [],
      recommendations: analysis.recommendations ?? [],
      raw_analysis: analysis,
      last_audited_at: new Date().toISOString(),
    }, { onConflict: 'page_url' }).select().single();

    if (upErr) throw upErr;

    return new Response(JSON.stringify({ audit: saved, cache_hit: cacheHit }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
