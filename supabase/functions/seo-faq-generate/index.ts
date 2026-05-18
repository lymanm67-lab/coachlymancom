import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { page_path, lane, topic } = await req.json();
    if (!topic || typeof topic !== 'string') {
      return new Response(JSON.stringify({ error: 'topic required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY missing');

    const sys = `You generate FAQ blocks for coachlyman.com optimized for AI answer engines (ChatGPT, Perplexity, Gemini, Claude) and Google rich results.
Brand: Dr. Lyman Montgomery — Executive Coach, Compliance Advisor, Six Sigma Black Belt.
Lanes: coaching, compliance, sacred_greeks (faith-based Greek life ministry), shared.
Write clear, citable answers (40-90 words) in plain language. No em-dashes or en-dashes. Avoid hype. Use first person plural where natural. Reference Dr. Lyman by name where it strengthens authority.`;

    const user = `Generate exactly 6 high-value FAQs for page: ${page_path || '/'} (lane: ${lane || 'shared'}).
Topic / focus: ${topic}
Return JSON only: {"faqs":[{"question":"...","answer":"..."},...]} with no commentary.`;

    const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${LOVABLE_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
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
    try { parsed = JSON.parse(raw); } catch { parsed = {}; }
    const faqs = Array.isArray(parsed.faqs) ? parsed.faqs.filter((f: any) => f.question && f.answer) : [];
    return new Response(JSON.stringify({ faqs }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
