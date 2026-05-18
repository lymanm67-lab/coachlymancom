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

    const { keywords, business_lane } = await req.json();
    if (!Array.isArray(keywords) || keywords.length === 0) {
      return new Response(JSON.stringify({ error: 'keywords[] required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: usage } = await admin.rpc('get_daily_ai_usage', { _user_id: user.id });
    if ((usage ?? 0) >= DAILY_QUOTA) {
      return new Response(JSON.stringify({ error: 'daily AI quota reached' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const cacheKey = await sha256(`kw-estimate:${business_lane}:${keywords.sort().join('|')}`);
    const { data: cached } = await admin.from('ai_response_cache').select('response, expires_at').eq('cache_key', cacheKey).maybeSingle();
    let estimates: any;
    let cacheHit = false;
    if (cached && new Date(cached.expires_at) > new Date()) {
      estimates = cached.response;
      cacheHit = true;
    } else {
      const prompt = `Estimate SEO metrics for these keywords in the US market for Dr. Lyman Montgomery's site (lane: ${business_lane}).
Keywords: ${JSON.stringify(keywords)}

Return ONLY JSON: { "results": [{"keyword": "...", "search_intent": "informational|commercial|transactional|navigational", "search_volume": number, "difficulty": 0-100, "cpc": number, "competition_level": "low|medium|high", "rationale": "1 sentence"}] }
Be realistic. Use general SEO knowledge. Volumes for niche compliance/coaching terms should be modest (50-2000/mo typically).`;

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
      estimates = JSON.parse(aiJson.choices?.[0]?.message?.content ?? '{"results":[]}');

      await admin.from('ai_response_cache').upsert({
        cache_key: cacheKey,
        function_name: 'seo-keyword-estimate', response: estimates,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
    }

    await admin.from('ai_usage_log').insert({
      user_id: user.id,
      function_name: 'seo-keyword-estimate',
      call_count: 1,
      cache_hit: cacheHit,
    });

    return new Response(JSON.stringify({ estimates, cache_hit: cacheHit }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
