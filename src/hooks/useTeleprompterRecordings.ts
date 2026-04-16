import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CloudRecording {
  name: string;
  signedUrl: string;
  created: string;
}

export function useTeleprompterRecordings() {
  const { toast } = useToast();
  const [showRecordings, setShowRecordings] = useState(false);
  const [cloudRecordings, setCloudRecordings] = useState<CloudRecording[]>([]);
  const [loadingRecordings, setLoadingRecordings] = useState(false);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [playingRecording, setPlayingRecording] = useState<string | null>(null);

  const loadCloudRecordings = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast({ title: "Sign in required", variant: "destructive" }); return; }
    setLoadingRecordings(true);
    try {
      const { data: files, error } = await supabase.storage.from("teleprompter-recordings").list(user.id, { sortBy: { column: "created_at", order: "desc" } });
      if (error) throw error;
      if (!files || files.length === 0) { setCloudRecordings([]); setShowRecordings(true); return; }
      const recordings = await Promise.all(
        files.filter((f) => f.name.endsWith(".webm") || f.name.endsWith(".mp4")).map(async (f) => {
          const { data } = await supabase.storage.from("teleprompter-recordings").createSignedUrl(`${user.id}/${f.name}`, 60 * 60);
          return { name: f.name, signedUrl: data?.signedUrl || "", created: f.created_at || "" };
        })
      );
      setCloudRecordings(recordings.filter((r) => r.signedUrl));
      setShowRecordings(true);
    } catch (err) { toast({ title: "Failed to load recordings", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" }); }
    finally { setLoadingRecordings(false); }
  }, [toast]);

  const deleteCloudRecording = useCallback(async (fileName: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    try {
      const { error } = await supabase.storage.from("teleprompter-recordings").remove([`${user.id}/${fileName}`]);
      if (error) throw error;
      setCloudRecordings((prev) => prev.filter((r) => r.name !== fileName));
      toast({ title: "Recording deleted" });
    } catch (err) { toast({ title: "Delete failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" }); }
  }, [toast]);

  const renameCloudRecording = useCallback(async (oldName: string, displayName: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const ext = oldName.substring(oldName.lastIndexOf("."));
    const safeName = displayName.replace(/[^a-zA-Z0-9_\- ]/g, "").trim();
    if (!safeName) { toast({ title: "Invalid name", variant: "destructive" }); return; }
    const newFileName = safeName + ext;
    if (newFileName === oldName) { setEditingName(null); return; }
    try {
      const { error: moveErr } = await supabase.storage.from("teleprompter-recordings").move(`${user.id}/${oldName}`, `${user.id}/${newFileName}`);
      if (moveErr) throw moveErr;
      setCloudRecordings((prev) => prev.map((r) => r.name === oldName ? { ...r, name: newFileName } : r));
      setEditingName(null);
      toast({ title: "Renamed", description: `"${newFileName}"` });
    } catch (err) { toast({ title: "Rename failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" }); }
  }, [toast]);

  return {
    showRecordings, setShowRecordings, cloudRecordings, loadingRecordings,
    editingName, setEditingName, newName, setNewName, playingRecording, setPlayingRecording,
    loadCloudRecordings, deleteCloudRecording, renameCloudRecording,
  };
}
