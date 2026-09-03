import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, ownedProject, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

const BUCKET = "podcastos-media";
const GATEWAY = "https://ai.gateway.lovable.dev/v1";

/** Thumbnail art directions. Kept server side so prompts stay consistent. */
/** Overlay placement instructions keyed by the contrast analyzer zones. */
const POSITIONS: Record<string, string> = {
  "top-left": "Place the text block in the upper left third of the frame.",
  "top-center": "Place the text block across the top center of the frame.",
  "top-right": "Place the text block in the upper right third of the frame.",
  "middle-left": "Place the text block on the left side at mid height.",
  "middle-right": "Place the text block on the right side at mid height.",
  "bottom-left": "Place the text block in the lower left third of the frame, well clear of the bottom right corner.",
  "bottom-center": "Place the text block along the bottom center, well clear of the bottom right corner.",
};

const STYLES: Record<string, string> = {
  split:
    "Split screen composition: the first person on the left, the second person on the right, separated by a bold diagonal light streak. Both faces large, sharp and well lit.",
  reaction:
    "Both people side by side with strong expressive reaction faces, leaning toward the camera, dramatic rim lighting, high contrast background.",
  conversation:
    "Both people facing slightly toward each other in a cinematic podcast studio, warm key light, shallow depth of field, microphones visible but not covering the faces.",
  bold:
    "Both faces cut out and layered over a bold flat color background with a strong geometric shape behind them, poster style, extreme contrast.",
  spotlight:
    "One large hero face on the right filling most of the frame, the second person smaller on the left, single hard spotlight from above, deep shadow background, very high contrast.",
  arrow:
    "Faces on the right side with a thick bright arrow or circle graphic pointing at a key element on the left, saturated primary colors, energetic creator style composition.",
  navy_gold:
    "Premium navy blue and gold color grade, faces lit with soft studio light, subtle gold geometric accents and a clean dark gradient background, executive and trustworthy feel.",
  question:
    "Faces on one side with a bold empty color block on the other side reserved for large text, expressions curious and questioning, clean edges, strong separation between subject and background.",
  faith:
    "Warm inspirational lighting with soft golden rays behind the people, calm confident expressions, church or sanctuary style depth in the background, hopeful and uplifting mood.",
  boardroom:
    "Faces sharp in the foreground with a blurred modern boardroom or city skyline behind them, cool professional color grade, business authority feel.",
  magazine:
    "Editorial magazine cover composition, subject centered with generous negative space, refined typography friendly layout, muted premium palette, high fashion studio lighting.",
  duotone:
    "Faces treated in a bold two color duotone with a hard cutout edge over a contrasting flat background, modern graphic poster look, very punchy at small sizes.",
};

async function fileFromPath(admin: ReturnType<typeof adminClient>, path: string) {
  const { data, error } = await admin.storage.from(BUCKET).download(path);
  if (error || !data) throw new Error(`Could not read the image at ${path}`);
  const bytes = new Uint8Array(await data.arrayBuffer());
  return new Blob([bytes], { type: data.type || "image/png" });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: posCors });

  try {
    const userId = await requireUser(req);
    if (!userId) return posJson({ error: "Not signed in" }, 401);

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return posJson({ error: "AI is not configured yet." }, 500);

    const body = await req.json().catch(() => ({}));
    const projectId = String(body.project_id ?? "");

    // Sign mode: hand back short lived preview URLs for paths the caller owns.
    if (String(body.mode ?? "") === "sign") {
      const admin = adminClient();
      if (!(await ownedProject(userId, projectId))) {
        return posJson({ error: "Not your project" }, 403);
      }
      const paths = Array.isArray(body.paths) ? body.paths.map((p: unknown) => String(p)).slice(0, 60) : [];
      const urls: Record<string, string> = {};
      for (const p of paths) {
        const { data } = await admin.storage.from(BUCKET).createSignedUrl(p, 60 * 60 * 6);
        if (data?.signedUrl) urls[p] = data.signedUrl;
      }
      return posJson({ urls });
    }

    /** Shared vision grader so both fresh renders and text composites are scored the same way. */
    const gradeImage = async (imageUrl: string, epTitle: string) => {
      let score: number | null = null;
      let reason = "";
      let tips: string[] = [];
      try {
        const scoreRes = await fetch(`${GATEWAY}/chat/completions`, {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-3.6-flash",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "You grade YouTube podcast thumbnails for click through potential against industry best practice. Score 0 to 100 using this rubric: face clarity and size at mobile scale (25), contrast and color separation from the YouTube background (15), overlay text readability of 3 to 5 words at 120 pixels wide (20), authentic emotion on the face (15), curiosity gap tied to the topic (15), clean uncluttered composition with a clear focal point (10). A publishable thumbnail scores 95 or higher, so only award 95 plus when every rubric item is strong. Be honest and strict. Tips must be concrete visual changes that would raise the score toward 95. Reply as JSON with keys score (number), reason (one short sentence), tips (array of up to 3 short strings). Never use dashes in the text.",
              },
              {
                role: "user",
                content: [
                  { type: "text", text: `Episode title: ${epTitle || "Untitled episode"}. Grade this thumbnail.` },
                  { type: "image_url", image_url: { url: imageUrl } },
                ],
              },
            ],
          }),
        });
        if (scoreRes.ok) {
          const sj = (await scoreRes.json()) as { choices?: { message?: { content?: string } }[] };
          const parsed = JSON.parse(sj.choices?.[0]?.message?.content ?? "{}") as {
            score?: number;
            reason?: string;
            tips?: string[];
          };
          if (typeof parsed.score === "number") score = Math.max(0, Math.min(100, Math.round(parsed.score)));
          reason = String(parsed.reason ?? "");
          tips = Array.isArray(parsed.tips) ? parsed.tips.map((t) => String(t)).slice(0, 3) : [];
        } else {
          console.error(`viral score failed [${scoreRes.status}]`);
        }
      } catch (e) {
        console.error("viral score error:", e);
      }
      return { score, reason, tips };
    };

    // Score mode: grade an image that already lives in storage, for example after
    // the browser burned the hook text onto it.
    if (String(body.mode ?? "") === "score") {
      if (!(await ownedProject(userId, projectId))) return posJson({ error: "Not your project" }, 403);
      const admin = adminClient();
      const path = String(body.path ?? "");
      if (!path.startsWith(`${userId}/`)) return posJson({ error: "Not your file" }, 403);
      const { data: signed } = await admin.storage.from(BUCKET).createSignedUrl(path, 60 * 60 * 6);
      if (!signed?.signedUrl) return posJson({ error: "Could not read that image" }, 404);
      const graded = await gradeImage(signed.signedUrl, String(body.title ?? ""));
      return posJson({ path, url: signed.signedUrl, ...graded, style: String(body.style ?? "") });
    }

    // Hook mode: short punchy overlay lines that are deliberately different from the show title.
    if (String(body.mode ?? "") === "hook") {
      if (!(await ownedProject(userId, projectId))) return posJson({ error: "Not your project" }, 403);
      const epTitle = String(body.title ?? "").trim().slice(0, 200);
      const showTitle = String(body.show_title ?? "From I CANT to I WILL").trim().slice(0, 120);
      const res = await fetch(`${GATEWAY}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3.6-flash",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You write thumbnail hook text for YouTube podcast episodes. Rules: 2 to 4 words, 20 characters or fewer, ALL CAPS, plain words that read at phone size, a clear curiosity gap, no dashes, no punctuation except a question mark, and never the show name or the full episode title. Reply as JSON with key options, an array of exactly 5 strings.",
            },
            {
              role: "user",
              content: `Show name to avoid repeating: "${showTitle}". Episode title: "${epTitle}". Give 5 short hook options.`,
            },
          ],
        }),
      });
      if (!res.ok) {
        const details = await res.text().catch(() => "");
        if (res.status === 402) return posJson({ error: "AI credits are used up. Add credits, then try again." }, 402);
        return posJson({ error: "Could not write hook ideas", details }, res.status);
      }
      const j = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const parsed = JSON.parse(j.choices?.[0]?.message?.content ?? "{}") as { options?: unknown };
      const options = Array.isArray(parsed.options)
        ? parsed.options
            .map((o) => String(o).trim().toUpperCase().replace(/["'.]/g, ""))
            .filter((o) => o && o.length <= 24 && o.toLowerCase() !== showTitle.toLowerCase())
            .slice(0, 5)
        : [];
      if (!options.length) return posJson({ error: "The assistant returned nothing. Try again." }, 502);
      return posJson({ options });
    }

    // Art direction mode: write clickable art direction language for the notes box.

    if (String(body.mode ?? "") === "art_direction") {
      if (!(await ownedProject(userId, projectId))) return posJson({ error: "Not your project" }, 403);
      const epTitle = String(body.title ?? "").trim().slice(0, 160);
      const styleKey = String(body.style ?? "split");
      const overlayText = String(body.overlay_text ?? "").trim().slice(0, 40);
      const seed = String(body.seed ?? "").trim().slice(0, 200);
      const res = await fetch(`${GATEWAY}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3.6-flash",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are an art director for high performing YouTube podcast thumbnails. Write art direction notes that an image model can follow: concrete color grade, lighting, background, props, wardrobe, expression, and composition. Each option is one or two sentences, under 240 characters, no text or lettering instructions, no dashes, plain language. Reply as JSON with key options, an array of exactly 3 strings.",
            },
            {
              role: "user",
              content: `Episode title: ${epTitle || "leadership and personal growth podcast"}. Base style: ${
                STYLES[styleKey] ?? STYLES.split
              }${overlayText ? `. Overlay words on the image: "${overlayText}"` : ""}${
                seed ? `. Host direction to build on: ${seed}` : ""
              }. Give 3 distinct art direction options.`,
            },
          ],
        }),
      });
      if (!res.ok) {
        const details = await res.text().catch(() => "");
        if (res.status === 402) return posJson({ error: "AI credits are used up. Add credits, then try again." }, 402);
        return posJson({ error: "Could not write art direction", details }, res.status);
      }
      const j = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const parsed = JSON.parse(j.choices?.[0]?.message?.content ?? "{}") as { options?: unknown };
      const options = Array.isArray(parsed.options)
        ? parsed.options.map((o) => String(o).trim()).filter(Boolean).slice(0, 3)
        : [];
      if (!options.length) return posJson({ error: "The assistant returned nothing. Try again." }, 502);
      return posJson({ options });
    }

    const title = String(body.title ?? "").trim().slice(0, 120);
    const hostPath = String(body.host_path ?? "");
    const guestPath = String(body.guest_path ?? "");
    const styleKey = String(body.style ?? "split");
    const overlay = String(body.overlay_text ?? "").trim().slice(0, 40);
    // When the browser burns the hook text in afterwards, the model must leave the plate empty.
    const localText = String(body.text_render ?? "") === "local";

    // Contrast safety: where the words go and what color they are.
    const overlayPosition = String(body.overlay_position ?? "").trim().slice(0, 20);
    const overlayColor = String(body.overlay_color ?? "").trim().slice(0, 40);
    const overlayScrim = body.overlay_scrim === true;
    const extra = String(body.notes ?? "").trim().slice(0, 300);
    // Improvement pass: prior score feedback and tips are fed back into the prompt.
    const fixTips = Array.isArray(body.fix_tips)
      ? body.fix_tips.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 4)
      : [];
    const fixReason = String(body.fix_reason ?? "").trim().slice(0, 200);

    if (!projectId) return posJson({ error: "project_id is required" }, 400);
    if (!hostPath) return posJson({ error: "Upload your host photo first" }, 400);

    const project = await ownedProject(userId, projectId);
    if (!project) return posJson({ error: "Episode not found" }, 404);

    const admin = adminClient();
    const style = STYLES[styleKey] ?? STYLES.split;

    const prompt = [
      "Create a YouTube podcast thumbnail in 16 by 9 landscape format.",
      guestPath
        ? "Use the two supplied reference photos as the two people. Keep both faces recognizable and photorealistic, do not change their identity, skin tone, glasses or facial hair."
        : "Use the supplied reference photo as the person. Keep the face recognizable and photorealistic, do not change identity, skin tone, glasses or facial hair.",
      style,
      overlay && localText
        ? [
            "Do not add any text, lettering, numbers, captions or logos to the image. The words are added later by the app.",
            `Leave a clean flat area with room for a short headline, with simple low detail background there so text stays readable. ${
              POSITIONS[overlayPosition] ?? ""
            }`,
            "Keep both faces clear of that area, and keep the bottom right corner clear because YouTube stamps a duration badge there.",
          ]
            .filter(Boolean)
            .join(" ")
        : overlay
        ? [
            `Include short bold uppercase text reading exactly "${overlay}" in a heavy sans serif with a strong outline.`,
            "Keep the text fully inside the central safe area, at least 5 percent away from every edge, never covering a face, and keep the bottom right corner clear because YouTube stamps a duration badge there.",
            POSITIONS[overlayPosition] ?? "",
            overlayColor ? `Render the text in ${overlayColor}.` : "",
            overlayScrim
              ? "Place the text on a solid or heavily darkened color block so it stays readable against the busy background, with at least a 4.5 to 1 contrast ratio between text and the area right behind it."
              : "Make sure the area right behind the text is simple and flat enough to keep at least a 4.5 to 1 contrast ratio with the text.",
          ]
            .filter(Boolean)
            .join(" ")

        : "Do not add any text or lettering to the image.",

      extra,
      fixReason ? `The previous version was graded as follows, fix it: ${fixReason}` : "",
      fixTips.length
        ? `Apply these specific improvements: ${fixTips.join("; ")}. Make the faces larger, raise contrast, and strengthen the curiosity gap.`
        : "",
      `Episode topic for mood only: ${title || "leadership and personal growth podcast"}.`,
      "Highly clickable, high contrast, saturated colors, clean edges, no watermarks, no logos, no extra limbs.",
    ]
      .filter(Boolean)
      .join(" ");

    const form = new FormData();
    form.append("model", "openai/gpt-image-2");
    form.append("prompt", prompt);
    form.append("size", "1536x1024");
    form.append("quality", "medium");
    // JPEG keeps the file under the 2 MB YouTube thumbnail limit.
    form.append("output_format", "jpeg");
    form.append("output_compression", "85");
    form.append("image[]", await fileFromPath(admin, hostPath), "host.png");
    if (guestPath) form.append("image[]", await fileFromPath(admin, guestPath), "guest.png");

    const res = await fetch(`${GATEWAY}/images/edits`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });

    if (!res.ok) {
      const details = await res.text().catch(() => "");
      console.error(`thumbnail generation failed [${res.status}]: ${details}`);
      if (res.status === 402) {
        return posJson(
          { error: "AI credits are used up. Add credits to the workspace, then generate again." },
          402,
        );
      }
      if (res.status === 403) {
        return posJson(
          { error: "AI image generation is blocked by the workspace AI limit. Raise the limit, then try again." },
          403,
        );
      }
      return posJson({ error: "Thumbnail generation failed", details }, res.status);
    }

    const json = (await res.json()) as { data?: { b64_json?: string }[] };
    const b64 = json.data?.[0]?.b64_json;
    if (!b64) return posJson({ error: "The model returned no image. Try a different style." }, 502);

    const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const path = `${userId}/thumbnails/${projectId}-ai-thumb-${Date.now()}-${crypto.randomUUID().slice(0, 6)}.jpg`;
    const { error: upErr } = await admin.storage.from(BUCKET).upload(path, bin, {
      contentType: "image/jpeg",
      upsert: false,
    });
    if (upErr) throw upErr;

    const { data: signed } = await admin.storage.from(BUCKET).createSignedUrl(path, 60 * 60 * 6);

    // Viral score: a second, cheap vision pass rates click appeal.
    let score: number | null = null;
    let reason = "";
    let tips: string[] = [];
    try {
      const scoreRes = await fetch(`${GATEWAY}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3.6-flash",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You grade YouTube podcast thumbnails for click through potential against industry best practice. Score 0 to 100 using this rubric: face clarity and size at mobile scale (25), contrast and color separation from the YouTube background (15), overlay text readability of 3 to 5 words at 120 pixels wide (20), authentic emotion on the face (15), curiosity gap tied to the topic (15), clean uncluttered composition with a clear focal point (10). A publishable thumbnail scores 95 or higher, so only award 95 plus when every rubric item is strong. Be honest and strict. Tips must be concrete visual changes that would raise the score toward 95. Reply as JSON with keys score (number), reason (one short sentence), tips (array of up to 3 short strings). Never use dashes in the text.",

            },
            {
              role: "user",
              content: [
                { type: "text", text: `Episode title: ${title || "Untitled episode"}. Grade this thumbnail.` },
                { type: "image_url", image_url: { url: signed?.signedUrl ?? `data:image/jpeg;base64,${b64}` } },
              ],
            },
          ],
        }),
      });
      if (scoreRes.ok) {
        const sj = (await scoreRes.json()) as { choices?: { message?: { content?: string } }[] };
        const parsed = JSON.parse(sj.choices?.[0]?.message?.content ?? "{}") as {
          score?: number;
          reason?: string;
          tips?: string[];
        };
        if (typeof parsed.score === "number") score = Math.max(0, Math.min(100, Math.round(parsed.score)));
        reason = String(parsed.reason ?? "");
        tips = Array.isArray(parsed.tips) ? parsed.tips.map((t) => String(t)).slice(0, 3) : [];
      } else {
        console.error(`viral score failed [${scoreRes.status}]`);
      }
    } catch (e) {
      console.error("viral score error:", e);
    }

    return posJson({ path, url: signed?.signedUrl ?? null, score, reason, tips, style: styleKey });
  } catch (e) {
    console.error("podcastos-thumbnail error:", e);
    return posJson({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
