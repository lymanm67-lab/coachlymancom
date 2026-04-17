import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ScriptFolder {
  id: string;
  name: string;
  color: string | null;
}

export interface ScriptItem {
  id: string;
  folder_id: string | null;
  title: string;
  content: string;
  word_count: number | null;
  last_used_at: string | null;
  updated_at: string;
}

export function useTeleprompterLibrary() {
  const [folders, setFolders] = useState<ScriptFolder[]>([]);
  const [scripts, setScripts] = useState<ScriptItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      const userId = u.user?.id;
      setAuthed(!!userId);
      if (!userId) { setFolders([]); setScripts([]); return; }

      const [{ data: f }, { data: s }] = await Promise.all([
        supabase.from("teleprompter_folders").select("id,name,color").order("name"),
        supabase.from("teleprompter_scripts").select("id,folder_id,title,content,word_count,last_used_at,updated_at").order("updated_at", { ascending: false }),
      ]);
      setFolders((f || []) as ScriptFolder[]);
      setScripts((s || []) as ScriptItem[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const createFolder = useCallback(async (name: string, color = "#6366f1") => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Sign in to use folders");
    const { error } = await supabase.from("teleprompter_folders").insert({ name, color, user_id: u.user.id });
    if (error) throw error;
    await refresh();
  }, [refresh]);

  const renameFolder = useCallback(async (id: string, name: string) => {
    const { error } = await supabase.from("teleprompter_folders").update({ name }).eq("id", id);
    if (error) throw error;
    await refresh();
  }, [refresh]);

  const deleteFolder = useCallback(async (id: string) => {
    const { error } = await supabase.from("teleprompter_folders").delete().eq("id", id);
    if (error) throw error;
    await refresh();
  }, [refresh]);

  const saveScript = useCallback(async (input: { id?: string; title: string; content: string; folder_id?: string | null }) => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Sign in to save scripts");
    const word_count = input.content.trim().split(/\s+/).filter(Boolean).length;
    if (input.id) {
      const { error } = await supabase.from("teleprompter_scripts").update({
        title: input.title, content: input.content, folder_id: input.folder_id ?? null, word_count,
      }).eq("id", input.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("teleprompter_scripts").insert({
        user_id: u.user.id, title: input.title, content: input.content, folder_id: input.folder_id ?? null, word_count,
      });
      if (error) throw error;
    }
    await refresh();
  }, [refresh]);

  const deleteScript = useCallback(async (id: string) => {
    const { error } = await supabase.from("teleprompter_scripts").delete().eq("id", id);
    if (error) throw error;
    await refresh();
  }, [refresh]);

  const moveScript = useCallback(async (id: string, folder_id: string | null) => {
    const { error } = await supabase.from("teleprompter_scripts").update({ folder_id }).eq("id", id);
    if (error) throw error;
    await refresh();
  }, [refresh]);

  const touchUsed = useCallback(async (id: string) => {
    await supabase.from("teleprompter_scripts").update({ last_used_at: new Date().toISOString() }).eq("id", id);
  }, []);

  return {
    folders, scripts, loading, authed,
    refresh, createFolder, renameFolder, deleteFolder,
    saveScript, deleteScript, moveScript, touchUsed,
  };
}
