import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);
  try {
    const { lane, focus, count } = await req.json();
    if (!focus) {
      return new Response(JSON.stringify({ error: 'focus required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY missing');
    const n = Math.min(Math.max(parseInt(count || 8), 3), 15);

    const sys = `You are a senior SEO and content strategist for coachlyman.com.
Brand: Dr. Lyman Montgomery — Executive Coach, Compliance Advisor, Six Sigma Black Belt.
Lanes: coaching, compliance, sacred_greeks, shared.
Generate content opportunities optimized for BOTH Google ranking and AI search engine citation (ChatGPT, Perplexity, Gemini, Claude).
Prioritize: low-competition long-tail keywords, question-style titles, citable expert angles, lead-magnet hooks. No em-dashes.`;

    const user = `Suggest ${n} content opportunities for lane "${lane}" focused on: ${focus}.
Mix formats (blog, video, podcast, lead-magnet). Mix intents (informational, commercial).
Return JSON only: {"ideas":[{"title":"...","format":"blog|video|podcast|lead-magnet","target_keyword":"...","intent":"informational|commercial|transactional","notes":"angle + why it wins"}]}`;

    const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${LOVABLE_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'google/gemini-2.5-pro',
        messages: [{ role: 'system', content: sys }, { role: 'user', content: user }],
        response_format: { type: 'json_object' },
      }),
    });
    if (!r.ok) {
      const t = await r.text();
      return new Response(JSON.stringify({ error: `AI error: ${r.status} ${t}` }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const j = await r.json();
    const raw = j.choices?.[0]?.message?.content || '{}';
    let parsed: any = {};
    try { parsed = JSON.parse(raw); } catch {}
    const ideas = Array.isArray(parsed.ideas) ? parsed.ideas.filter((i: any) => i.title) : [];
    return new Response(JSON.stringify({ ideas }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
