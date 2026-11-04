import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { Scissors, UploadCloud, Loader2, Film, Youtube } from "lucide-react";
import StudioShell from "@/components/podcastos/StudioShell";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { uploadPodcastFile } from "@/lib/posUpload";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { usePosUser } from "@/hooks/usePodcastOS";

function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const el = document.createElement("video");
    const url = URL.createObjectURL(file);
    el.preload = "metadata";
    el.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(Number.isFinite(el.duration) ? el.duration : null); };
    el.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    el.src = url;
  });
}

/** Dedicated clip maker for any video: keynotes, sermons, trainings, webinars. */
export default function ClipStudio() {
  const navigate = useNavigate();
  const userId = usePosUser();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  const selectFile = (selected: File | null) => {
    if (!selected || busy) return;
    if (!selected.type.startsWith("video/") && !/\.(mp4|mov|m4v|webm|mkv|avi|mpeg|mpg)$/i.test(selected.name)) {
      toast({ title: "Choose a video file", description: "This file is not a video. Select an MP4, MOV or another video file.", variant: "destructive" });
      return;
    }
    setFile(selected);
    if (!title) setTitle(selected.name.replace(/\.[^.]+$/, ""));
  };

  const [link, setLink] = useState("");
  const [importId, setImportId] = useState<string | null>(null);
  const [importMsg, setImportMsg] = useState("");

  useEffect(() => {
    if (!importId) return;
    const t = setInterval(async () => {
      const { data } = await supabase.from("pos_link_imports").select("status,project_id,error").eq("id", importId).maybeSingle();
      if (!data) return;
      if (data.status === "downloading") setImportMsg("Your export server is downloading the video...");
      if (data.status === "complete" && data.project_id) {
        clearInterval(t);
        toast({ title: "Video imported", description: "Finding your best clips now." });
        navigate(`/podcastos/project/${data.project_id}?autopilot=1&tab=clips`);
      }
      if (data.status === "failed") {
        clearInterval(t);
        setImportId(null);
        setImportMsg("");
        toast({ title: "Import failed", description: data.error || "YouTube blocked the download.", variant: "destructive" });
      }
    }, 5000);
    return () => clearInterval(t);
  }, [importId, navigate, toast]);

  const submitLink = async () => {
    const url = link.trim();
    if (!userId || !/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(url)) {
      toast({ title: "Paste a YouTube link", description: "It should start with https://www.youtube.com or https://youtu.be", variant: "destructive" });
      return;
    }
    const { data, error } = await supabase.from("pos_link_imports")
      .insert({ user_id: userId, url, title: title.trim() || null }).select("id").single();
    if (error) { toast({ title: "Could not start import", description: error.message, variant: "destructive" }); return; }
    setImportId(data.id);
    setImportMsg("Waiting for your export server to pick it up...");
  };

  const { data: recent } = useQuery({
    queryKey: ["clip-studio-recent", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data } = await supabase
        .from("pos_projects")
        .select("id,title,created_at,media_type")
        .order("created_at", { ascending: false })
        .limit(12);
      return (data ?? []).filter((p) => !p.media_type || p.media_type.startsWith("video"));
    },
  });

  const submit = async () => {
    if (!file || !userId) return;
    setBusy(true);
    setProgress(5);
    try {
      const duration = await readDuration(file);
      const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
      const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
      await uploadPodcastFile(file, path, (f) => setProgress(Math.round(5 + 85 * f)));
      const { data: project, error } = await supabase
        .from("pos_projects")
        .insert({
          user_id: userId,
          title: title.trim() || file.name.replace(/\.[^.]+$/, ""),
          status: "ready",
          transcript_status: "pending",
          duration,
          media_path: path,
          media_name: file.name,
          media_size: file.size,
          media_type: file.type,
          notes: "Made in Clip Studio",
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      setProgress(100);
      toast({ title: "Video uploaded", description: "Finding your best clips now." });
      navigate(`/podcastos/project/${project.id}?autopilot=1&tab=clips`);
    } catch (e) {
      toast({ title: "Upload failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <PodcastOSGate>
      <StudioShell>
        <Helmet><title>Clip Studio | Turn any video into social clips</title></Helmet>
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2"><Scissors className="w-7 h-7 text-primary" /> Clip Studio</h1>
            <p className="text-muted-foreground mt-1">
              Upload any video (keynote, sermon, training, webinar, Zoom call) and get scored vertical clips with captions and hook banners.
            </p>
          </div>
          <Card>
            <CardHeader><CardTitle>New video</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <input ref={inputRef} type="file" accept="video/*" className="hidden"
                onChange={(e) => selectFile(e.target.files?.[0] ?? null)} />
              <Button variant="outline" className={`w-full h-24 border-dashed ${dragging ? "border-primary bg-primary/10" : ""}`} onClick={() => inputRef.current?.click()} disabled={busy}
                onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = busy ? "none" : "copy"; if (!busy) setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); selectFile(e.dataTransfer.files[0] ?? null); }}>
                <UploadCloud className="w-5 h-5 mr-2 shrink-0" /> <span className="min-w-0 truncate">{file ? file.name : "Choose or drop a video"}</span>
              </Button>
              <div className="space-y-1">
                <Label htmlFor="clip-title">Title</Label>
                <Input id="clip-title" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              {busy && <Progress value={progress} />}
              <Button className="w-full" onClick={submit} disabled={!file || busy}>
                {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Scissors className="w-4 h-4 mr-2" />}
                Upload and find clips
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Youtube className="w-5 h-5 text-primary" /> Or paste a YouTube link</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="https://www.youtube.com/watch?v=..." value={link} onChange={(e) => setLink(e.target.value)} disabled={Boolean(importId)} />
              <Button className="w-full" onClick={submitLink} disabled={!link.trim() || Boolean(importId)}>
                {importId ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Youtube className="w-4 h-4 mr-2" />}
                Import and find clips
              </Button>
              {importMsg && <p className="text-sm text-muted-foreground">{importMsg}</p>}
              <div className="rounded-lg border p-3 space-y-2">
                <p className="text-sm font-medium">Link blocked? Download the video first, then upload it above.</p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <a href="https://en.loader.to" target="_blank" rel="noopener noreferrer">Open loader.to</a>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <a href="https://y2mate.is" target="_blank" rel="noopener noreferrer">Open y2mate</a>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Paste the YouTube link there, pick MP4 (720p or 1080p), download, then choose that file in the upload box.</p>
              </div>
              <p className="text-xs text-muted-foreground">Only use videos you own or have permission to reuse.</p>
            </CardContent>
          </Card>
          {recent && recent.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Recent videos</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {recent.map((p) => (
                  <Link key={p.id} to={`/podcastos/project/${p.id}?tab=clips`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50">
                    <Film className="w-4 h-4 text-muted-foreground" />
                    <span className="flex-1 truncate">{p.title}</span>
                    <span className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</span>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </StudioShell>
    </PodcastOSGate>
  );
}
