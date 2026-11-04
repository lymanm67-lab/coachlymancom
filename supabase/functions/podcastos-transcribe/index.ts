import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, ownedProject, posCors, posJson, requireUser } from "../_shared/posAuth.ts";
import { diarizeChunks, pickProvider } from "../_shared/posTranscribe.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: posCors });

  const userId = await requireUser(req);
  if (!userId) return posJson({ error: "Sign in required" }, 401);

  let body: {
    project_id?: string;
    provider?: string;
    /** Pre-transcribed windows from the browser chunker (long recordings). */
    chunks?: { start_time?: number; end_time?: number; text?: string }[];
  };
  try {
    body = await req.json();
  } catch {
    return posJson({ error: "Invalid request body" }, 400);
  }
  const projectId = body.project_id;
  if (!projectId || typeof projectId !== "string") {
    return posJson({ error: "project_id is required" }, 400);
  }


  const db = adminClient();
  const project = await ownedProject(userId, projectId);
  if (!project) return posJson({ error: "Project not found" }, 404);
  // Prefer the audio-only track when the episode was uploaded as two files.
  const sourcePath = project.audio_path ?? project.media_path;
  if (!sourcePath) return posJson({ error: "Upload a recording first" }, 400);

  await db.from("pos_projects").update({
    transcript_status: "processing",
    status: "transcribing",
    error_message: null,
  }).eq("id", projectId);

  try {
    let providerName = "browser-chunks";
    let segments: {
      speaker_label: string;
      start_time: number;
      end_time: number;
      text: string;
      confidence: number | null;
      estimated: boolean;
    }[];

    if (body.chunks?.length) {
      // Browser already transcribed each window; split it into host/guest turns.
      segments = await diarizeChunks(body.chunks, {
        hostName: project.host_name || "Lyman Montgomery",
        guestName: project.guest_name ?? null,
      });
    } else {
      const { data: signed } = await db.storage
        .from("podcastos-media")
        .createSignedUrl(sourcePath, 60 * 60 * 3);
      if (!signed?.signedUrl) throw new Error("Could not access the uploaded recording.");

      const provider = pickProvider(body.provider);
      providerName = provider.name;
      segments = await provider.transcribe({
        mediaUrl: signed.signedUrl,
        mimeType: (project.audio_path ? project.audio_type : project.media_type) ?? "audio/mpeg",
        fileName: (project.audio_path ? project.audio_name : project.media_name) ?? "recording.mp3",
        durationSeconds: project.duration ? Number(project.duration) : null,
      });
    }
    if (!segments.length) throw new Error("No speech was detected in this recording.");


    // Reset any prior transcript for this project.
    await db.from("pos_transcript_segments").delete().eq("project_id", projectId);
    await db.from("pos_speakers").delete().eq("project_id", projectId);

    const labels = [...new Set(segments.map((s) => s.speaker_label))];
    const hostName = project.host_name || "Lyman Montgomery";
    const guestName = project.guest_name || "Guest";
    const nameFor = (label: string) =>
      label === "Speaker 1" ? hostName : label === "Speaker 2" ? guestName : label;
    const { data: speakers } = await db.from("pos_speakers").insert(
      labels.map((label) => ({ project_id: projectId, label, name: nameFor(label) })),
    ).select("id,label");
    const speakerId = new Map((speakers ?? []).map((s) => [s.label, s.id]));

    const rows = segments.map((s, i) => ({
      project_id: projectId,
      speaker_id: speakerId.get(s.speaker_label) ?? null,
      seq: i,
      start_time: s.start_time,
      end_time: s.end_time,
      text: s.text,
      confidence: s.confidence,
    }));
    for (let i = 0; i < rows.length; i += 500) {
      const { error } = await db.from("pos_transcript_segments").insert(rows.slice(i, i + 500));
      if (error) throw new Error(error.message);
    }

    const lastEnd = segments[segments.length - 1].end_time;
    await db.from("pos_projects").update({
      transcript_status: segments[0].estimated ? "ready_estimated" : "ready",
      status: "ready",
      duration: project.duration ?? lastEnd,
    }).eq("id", projectId);

    return posJson({
      ok: true,
      provider: providerName,
      segments: rows.length,
      speakers: labels.length,
      estimated_timestamps: segments[0].estimated,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Transcription failed";
    // Too-large is expected: the studio splits the recording and retries with
    // chunks, so reply normally instead of flagging a crash or failing the episode.
    if (/too large/i.test(message)) {
      return posJson({ error: message, too_large: true }, 200);
    }
    console.error("podcastos-transcribe:", message);
    await db.from("pos_projects").update({
      transcript_status: "failed",
      status: "failed",
      error_message: message,
    }).eq("id", projectId);
    return posJson({ error: message }, 500);
  }
});
