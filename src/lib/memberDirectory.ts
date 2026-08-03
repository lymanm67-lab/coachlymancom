import { supabase } from "@/integrations/supabase/client";

export interface DirectoryProfile {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  primary_pathway?: string | null;
}

/** Fetches limited, co-community-visible profile info for the given user ids. */
export async function fetchMemberDirectory(userIds: string[]): Promise<Map<string, DirectoryProfile>> {
  const ids = Array.from(new Set(userIds.filter(Boolean)));
  if (!ids.length) return new Map();
  const { data } = await (supabase as any)
    .from("member_directory")
    .select("user_id, display_name, avatar_url, primary_pathway")
    .in("user_id", ids);
  return new Map<string, DirectoryProfile>((data || []).map((p: DirectoryProfile) => [p.user_id, p]));
}

/** Attaches a `profiles` field to each row using the limited member directory. */
export async function attachAuthorProfiles<T extends Record<string, any>>(
  rows: T[] | null | undefined,
  authorKey = "author_id",
): Promise<(T & { profiles: DirectoryProfile | null })[]> {
  const list = rows || [];
  if (!list.length) return [];
  const map = await fetchMemberDirectory(list.map((r) => r[authorKey]));
  return list.map((r) => ({ ...r, profiles: map.get(r[authorKey]) ?? null }));
}
