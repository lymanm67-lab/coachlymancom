import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { ownedProject, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

/**
 * Transcribes ONE short audio chunk (WAV) produced in the browser.
 * Long recordings exceed the built-in transcriber's 24 MB limit, so the client
 * slices them into windows and calls this endpoint once per window.
 */
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: posCors });

  const userId = await requireUser(req);
  if (!userId) return posJson({ error: "Sign in required" }, 401);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return posJson({ error: "Expected multipart form data" }, 400);
  }

  const projectId = String(form.get("project_id") ?? "");
  const file = form.get("file");
  if (!projectId || !(file instanceof File)) {
    return posJson({ error: "project_id and file are required" }, 400);
  }
  if (file.size < 2048) return posJson({ error: "This audio chunk is empty" }, 400);
  if (file.size > 24 * 1024 * 1024) return posJson({ error: "Chunk too large" }, 413);

  const project = await ownedProject(userId, projectId);
  if (!project) return posJson({ error: "Project not found" }, 404);

  const upstream = new FormData();
  upstream.append("model", "openai/gpt-4o-mini-transcribe");
  upstream.append("file", file, file.name || "chunk.wav");

  const res = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
    method: "POST",
    headers: { "Lovable-API-Key": Deno.env.get("LOVABLE_API_KEY") ?? "" },
    body: upstream,
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("podcastos-transcribe-chunk:", res.status, detail);
    if (res.status === 402) {
      return posJson(
        { error: "AI credits are exhausted, so transcription cannot run. Top up AI credits in Settings, then transcribe again.", code: "no_credits" },
        200,
      );
    }
    if (res.status === 429) {
      return posJson({ error: "Transcription is rate limited right now. Try again in a minute.", code: "rate_limited" }, 429);
    }
    return posJson({ error: `Transcription failed [${res.status}]` }, res.status);
  }
  const text = (await res.json())?.text?.trim() ?? "";
  return posJson({ text });
});
