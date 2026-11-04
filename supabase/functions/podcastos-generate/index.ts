import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, ownedProject, posCors, posJson, requireUser } from "../_shared/posAuth.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";

const KINDS = [
  "titles",
  "description",
  "show_notes",
  "chapters",
  "keywords",
  "quotes",
  "clips",
  "social",
  "review",
  "newsletter",
  "blog",
  "youtube",
] as const;
type Kind = typeof KINDS[number];

const INSTRUCTIONS: Record<Kind, string> = {
  titles:
    'Return {"titles":[{"text":"...","style":"curiosity|direct|listicle|quote","reason":"..."}]} with 8 episode titles under 70 characters.',
  description:
    'Return {"short":"...","long":"..."} where short is under 200 characters and long is 2 short paragraphs.',
  show_notes:
    'Return {"summary":"...","takeaways":["..."],"timestamps":[{"time":"MM:SS","label":"..."}],"resources":[{"label":"...","url":"..."}],"cta":"..."} using only links actually mentioned in the transcript.',
  chapters:
    'Return {"chapters":[{"start":"MM:SS","title":"..."}]} using the timestamps provided in the transcript lines. Never invent times.',
  keywords: 'Return {"keywords":["..."],"hashtags":["#..."]} with 15 keywords and 10 hashtags.',
  quotes: 'Return {"quotes":[{"text":"...","speaker":"...","time":"MM:SS"}]} with 6 verbatim pull quotes.',
  clips:
    'Return {"clips":[{"title":"...","start":"MM:SS","end":"MM:SS","hook":"...","why":"...","hook_score":1-100,"depth_score":1-100,"share_score":1-100,"score":1-100}]} with 6 self-contained clips of 20 to 90 seconds, using only the timestamps given. Start each clip on the exact punchy first sentence, never on filler like "so yeah" or "like I was saying". End on a crisp closing line that would loop cleanly. hook_score rates how hard the first 3 seconds stop a scroller, depth_score rates emotional or insight value, share_score rates how likely people are to share or save it, and score is the overall viral potential. Sort clips from highest score to lowest.',
  social:
    'Return {"posts":[{"platform":"linkedin|x|instagram","text":"..."}]} with 6 posts written in the brand voice.',
  review:
    'Act as an honest editorial reviewer. Return {"overall":1-100,"scores":[{"area":"hook|structure|storytelling|guest_value|pacing|clarity|call_to_action","score":1-100,"note":"..."}],"strengths":["..."],"fixes":[{"issue":"...","fix":"...","time":"MM:SS"}],"weak_spots":[{"time":"MM:SS","why":"..."}],"audience_fit":"..."} using only timestamps present in the transcript.',
  newsletter:
    'Return {"subject":"...","preview":"...","body":"...","cta":"..."} for one email newsletter issue about this episode. Body is plain text with short paragraphs and a bulleted takeaway list, under 500 words.',
  blog:
    'Return {"title":"...","slug":"...","meta_description":"...","body":"...","faq":[{"q":"...","a":"..."}]} for an SEO article of 900 to 1200 words. Body uses markdown headings and only facts from the transcript.',
  youtube:
    'Return {"title":"...","description":"...","tags":["..."],"chapters":[{"start":"MM:SS","title":"..."}],"pinned_comment":"...","thumbnail_ideas":["..."]} for the YouTube upload, with the description under 4500 characters.',
};

function mmss(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: posCors });

  const userId = await requireUser(req);
  if (!userId) return posJson({ error: "Sign in required" }, 401);

  let body: { project_id?: string; kind?: string; extra?: string; force?: boolean };
  try {
    body = await req.json();
  } catch {
    return posJson({ error: "Invalid request body" }, 400);
  }
  const kind = body.kind as Kind;
  if (!body.project_id || !KINDS.includes(kind)) {
    return posJson({ error: "project_id and a valid kind are required" }, 400);
  }

  const db = adminClient();
  const project = await ownedProject(userId, body.project_id);
  if (!project) return posJson({ error: "Project not found" }, 404);

  const { data: segments } = await db
    .from("pos_transcript_segments")
    .select("start_time,end_time,text,edited_text,removed,pos_speakers(name)")
    .eq("project_id", body.project_id)
    .order("seq");
  const kept = (segments ?? []).filter((s) => !s.removed);
  if (!kept.length) return posJson({ error: "Transcribe the episode first" }, 400);

  const transcript = kept
    .map((s) => {
      const speaker = (s as { pos_speakers?: { name?: string } }).pos_speakers?.name ?? "Speaker";
      return `[${mmss(Number(s.start_time))}] ${speaker}: ${s.edited_text ?? s.text}`;
    })
    .join("\n")
    .slice(0, 120_000);

  const brand = project.brand as Record<string, string> | null;
  const brandBlock = brand
    ? `Brand: ${brand.brand_name ?? ""}\nShow: ${brand.show_name ?? ""}\nAbout: ${brand.description ?? ""}\nAudience: ${brand.audience ?? ""}\nVoice: ${brand.voice ?? ""}\nTopics: ${brand.topics ?? ""}\nAvoid: ${brand.avoid ?? ""}\nCall to action: ${brand.default_cta ?? ""}`
    : "No brand profile set.";

  const guest = [project.guest_name, project.guest_title, project.guest_org].filter(Boolean).join(", ");

  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return posJson({ error: "AI is not configured for this project" }, 500);

  const MODEL = "google/gemini-3.6-flash";
  const guard = await createAIGuard({ req, functionName: "podcastos-generate", model: MODEL, allowAnon: false });
  if (guard.quotaExceeded) return guard.quotaResponse!;

  const cacheKeyPayload = { kind, brandBlock, guest, title: project.title, extra: body.extra ?? "", transcript };

  async function persist(content: unknown, cached: boolean) {
    const { data: saved, error } = await db
      .from("pos_generated_content")
      .upsert(
        { project_id: body.project_id, content_type: kind, content },
        { onConflict: "project_id,content_type" },
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return posJson({ ok: true, record: saved, cached });
  }

  try {
    if (!body.force) {
      const cached = await guard.getCached(cacheKeyPayload);
      if (cached) {
        await guard.logUsage(true);
        return await persist(cached, true);
      }
    }

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content:
              `You are a senior podcast producer. Write in the brand voice. Never use em dashes or en dashes. Never invent facts, links, or timestamps that are not in the transcript. Respond with JSON only.\n\n${brandBlock}`,
          },
          {
            role: "user",
            content: `Episode: ${project.title}${guest ? `\nGuest: ${guest}` : ""}${
              body.extra ? `\nExtra direction: ${String(body.extra).slice(0, 1000)}` : ""
            }\n\nTask: ${INSTRUCTIONS[kind]}\n\nTranscript:\n${transcript}`,
          },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const details = await res.text();
      console.error(`podcastos-generate gateway [${res.status}]: ${details}`);
      const friendly =
        res.status === 402
          ? "AI credits are used up. Add credits in Settings, then try again."
          : res.status === 429
          ? "The AI is busy right now. Wait a minute and try again."
          : res.status === 403
          ? "AI access is blocked for this workspace right now."
          : "The AI request failed. Try again in a moment.";
      // Out of credits is an expected state, not a crash: answer 200 with the
      // reason in the body (callers read data.error) so the page never blanks.
      const httpStatus = res.status === 402 ? 200 : res.status;
      return posJson({ error: friendly, status: res.status, outOfCredits: res.status === 402 }, httpStatus);
    }

    const raw = (await res.json())?.choices?.[0]?.message?.content ?? "{}";
    let content: unknown;
    try {
      content = JSON.parse(raw);
    } catch {
      return posJson({ error: "The AI returned an unreadable response. Try again." }, 502);
    }

    await guard.saveCache(cacheKeyPayload, content);
    await guard.logUsage(false);

    return await persist(content, false);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Generation failed";
    console.error("podcastos-generate:", message);
    return posJson({ error: message }, 500);
  }
});
