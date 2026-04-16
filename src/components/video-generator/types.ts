export type Engine = "replicate" | "shotstack" | "puter";
export type Step = "prompt" | "source" | "settings" | "generating" | "result";
export type ReplicateModel = "luma/ray-2-720p" | "minimax/video-01";
export type AspectRatio = "16:9" | "9:16" | "1:1" | "4:3" | "3:4";
export type Duration = "5" | "6";

export interface VideoFile {
  name: string;
  url: string;
  created_at: string;
  size: number;
}

export interface ComposeProgress {
  clipsGenerated: number;
  totalClips: number;
  audioUrl: string;
  clipUrls: string[];
  finalUrl: string;
  error: string;
}

export type ComposeStep = "idle" | "narration" | "clips" | "faceswap" | "composing" | "done" | "error";
