import { useCallback, useMemo } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { mergeNamespace } from "@/lib/siteContent";

const QUERY_KEY = ["site-content"] as const;

export interface SiteContentRow {
  key: string;
  value: string | null;
  kind: string;
  updated_at: string;
}

async function fetchSiteContent(): Promise<Record<string, string>> {
  const { data, error } = await supabase.from("site_content").select("key, value");
  if (error) throw error;
  const map: Record<string, string> = {};
  for (const row of data ?? []) {
    if (typeof row.value === "string") map[row.key] = row.value;
  }
  return map;
}

/**
 * Reads every content override once and caches it for the session.
 * Falls back to an empty map on failure so the site always renders defaults.
 */
export function useSiteContent() {
  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: fetchSiteContent,
    staleTime: 60_000,
    retry: 1,
  });

  const overrides = data ?? {};

  const get = useCallback(
    (key: string, fallback = "") => {
      const v = overrides[key];
      return typeof v === "string" && v.trim() !== "" ? v : fallback;
    },
    [overrides],
  );

  return { overrides, get, loading: isLoading };
}

/** Convenience: merge overrides over a defaults object for a namespace. */
export function useContentNamespace<T extends Record<string, string>>(
  namespace: string,
  defaults: T,
) {
  const { overrides, loading } = useSiteContent();
  const fields = useMemo(
    () => mergeNamespace(namespace, defaults, overrides),
    [namespace, defaults, overrides],
  );
  return { fields, loading };
}

/** Admin-only writer. Saving refreshes the shared cache so the UI updates live. */
export function useSaveContent() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ key, value, kind = "text" }: { key: string; value: string; kind?: string }) => {
      const { data: session } = await supabase.auth.getSession();
      const { error } = await supabase
        .from("site_content")
        .upsert(
          { key, value, kind, updated_by: session.session?.user?.id ?? null, updated_at: new Date().toISOString() },
          { onConflict: "key" },
        );
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

/** Removes an override so the hardcoded default takes over again. */
export function useResetContent() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (key: string) => {
      const { error } = await supabase.from("site_content").delete().eq("key", key);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
