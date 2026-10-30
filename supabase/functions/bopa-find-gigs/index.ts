// Speaking gig finder: live web search (Perplexity sonar-pro) for open
// "call for speakers" listings and upcoming conferences. Admin only.
// Uses the shared AI guard for daily quota, 24h cache and usage logging.
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const KEY = Deno.env.get("PERPLEXITY_API_KEY");
    if (!KEY) return json({ error: "Live search is not set up yet." }, 200);

    const guard = await createAIGuard({ req, functionName: "bopa-find-gigs", model: "sonar-pro", allowAnon: false });
    if (guard.quotaExceeded) return guard.quotaResponse!;
    const { data: role } = await guard.supabase.from("user_roles").select("role")
      .eq("user_id", guard.userId).eq("role", "admin").maybeSingle();
    if (!role) return json({ error: "Admin only" }, 403);

    const body = await req.json().catch(() => ({}));
    const topic = String(body.topic ?? "").slice(0, 200).trim();
    const location = String(body.location ?? "").slice(0, 100).trim();
    const kind = String(body.kind ?? "any").slice(0, 200).trim();
    if (!topic) return json({ error: "Enter a topic to search." }, 400);

    const payload = { topic, location, kind, day: new Date().toISOString().slice(0, 10) };
    const cached = await guard.getCached(payload);
    if (cached) { await guard.logUsage(true); return guard.cachedResponse(cached); }

    const today = new Date().toISOString().slice(0, 10);
    const prompt = `Today is ${today}. Find up to 12 REAL, currently open speaking opportunities for an expert speaker on: ${topic}.
${location ? `Location focus: ${location} (include virtual events too).` : "Any location in the United States, plus virtual events."}
${kind !== "any" ? `Type of opportunity: ${kind}.` : "Include conferences, association annual meetings, summits, podcasts seeking guests, and church or ministry events."}
Prioritize listings that are OPEN NOW for: "Call for Proposals", "Call for Presenters", "Call for Speakers", "Request for Proposals" for sessions, keynote speaker applications, breakout or workshop session speakers, and panelists.
Always check these known target conferences and include any with an open or newly announced submission window: Ohio HR Conference (Ohio SHRM), Workhuman Live, SHRM national events, ATD International Conference and EXPO, Ragan Employee Communications and Culture Conference, Advanced Learning Institute conferences, WorldatWork Total Rewards Conference, AFLV Central (including National Black Greek Leadership Conference), AFLV West, Northeast Greek Leadership Association, Association of Fraternity/Sorority Advisors, Christian Leadership Alliance Outcomes Conference, The Church Network Conference, XP-Seminar, ALIGN (Intentional Churches), Church Leaders Summit (Church of Eleven22), Small Business Expo, ICF coaching chapter conferences, Midwest Leadership Summit (Central Exchange), National Speakers Association events, ASQ Lean and Six Sigma Conference, ASQ World Conference on Quality and Improvement.
Search broadly across these sectors when relevant to the topic: National Pan-Hellenic Council and Black Greek-letter organizations, fraternity and sorority national conventions and leadership conferences (NPC, NIC, AFLV, AFA, NALFO, NAPA, Boule and regional conferences), HR and SHRM conferences, talent and workplace culture events, employee engagement and recognition events, internal communications and culture conferences, total rewards and compensation events, trainer and talent development events, self help and personal development summits, life coaching and business coaching conferences (ICF chapters and similar), entrepreneurship and small business expos, speakers association events, leadership, quality and Six Sigma or process improvement events, faith based and church leadership conferences, healthcare and disability services (DODD) conferences.
In why_fit, say which role is open (keynote, breakout, workshop, panel, guest) and how to apply.
Rules: only events with a real web page you can cite; event date or submission deadline must be after ${today}; prefer the direct call for proposals page as url; no made-up events; leave unknown fields null.`;

    const res = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "sonar-pro",
        messages: [
          { role: "system", content: "You research speaking engagements. Return only verified, real, upcoming opportunities as strict JSON." },
          { role: "user", content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "gigs", schema: {
            type: "object",
            properties: { gigs: { type: "array", items: { type: "object", properties: {
              name: { type: "string" },
              platform_type: { type: "string", enum: ["conference", "association", "podcast", "ministry", "community", "other"] },
              organizer: { type: ["string", "null"] },
              event_date: { type: ["string", "null"] },
              deadline: { type: ["string", "null"] },
              location: { type: ["string", "null"] },
              url: { type: ["string", "null"] },
              audience: { type: ["string", "null"] },
              why_fit: { type: ["string", "null"] },
            }, required: ["name", "platform_type"] } } },
            required: ["gigs"],
          } },
        },
      }),
    });

    if (!res.ok) {
      console.error("perplexity", res.status, await res.text());
      const msg = res.status === 401 || res.status === 402
        ? "The live search account needs attention (key or credits)."
        : res.status === 429 ? "Search is busy. Wait a minute and try again." : "The search failed. Try again in a moment.";
      return json({ error: msg }, 200);
    }
    const data = await res.json();
    let gigs: unknown[] = [];
    try { gigs = JSON.parse(data.choices?.[0]?.message?.content ?? "{}").gigs ?? []; } catch { gigs = []; }
    const out = { gigs, citations: data.citations ?? [] };
    if (gigs.length > 0) await guard.saveCache(payload, out);
    await guard.logUsage(false);
    return json(out);
  } catch (e) {
    console.error("bopa-find-gigs", e);
    return json({ error: "The search failed. Try again in a moment." }, 200);
  }
});
