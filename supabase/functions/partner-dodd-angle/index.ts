import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { requireAuth } from "../_shared/authGuard.ts";

const MODEL = "google/gemini-3.6-flash";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const guard = await requireAuth(req, { requireAdmin: true });
    if (!guard.ok) {
      return new Response(JSON.stringify({ error: guard.error }), {
        status: guard.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const partner = String(body.partner_name ?? "").slice(0, 200);
    const offer = String(body.offer ?? "").slice(0, 500);
    const pitch = String(body.pitch ?? "").slice(0, 4000);
    if (!partner || !pitch) {
      return new Response(JSON.stringify({ error: "partner_name and pitch are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");

    const system = [
      "You rewrite business partner pitches into plain, caring language for an audience of Ohio DODD provider agency staff:",
      "direct support professionals, administrators, and family caregivers. Most are women, most are underpaid, most are tired.",
      "Rules: personal benefit first, business benefit second. No hype. No jargon. No em dashes or en dashes.",
      "Never promise clinical, medical, legal, or financial outcomes. Warm, respectful, specific.",
      "Return strict JSON only with keys: angle (one sentence, under 30 words, the DODD facing angle line),",
      "blurb (2 to 3 sentences a caregiver would actually read), cta (a short button label under 6 words).",
    ].join(" ");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          {
            role: "user",
            content: `Partner: ${partner}\nOffer: ${offer || "not specified"}\nTheir business pitch:\n${pitch}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      const details = await res.text();
      console.error(`[partner-dodd-angle] gateway ${res.status}: ${details}`);
      return new Response(JSON.stringify({ error: "AI request failed", status: res.status, details }), {
        status: res.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const json = await res.json();
    const raw = json?.choices?.[0]?.message?.content ?? "";
    let parsed: Record<string, string> = {};
    try {
      parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
    } catch {
      parsed = { angle: String(raw).trim().slice(0, 300), blurb: "", cta: "Take a look" };
    }

    return new Response(
      JSON.stringify({
        angle: parsed.angle ?? "",
        blurb: parsed.blurb ?? "",
        cta: parsed.cta || "Take a look",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[partner-dodd-angle]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
