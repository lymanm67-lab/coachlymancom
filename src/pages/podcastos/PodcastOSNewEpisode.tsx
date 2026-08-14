import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { UploadCloud, Loader2 } from "lucide-react";
import StudioShell from "@/components/podcastos/StudioShell";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { usePosBrands, usePosUser } from "@/hooks/usePodcastOS";
import { formatBytes } from "@/lib/podcastos";

const ACCEPT = "audio/*,video/*";

/** Reads a media file's duration in the browser so timing stays accurate. */
function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const el = document.createElement(file.type.startsWith("video") ? "video" : "audio");
    const url = URL.createObjectURL(file);
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      const d = Number.isFinite(el.duration) ? el.duration : null;
      URL.revokeObjectURL(url);
      resolve(d);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    el.src = url;
  });
}

export default function PodcastOSNewEpisode() {
  const navigate = useNavigate();
  const userId = usePosUser();
  const { data: brands } = usePosBrands();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [brandId, setBrandId] = useState<string>("");
  const [guestName, setGuestName] = useState("");
  const [guestTitle, setGuestTitle] = useState("");
  const [guestOrg, setGuestOrg] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [autopilot, setAutopilot] = useState(true);

  const pick = (f: File | null) => {
    if (!f) return;
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  };

  const submit = async () => {
    if (!file || !userId) return;
    setBusy(true);
    setProgress(10);
    try {
      const duration = await readDuration(file);
      const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
      const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
      setProgress(25);

      const { error: upErr } = await supabase.storage
        .from("podcastos-media")
        .upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
      if (upErr) throw new Error(upErr.message);
      setProgress(75);

      const { data: project, error } = await supabase
        .from("pos_projects")
        .insert({
          user_id: userId,
          brand_id: brandId || null,
          title: title.trim() || safeName,
          status: "ready",
          transcript_status: "pending",
          duration,
          media_path: path,
          media_name: file.name,
          media_size: file.size,
          media_type: file.type,
          guest_name: guestName.trim() || null,
          guest_title: guestTitle.trim() || null,
          guest_org: guestOrg.trim() || null,
          notes: notes.trim() || null,
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);

      setProgress(100);
      toast({ title: "Episode uploaded" });
      navigate(`/podcastos/project/${project.id}${autopilot ? "?autopilot=1" : ""}`);
    } catch (e) {
      toast({ title: "Upload failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <PodcastOSGate>
      <Helmet>
        <title>New episode | PodcastOS Studio</title>
        <meta name="description" content="Upload a podcast recording and start transcript-based editing." />
      </Helmet>
      <StudioShell>
        <h1 className="mb-6 font-heading text-heading-lg">New episode</h1>
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recording</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  pick(e.dataTransfer.files?.[0] ?? null);
                }}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-10 text-center hover:border-primary"
              >
                <UploadCloud className="h-8 w-8 text-primary" />
                {file ? (
                  <>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                  </>
                ) : (
                  <>
                    <p className="font-medium">Drop an audio or video file here</p>
                    <p className="text-xs text-muted-foreground">MP3, M4A, WAV, MP4, or MOV</p>
                  </>
                )}
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPT}
                  className="hidden"
                  onChange={(e) => pick(e.target.files?.[0] ?? null)}
                />
              </div>
              <div className="mt-4 flex items-start justify-between gap-4 rounded-lg border p-3">
                <div>
                  <Label htmlFor="autopilot" className="text-sm font-medium">
                    Run autopilot after upload
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Transcribes the recording, then writes titles, show notes, chapters, clips, and social posts.
                  </p>
                </div>
                <Switch id="autopilot" checked={autopilot} onCheckedChange={setAutopilot} />
              </div>
              {busy && <Progress value={progress} className="mt-4" />}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Episode details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <Label>Brand profile</Label>
                <Select value={brandId} onValueChange={setBrandId}>
                  <SelectTrigger>
                    <SelectValue placeholder={brands?.length ? "Choose a brand" : "No brands yet"} />
                  </SelectTrigger>
                  <SelectContent>
                    {(brands ?? []).map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.brand_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="guest">Guest name</Label>
                  <Input id="guest" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="guest-title">Guest title</Label>
                  <Input id="guest-title" value={guestTitle} onChange={(e) => setGuestTitle(e.target.value)} />
                </div>
              </div>
              <div>
                <Label htmlFor="org">Guest company</Label>
                <Input id="org" value={guestOrg} onChange={(e) => setGuestOrg(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="notes">Production notes</Label>
                <Textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <Button className="w-full" disabled={!file || busy} onClick={submit}>
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Upload episode
              </Button>
            </CardContent>
          </Card>
        </div>
      </StudioShell>
    </PodcastOSGate>
  );
}
