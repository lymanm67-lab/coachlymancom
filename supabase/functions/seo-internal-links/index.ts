import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);
  try {
    const { source_path, lane } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY missing');

    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: posts } = await sb.from('blog_posts').select('slug,title,excerpt').eq('status', 'published').limit(50);

    const routesHint = `Key routes on coachlyman.com:
/, /coaching, /compliance, /sacred-greeks, /about, /books, /podcast, /blog, /contact, /strategy-call,
/rejection-advantage, /focus-os-hr, /prism-budget, /engage-me, /clarity, /workflow-office-system,
/leadership-network, /reputation, /audio-wisdom, /ebooks`;

    const blogHint = posts?.length
      ? `\nPublished blog posts:\n${posts.map((p: any) => `- /blog/${p.slug} — ${p.title}${p.excerpt ? ` (${p.excerpt.slice(0, 80)})` : ''}`).join('\n')}`
      : '';

    const sys = `You suggest internal links for coachlyman.com (Dr. Lyman Montgomery — coaching, compliance, sacred greeks lanes).
Rules:
- Target paths must be from the provided list.
- Anchor text must be natural, descriptive, keyword-relevant. Avoid "click here".
- Prefer same-lane links; cross-lane only when topical bridge exists.
- No em-dashes or en-dashes.`;

    const user = `Suggest 6 internal links from source page "${source_path}" (lane: ${lane}).
${routesHint}${blogHint}
Return JSON only: {"links":[{"target_path":"/...","anchor_text":"...","reason":"..."}]}`;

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
    try { parsed = JSON.parse(raw); } catch {}
    const links = Array.isArray(parsed.links) ? parsed.links.filter((l: any) => l.target_path && l.anchor_text) : [];
    return new Response(JSON.stringify({ links }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
