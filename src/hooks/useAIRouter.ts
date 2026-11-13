import { supabase } from "@/integrations/supabase/client";
import { useCallback, useState } from "react";

const URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-router`;

export type AIProvider = "lovable" | "openai" | "perplexity" | "manus";

export interface AIProviderOption {
  id: AIProvider;
  label: string;
  description: string;
  defaultModel: string;
  models: { id: string; label: string }[];
}

export const AI_PROVIDERS: AIProviderOption[] = [
  {
    id: "lovable",
    label: "Lovable AI (Gemini)",
    description: "Fast, included credits",
    defaultModel: "google/gemini-3-flash-preview",
    models: [
      { id: "google/gemini-3-flash-preview", label: "Gemini 3 Flash" },
      { id: "google/gemini-2.5-pro", label: "Gemini 2.5 Pro" },
      { id: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash" },
    ],
  },
  {
    id: "openai",
    label: "ChatGPT (OpenAI)",
    description: "Billed to your OpenAI account",
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o-mini", label: "GPT-4o mini (cheap)" },
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4.1", label: "GPT-4.1" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 mini" },
    ],
  },
  {
    id: "perplexity",
    label: "Perplexity (live web)",
    description: "Real-time web search w/ citations",
    defaultModel: "sonar",
    models: [
      { id: "sonar", label: "Sonar (fast)" },
      { id: "sonar-pro", label: "Sonar Pro" },
      { id: "sonar-reasoning", label: "Sonar Reasoning" },
    ],
  },
  {
    id: "manus",
    label: "Manus (AI Agent)",
    description: "Autonomous task agent — manus.im",
    defaultModel: "manus-1",
    models: [
      { id: "manus-1", label: "Manus 1 (default)" },
      { id: "manus-pro", label: "Manus Pro" },
    ],
  },
];

export interface CallOptions {
  provider: AIProvider;
  model?: string;
  system?: string;
  messages: { role: "user" | "assistant" | "system"; content: string }[];
  search_recency_filter?: "day" | "week" | "month" | "year";
  search_domain_filter?: string[];
}

export function useAIRouter() {
  const [response, setResponse] = useState("");
  const [citations, setCitations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (opts: CallOptions) => {
    setResponse("");
    setCitations([]);
    setError(null);
    setLoading(true);

    try {
      const resp = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ ...opts, stream: true }),
      });

      if (!resp.ok || !resp.body) {
        const errText = await resp.text();
        let msg = errText;
        try { msg = JSON.parse(errText).error || msg; } catch {}
        throw new Error(msg || "Request failed");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let acc = "";
      let cites: string[] = [];
      let done = false;

      while (!done) {
        const { done: rd, value } = await reader.read();
        if (rd) break;
        buf += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") { done = true; break; }
          try {
            const p = JSON.parse(json);
            const c = p.choices?.[0]?.delta?.content;
            if (c) { acc += c; setResponse(acc); }
            if (p.citations && Array.isArray(p.citations)) {
              cites = p.citations;
              setCitations(cites);
            }
          } catch {
            buf = line + "\n" + buf;
            break;
          }
        }
      }
      setLoading(false);
      return { content: acc, citations: cites };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI request failed";
      setError(msg);
      setLoading(false);
      throw e;
    }
  }, []);

  const reset = useCallback(() => {
    setResponse("");
    setCitations([]);
    setError(null);
    setLoading(false);
  }, []);

  return { response, citations, loading, error, generate, reset };
}
