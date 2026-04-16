import { RectangleHorizontal, RectangleVertical, Square } from "lucide-react";
import type { ReplicateModel, AspectRatio, Duration, Step } from "./types";

export const DEFAULT_VIDEO_PROMPT = "Professional middle-aged bald African American male with glasses, business consultant, presenting in a modern corporate office, warm golden lighting, cinematic 4K, photorealistic";

export const REPLICATE_MODELS: { value: ReplicateModel; label: string; desc: string }[] = [
  { value: "luma/ray-2-720p", label: "Luma Dream Machine", desc: "Reliable, fast, cheap" },
  { value: "minimax/video-01", label: "Minimax Video-01", desc: "Alternative engine" },
];

export const PUTER_MODELS: { value: string; label: string; desc: string }[] = [
  { value: "openai/sora-2", label: "Sora 2", desc: "OpenAI video gen" },
  { value: "google/veo-3.0-generate", label: "Veo 3", desc: "Google video gen" },
  { value: "Wan-AI/Wan2.2-T2V-A14B", label: "Wan 2.2", desc: "Open-source T2V" },
  { value: "ByteDance/Seedance-1.0-Lite", label: "Seedance Lite", desc: "ByteDance fast" },
];

export const STEP_LABELS: Record<Step, string> = {
  prompt: "Describe",
  source: "Source Image",
  settings: "Settings",
  generating: "Creating",
  result: "Your Video",
};

export const STEPS: Step[] = ["prompt", "source", "settings", "generating", "result"];

export const ASPECT_RATIOS: { value: AspectRatio; label: string; icon: typeof Square; desc: string }[] = [
  { value: "16:9", label: "16:9", icon: RectangleHorizontal, desc: "Landscape" },
  { value: "9:16", label: "9:16", icon: RectangleVertical, desc: "Portrait" },
  { value: "1:1", label: "1:1", icon: Square, desc: "Square" },
  { value: "4:3", label: "4:3", icon: RectangleHorizontal, desc: "Standard" },
  { value: "3:4", label: "3:4", icon: RectangleVertical, desc: "Tall" },
];

export const DURATIONS: { value: Duration; label: string; desc: string }[] = [
  { value: "5", label: "5 sec", desc: "Quick clip" },
  { value: "6", label: "6 sec", desc: "Standard" },
];
