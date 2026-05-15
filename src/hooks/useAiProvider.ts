import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type AiProviderName =
  | "openai"
  | "anthropic"
  | "elevenlabs"
  | "perplexity"
  | "fal"
  | "heygen"
  | "replicate"
  | "hedra";

export interface AiProviderState {
  loading: boolean;
  enabled: boolean;
  status: "ok" | "fail" | "untested";
  lastTestedAt: string | null;
  lastError: string | null;
  available: boolean; // enabled && status === 'ok'
}

export function useAiProvider(name: AiProviderName): AiProviderState {
  const [state, setState] = useState<AiProviderState>({
    loading: true,
    enabled: false,
    status: "untested",
    lastTestedAt: null,
    lastError: null,
    available: false,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("ai_provider_settings")
        .select("enabled,last_status,last_tested_at,last_error")
        .eq("provider", name)
        .maybeSingle();
      if (cancelled) return;
      const enabled = !!data?.enabled;
      const status = (data?.last_status ?? "untested") as AiProviderState["status"];
      setState({
        loading: false,
        enabled,
        status,
        lastTestedAt: data?.last_tested_at ?? null,
        lastError: data?.last_error ?? null,
        available: enabled && status === "ok",
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [name]);

  return state;
}
