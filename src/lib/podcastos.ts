export interface PosBrand {
  id: string;
  brand_name: string;
  show_name: string | null;
  description: string | null;
  audience: string | null;
  voice: string | null;
  topics: string | null;
  avoid: string | null;
  website: string | null;
  default_cta: string | null;
  logo_url: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  created_at: string;
}

export interface PosProject {
  id: string;
  brand_id: string | null;
  title: string;
  description: string | null;
  status: string;
  transcript_status: string;
  duration: number | null;
  media_path: string | null;
  media_name: string | null;
  media_size: number | null;
  media_type: string | null;
  audio_path: string | null;
  audio_name: string | null;
  audio_size: number | null;
  audio_type: string | null;
  guest_name: string | null;
  guest_title: string | null;
  guest_org: string | null;
  guest_email: string | null;
  guest_website: string | null;
  guest_bio: string | null;
  notes: string | null;
  error_message: string | null;
  created_at: string;
}

export interface PosSegment {
  id: string;
  speaker_id: string | null;
  seq: number;
  start_time: number;
  end_time: number;
  text: string;
  edited_text: string | null;
  removed: boolean;
  highlighted: boolean;
}

export interface PosSpeaker {
  id: string;
  label: string;
  name: string;
}

export interface PosExport {
  id: string;
  export_type: string;
  format: string;
  status: string;
  progress: number;
  output_url: string | null;
  error_message: string | null;
  edl: { start: number; end: number }[];
  options?: Record<string, unknown> | null;
  created_at: string;
  updated_at?: string | null;
  claimed_at?: string | null;
  worker_id?: string | null;
}


export const CONTENT_KINDS = [
  { kind: "titles", label: "Title options" },
  { kind: "description", label: "Descriptions" },
  { kind: "show_notes", label: "Show notes" },
  { kind: "chapters", label: "Chapters" },
  { kind: "keywords", label: "Keywords and hashtags" },
  { kind: "quotes", label: "Pull quotes" },
  { kind: "clips", label: "Clip suggestions" },
  { kind: "social", label: "Social posts" },
  { kind: "review", label: "Episode review and scores" },
  { kind: "newsletter", label: "Newsletter issue" },
  { kind: "blog", label: "Blog article" },
  { kind: "youtube", label: "YouTube package" },
] as const;

export type PosContentKind = (typeof CONTENT_KINDS)[number]["kind"];

export function formatTime(seconds: number | null | undefined) {
  const s = Math.max(0, Math.round(Number(seconds ?? 0)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatBytes(bytes: number | null | undefined) {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(1)} MB`;
}

export const STATUS_COPY: Record<string, string> = {
  uploading: "Uploading",
  transcribing: "Transcribing",
  ready: "Ready",
  failed: "Needs attention",
  pending: "Not transcribed",
  processing: "Transcribing",
  ready_estimated: "Ready, estimated times",
};
