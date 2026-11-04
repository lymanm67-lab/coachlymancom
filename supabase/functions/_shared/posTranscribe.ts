/**
 * Transcription provider abstraction for PodcastOS Studio.
 *
 * Providers implement `transcribe()` and return normalized segments so the
 * rest of the app never depends on a specific vendor. Add a provider by
 * writing a new object and registering it in `pickProvider()`.
 */

export interface PosSegment {
  speaker_label: string;
  start_time: number;
  end_time: number;
  text: string;
  confidence: number | null;
  /** True when timestamps are estimated rather than reported by the provider. */
  estimated: boolean;
}

export interface TranscribeInput {
  /** Signed, publicly fetchable URL to the media file. */
  mediaUrl: string;
  mimeType: string;
  fileName: string;
  /** Known media duration in seconds, when the client measured it. */
  durationSeconds: number | null;
}

export interface TranscriptionProvider {
  name: string;
  supportsWordTimestamps: boolean;
  supportsDiarization: boolean;
  transcribe(input: TranscribeInput): Promise<PosSegment[]>;
}

/* ------------------------------------------------------------------ */
/* Deepgram: real word-level timestamps + speaker diarization         */
/* ------------------------------------------------------------------ */

const deepgram: TranscriptionProvider = {
  name: "deepgram",
  supportsWordTimestamps: true,
  supportsDiarization: true,
  async transcribe({ mediaUrl }) {
    const key = Deno.env.get("DEEPGRAM_API_KEY")!;
    const res = await fetch(
      "https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&diarize=true&paragraphs=true&punctuate=true",
      {
        method: "POST",
        headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ url: mediaUrl }),
      },
    );
    if (!res.ok) {
      throw new Error(`Deepgram failed [${res.status}]: ${await res.text()}`);
    }
    const data = await res.json();
    const alt = data?.results?.channels?.[0]?.alternatives?.[0];
    const paragraphs = alt?.paragraphs?.paragraphs ?? [];
    const out: PosSegment[] = [];
    for (const p of paragraphs) {
      const text = (p.sentences ?? []).map((s: { text: string }) => s.text).join(" ").trim();
      if (!text) continue;
      out.push({
        speaker_label: `Speaker ${(p.speaker ?? 0) + 1}`,
        start_time: Number(p.start ?? 0),
        end_time: Number(p.end ?? 0),
        text,
        confidence: alt?.confidence ?? null,
        estimated: false,
      });
    }
    return out;
  },
};

/* ------------------------------------------------------------------ */
/* Lovable AI: text transcript, then AI paragraph/speaker segmentation */
/* Timestamps are proportional estimates and flagged as such.          */
/* ------------------------------------------------------------------ */

const lovable: TranscriptionProvider = {
  name: "lovable-ai",
  supportsWordTimestamps: false,
  supportsDiarization: false,
  async transcribe({ mediaUrl, mimeType, fileName, durationSeconds }) {
    const apiKey = Deno.env.get("LOVABLE_API_KEY")!;

    const tooLarge = () =>
      new Error(
        "This recording is too large for a single transcription request, so it will be split automatically in the studio. Recordings up to 100 MB and beyond are supported through window by window transcription.",
      );
    // Check the size first so a long recording is never pulled into memory.
    const head = await fetch(mediaUrl, { method: "HEAD" }).catch(() => null);
    const declared = Number(head?.headers.get("content-length") ?? 0);
    if (declared > 24 * 1024 * 1024) throw tooLarge();

    const media = await fetch(mediaUrl);
    if (!media.ok) throw new Error("Could not read the uploaded recording from storage.");
    const blob = await media.blob();
    if (blob.size > 24 * 1024 * 1024) throw tooLarge();

    const form = new FormData();
    form.append("model", "openai/gpt-4o-transcribe");
    form.append("file", new File([blob], fileName, { type: mimeType }));
    const stt = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
    if (!stt.ok) throw new Error(`Transcription failed [${stt.status}]: ${await stt.text()}`);
    const full = (await stt.json())?.text?.trim() ?? "";
    if (!full) throw new Error("The recording produced no speech.");

    // Split into speaker turns / paragraphs with an AI pass (no timestamps invented).
    const seg = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3.6-flash",
        messages: [
          {
            role: "system",
            content:
              "Split a raw transcript into speaker turns. Return JSON: {\"segments\":[{\"speaker\":\"Speaker 1\",\"text\":\"...\"}]}. Keep the wording exactly as given. Use Speaker 1 and Speaker 2 only when a change of speaker is clearly evident; otherwise keep one speaker. Never add or remove words.",
          },
          { role: "user", content: full },
        ],
        response_format: { type: "json_object" },
      }),
    });

    let turns: { speaker?: string; text?: string }[] = [];
    if (seg.ok) {
      try {
        const parsed = JSON.parse((await seg.json())?.choices?.[0]?.message?.content ?? "{}");
        if (Array.isArray(parsed?.segments)) turns = parsed.segments;
      } catch { /* fall through to paragraph split */ }
    }
    if (!turns.length) {
      turns = full
        .split(/(?<=[.!?])\s+(?=[A-Z])/)
        .reduce<string[][]>((acc, s, i) => {
          const bucket = Math.floor(i / 4);
          (acc[bucket] ??= []).push(s);
          return acc;
        }, [])
        .map((chunk) => ({ speaker: "Speaker 1", text: chunk.join(" ") }));
    }

    const clean = turns.filter((t) => (t.text ?? "").trim().length);
    const totalChars = clean.reduce((n, t) => n + (t.text ?? "").length, 0) || 1;
    const total = durationSeconds && durationSeconds > 0 ? durationSeconds : totalChars / 15;
    let cursor = 0;
    return clean.map((t) => {
      const text = (t.text ?? "").trim();
      const span = (text.length / totalChars) * total;
      const start = cursor;
      cursor += span;
      return {
        speaker_label: t.speaker?.trim() || "Speaker 1",
        start_time: Number(start.toFixed(2)),
        end_time: Number(cursor.toFixed(2)),
        text,
        confidence: null,
        estimated: true,
      };
    });
  },
};

/** Chooses the best available provider. Deepgram wins when a key exists. */
export function pickProvider(preferred?: string): TranscriptionProvider {
  const providers: TranscriptionProvider[] = [];
  if (Deno.env.get("DEEPGRAM_API_KEY")) providers.push(deepgram);
  providers.push(lovable);
  if (preferred) {
    const match = providers.find((p) => p.name === preferred);
    if (match) return match;
  }
  return providers[0];
}

/* ------------------------------------------------------------------ */
/* Speaker splitting for browser-chunked transcripts                  */
/* ------------------------------------------------------------------ */

export interface DiarizeNames {
  hostName: string;
  guestName: string | null;
}

interface RawChunk {
  start_time?: number;
  end_time?: number;
  text?: string;
}

/**
 * Splits each browser-transcribed window into host / guest turns with an AI
 * pass, then spreads timestamps proportionally inside that window. Speaker 1 is
 * always the host, Speaker 2 the guest. A window that cannot be split falls
 * back to a single host-labelled segment so nothing is lost.
 */
export async function diarizeChunks(
  chunks: RawChunk[],
  { hostName, guestName }: DiarizeNames,
): Promise<PosSegment[]> {
  const apiKey = Deno.env.get("LOVABLE_API_KEY") ?? "";
  const usable = chunks.filter((c) => (c.text ?? "").trim().length);

  const systemPrompt =
    `You split a raw podcast interview transcript into speaker turns. ` +
    `The host is ${hostName}: he welcomes listeners, asks the questions, and reacts. ` +
    (guestName
      ? `The guest is ${guestName}: he answers the questions and tells his own story. `
      : `There is one guest who answers the questions. `) +
    `Return JSON: {"turns":[{"speaker":"host","text":"..."},{"speaker":"guest","text":"..."}]}. ` +
    `Keep the wording exactly as given, in order, and never add, remove, or rewrite words. ` +
    `Start a new turn every time the person speaking changes, including short back and forth exchanges.`;

  async function splitOne(text: string): Promise<{ speaker?: string; text?: string }[]> {
    if (!apiKey) return [];
    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3.6-flash",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: text },
          ],
          response_format: { type: "json_object" },
        }),
      });
      if (!res.ok) return [];
      const parsed = JSON.parse((await res.json())?.choices?.[0]?.message?.content ?? "{}");
      const list = Array.isArray(parsed?.turns)
        ? parsed.turns
        : Array.isArray(parsed?.segments)
        ? parsed.segments
        : [];
      return list.filter((t: RawChunk) => (t.text ?? "").trim().length);
    } catch {
      return [];
    }
  }

  // Diarize windows concurrently: one sequential AI call per window blows past
  // the 150 second edge-function idle timeout on a long episode.
  const CONCURRENCY = 6;
  const results: { speaker?: string; text?: string }[][] = new Array(usable.length).fill(null).map(
    () => [],
  );
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, usable.length) }, async () => {
      for (;;) {
        const i = next++;
        if (i >= usable.length) return;
        results[i] = await splitOne((usable[i].text ?? "").trim());
      }
    }),
  );

  const out: PosSegment[] = [];
  usable.forEach((chunk, index) => {
    const text = (chunk.text ?? "").trim();
    const start = Number(chunk.start_time ?? 0);
    const end = Number(chunk.end_time ?? start);
    let turns = results[index];
    if (!turns.length) turns = [{ speaker: "host", text }];

    const totalChars = turns.reduce((n, t) => n + (t.text ?? "").length, 0) || 1;
    const span = Math.max(0, end - start);
    let cursor = start;
    turns.forEach((t, i) => {
      const body = (t.text ?? "").trim();
      if (!body) return;
      const width = (body.length / totalChars) * span;
      const segStart = cursor;
      cursor = i === turns.length - 1 ? end : cursor + width;
      const isGuest = /guest|speaker\s*2|2/i.test(String(t.speaker ?? "")) &&
        !/host|speaker\s*1/i.test(String(t.speaker ?? ""));
      out.push({
        speaker_label: isGuest ? "Speaker 2" : "Speaker 1",
        start_time: Number(segStart.toFixed(2)),
        end_time: Number(cursor.toFixed(2)),
        text: body,
        confidence: null,
        estimated: true,
      });
    });
  });

  return out;
}

