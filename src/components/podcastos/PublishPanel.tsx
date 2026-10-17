import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, ExternalLink, Loader2, Radio, Rss, Youtube } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { usePosContent, usePosExports } from "@/hooks/usePodcastOS";
import PrePublishCheck from "@/components/podcastos/PrePublishCheck";
import ThumbnailStudioPanel from "@/components/podcastos/ThumbnailStudioPanel";
import MasterRenderStatus from "@/components/podcastos/MasterRenderStatus";
import ShowFlowPreview from "@/components/podcastos/ShowFlowPreview";
import type { PosShowFlow } from "@/hooks/usePosShowFlow";



const RSS_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/podcast-rss`;

const DIRECTORIES = [
  {
    name: "Apple Podcasts",
    url: "https://podcastsconnect.apple.com/my-podcasts/new-show?submitfeed=",
    note: "Paste the RSS feed under Add Show, then Add a show with an RSS feed.",
  },
  {
    name: "Spotify for Creators",
    url: "https://creators.spotify.com/",
    note: "Choose Add your podcast, then paste the same RSS feed.",
  },
  {
    name: "YouTube Music",
    url: "https://podcasters.youtube.com/",
    note: "Deliver by RSS so new episodes appear automatically.",
  },
];

interface Props {
  projectId: string;
  title: string;
  mediaPath?: string | null;
  showFlow?: PosShowFlow;
}

export default function PublishPanel({ projectId, title, mediaPath, showFlow }: Props) {
  const { toast } = useToast();
  const { data: exportJobs } = usePosExports(projectId);
  const { data: generated } = usePosContent(projectId);

  const { data: shows } = useQuery({
    queryKey: ["podcast-shows-publish"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("podcast_shows")
        .select("id, slug, title")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: episodeCount } = useQuery({
    queryKey: ["podcast-episode-count"],
    queryFn: async () => {
      const { count } = await supabase
        .from("podcast_episodes")
        .select("id", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  // Builds a plainly labeled list of publishable audio files, newest first.
  const audioOptions = useMemo(() => {
    const rows = (exportJobs ?? [])
      .filter((job) => {
        if (!job.output_url || job.format === "json") return false;
        if (job.export_type === "social_clip" || job.export_type === "clip") return false;
        const done = job.status === "completed" || job.status === "complete";
        return done && /\.(mp3|m4a|wav|aac|mp4)$/i.test(job.output_url as string);
      })
      .map((job) => {
        const opts = (job.options as Record<string, unknown> | null) ?? {};
        const flow = (opts.show_flow as Record<string, unknown> | null) ?? null;
        const applied = (opts.show_flow_applied as Record<string, unknown> | null) ?? null;
        const coldOpen = Boolean(flow?.cold_open_enabled) ||
          (Array.isArray(flow?.cold_open_clips) && (flow?.cold_open_clips as unknown[]).length > 0) ||
          Boolean(applied?.cold_open);
        const music = Boolean(flow?.intro_path || flow?.outro_path || applied?.intro || applied?.outro);
        const ads =
          (Array.isArray(flow?.ad_breaks) && (flow?.ad_breaks as unknown[]).length > 0) ||
          Number(applied?.ads ?? 0) > 0;
        const full = music || ads || coldOpen;
        const rawLabel = opts.label?.toString() ?? "";
        const highlights = /highlight/i.test(rawLabel);
        // Older render worker builds ignore cold open and intro trimming, so a job can
        // finish while still starting with the full length intro music.
        const features = Array.isArray(opts.worker_features) ? (opts.worker_features as string[]) : null;
        const wantedTrim = Number(flow?.intro_trim_seconds ?? 0) > 0.2;
        const staleWorker =
          (coldOpen || wantedTrim) && (features === null || !features.includes("cold_open"));
        const parts: string[] = [];
        if (coldOpen) parts.push("cold open");
        if (music) parts.push("intro and outro music");
        if (ads) parts.push("commercials");
        const when = new Date(job.created_at).toLocaleString(undefined, {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        });
        const kind = highlights
          ? "Highlight reel"
          : full
            ? "Full episode master"
            : "Episode audio (no music or ads)";
        const detail = parts.length ? ` with ${parts.join(", ")}` : "";
        const ext = (job.format ?? "mp3").toString().toUpperCase();
        return {
          path: job.output_url as string,
          label: `${kind}${detail} · ${ext} · ${when}${staleWorker ? " · worker build unverified" : ""}`,
          ready: full && !highlights,
          highlights,
          staleWorker,
          created: job.created_at,
        };
      })
      .sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());

    return rows;
  }, [exportJobs]);

  const readyMaster = useMemo(() => audioOptions.find((o) => o.ready) ?? null, [audioOptions]);
  const [showAllAudio, setShowAllAudio] = useState(false);
  const visibleAudioOptions = useMemo(
    () => (showAllAudio ? audioOptions : audioOptions.filter((o) => o.ready).slice(0, 5)),
    [audioOptions, showAllAudio],
  );


  // Warns before publishing a file that skips the show flow music and commercials.
  const { data: flowInfo } = useQuery({
    queryKey: ["pos-project-showflow", projectId],
    queryFn: async () => {
      const { data } = await supabase
        .from("pos_projects")
        .select("intro_asset_id, outro_asset_id, ad_breaks")
        .eq("id", projectId)
        .maybeSingle();
      return data;
    },
  });
  const hasFlow = Boolean(
    flowInfo?.intro_asset_id ||
      flowInfo?.outro_asset_id ||
      (Array.isArray(flowInfo?.ad_breaks) && flowInfo.ad_breaks.length),
  );


  const [showId, setShowId] = useState<string>("");
  const [sourcePath, setSourcePath] = useState<string>("");
  const [epTitle, setEpTitle] = useState(title);
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [episodeNumber, setEpisodeNumber] = useState<string>("");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ rss_url: string; status: string } | null>(null);
  const rawSelected = Boolean(mediaPath && sourcePath === mediaPath);


  const videoOptions = useMemo(() => {
    const rendered = (exportJobs ?? [])
      .filter(
        (job) =>
          job.output_url &&
          (job.status === "completed" || job.status === "complete") &&
          (job.export_type === "video" || job.export_type === "social_clip" || job.format === "mp4"),
      )
      .map((job) => ({
        path: job.output_url as string,
        label:
          (job.options as Record<string, unknown> | null)?.label?.toString() ||
          `${job.format?.toUpperCase() ?? "MP4"} render ${new Date(job.created_at).toLocaleDateString()}`,
      }));
    // Let the raw upload go straight to YouTube when no render exists yet.
    if (mediaPath && /\.(mp4|mov|webm|m4v)$/i.test(mediaPath)) {
      rendered.push({ path: mediaPath, label: "Original video recording (uncut)" });
    }
    return rendered;
  }, [exportJobs, mediaPath]);


  const [ytPath, setYtPath] = useState<string>("");
  const [ytPrivacy, setYtPrivacy] = useState<"public" | "unlisted" | "private">("unlisted");
  const [ytTags, setYtTags] = useState<string>("podcast, leadership, coachlyman");
  const [ytCategory, setYtCategory] = useState<string>("22");
  const [ytPlaylist, setYtPlaylist] = useState<string>("");
  const [ytThumbPath, setYtThumbPath] = useState<string>("");
  const queryClient = useQueryClient();
  // The chosen thumbnail also becomes the full screen title card during the intro of video exports.
  const saveTitleCard = async (path: string) => {
    await supabase.from("pos_projects").update({ thumbnail_url: path }).eq("id", projectId);
    void queryClient.invalidateQueries({ queryKey: ["pos-project", projectId] });
  };
  const [ytThumbPreview, setYtThumbPreview] = useState<string>("");
  const [thumbBusy, setThumbBusy] = useState(false);
  const [ytBusy, setYtBusy] = useState(false);
  const [ytVideoId, setYtVideoId] = useState<string | null>(null);

  useEffect(() => {
    if (!ytPath && videoOptions.length) setYtPath(videoOptions[0].path);
  }, [videoOptions, ytPath]);

  // Prefill keywords and hashtags from the AI producer drafts when they exist.
  useEffect(() => {
    const kw = generated?.keywords?.content as { keywords?: string[]; hashtags?: string[] } | string[] | undefined;
    const list = Array.isArray(kw) ? kw : [...(kw?.keywords ?? []), ...(kw?.hashtags ?? [])];
    const cleaned = list.map((k) => String(k).replace(/^#/, "").trim()).filter(Boolean);
    if (cleaned.length) setYtTags(Array.from(new Set(cleaned)).slice(0, 30).join(", "));
  }, [generated]);

  const uploadThumbnail = async (file: File) => {
    setThumbBusy(true);
    try {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) throw new Error("You must be signed in to upload a thumbnail.");
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/youtube/${projectId}-thumb-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("podcastos-media").upload(path, file, {
        contentType: file.type || "image/jpeg",
        upsert: true,
      });
      if (error) throw error;
      setYtThumbPath(path);
      void saveTitleCard(path);
      setYtThumbPreview(URL.createObjectURL(file));
      toast({ title: "Thumbnail ready", description: "It will be set on the video after upload." });
    } catch (e) {
      toast({
        title: "Thumbnail upload failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setThumbBusy(false);
    }
  };

  const uploadToYouTube = async () => {
    if (!videoOptions.length) {
      toast({
        title: "No video to upload yet",
        description:
          "This episode has audio only. Upload a video track in the Media tab or render an MP4 in the Export tab, then upload to YouTube.",
        variant: "destructive",
      });
      return;
    }
    if (!ytPath || !epTitle.trim()) {
      toast({
        title: "Missing details",
        description: "Choose a video file and an episode title.",
        variant: "destructive",
      });
      return;
    }

    setYtBusy(true);
    setYtVideoId(null);
    try {
      const { data: signed, error: signErr } = await supabase.storage
        .from("podcastos-media")
        .createSignedUrl(ytPath, 60 * 60 * 4);
      if (signErr || !signed?.signedUrl) throw signErr ?? new Error("Could not read the rendered video");

      let thumbUrl: string | undefined;
      if (ytThumbPath) {
        const { data: signedThumb } = await supabase.storage
          .from("podcastos-media")
          .createSignedUrl(ytThumbPath, 60 * 60);
        thumbUrl = signedThumb?.signedUrl ?? undefined;
      }

      const tags = ytTags
        .split(",")
        .map((t) => t.replace(/^#/, "").trim())
        .filter(Boolean)
        .slice(0, 40);

      const { data, error } = await supabase.functions.invoke("upload-youtube", {
        body: {
          video_url: signed.signedUrl,
          title: epTitle.trim().slice(0, 100),
          description: [description, notes].filter(Boolean).join("\n\n").slice(0, 4900),
          tags,
          category_id: ytCategory,
          playlist_id: ytPlaylist.trim() || undefined,
          thumbnail_url: thumbUrl,
          privacy_status: ytPrivacy,
        },
      });
      if (error) throw error;
      const payload = data as {
        error?: string;
        video_id?: string;
        videoId?: string;
        thumbnail_warning?: string | null;
      };
      if (payload?.error) throw new Error(payload.error);
      const id = payload.video_id || payload.videoId || null;
      setYtVideoId(id);
      toast({
        title: "Uploaded to YouTube",
        description:
          payload.thumbnail_warning
            ? `Video uploaded, but the thumbnail was rejected: ${payload.thumbnail_warning}`
            : ytPrivacy === "public"
              ? "The video is live."
              : `Uploaded as ${ytPrivacy}.`,
      });
    } catch (e) {
      toast({
        title: "YouTube upload failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setYtBusy(false);
    }
  };



  useEffect(() => {
    if (!showId && shows?.length) setShowId(shows[0].id);
  }, [shows, showId]);

  // Follow the newest finished master as new exports land, unless the user picked a file by hand.
  const [pickedByHand, setPickedByHand] = useState(false);
  useEffect(() => {
    if (pickedByHand && sourcePath) return;
    const next = readyMaster?.path ?? audioOptions[0]?.path ?? mediaPath ?? "";
    if (next && next !== sourcePath) setSourcePath(next);
  }, [audioOptions, readyMaster, mediaPath, sourcePath, pickedByHand]);


  useEffect(() => {
    if (description) return;
    const desc = generated?.description?.content as { short?: string; long?: string } | undefined;
    if (desc?.long || desc?.short) setDescription(desc.long || desc.short || "");
  }, [generated, description]);

  useEffect(() => {
    if (notes) return;
    const sn = generated?.show_notes?.content as
      | { summary?: string; takeaways?: string[]; timestamps?: { time: string; label: string }[]; cta?: string }
      | undefined;
    if (!sn) return;
    const parts: string[] = [];
    if (sn.summary) parts.push(sn.summary);
    if (sn.takeaways?.length) parts.push(["## Takeaways", ...sn.takeaways.map((t) => `- ${t}`)].join("\n"));
    if (sn.timestamps?.length)
      parts.push(["## Chapters", ...sn.timestamps.map((t) => `- ${t.time} ${t.label}`)].join("\n"));
    if (sn.cta) parts.push(sn.cta);
    if (parts.length) setNotes(parts.join("\n\n"));
  }, [generated, notes]);

  const activeShow = shows?.find((s) => s.id === showId);
  const rssUrl = activeShow ? `${RSS_BASE}?slug=${activeShow.slug}` : "";

  const copy = async (value: string, label: string) => {
    await navigator.clipboard.writeText(value);
    toast({ title: `${label} copied` });
  };

  const publish = async () => {
    if (!showId || !sourcePath || !epTitle.trim()) {
      toast({
        title: "Missing details",
        description: "Choose a show, an audio file, and an episode title.",
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("podcastos-publish", {
        body: {
          project_id: projectId,
          show_id: showId,
          source_path: sourcePath,
          title: epTitle.trim(),
          description,
          show_notes_md: notes,
          episode_number: episodeNumber ? Number(episodeNumber) : null,
          status,
        },
      });
      if (error) throw error;
      if ((data as { error?: string })?.error) throw new Error((data as { error?: string }).error);
      setResult(data as { rss_url: string; status: string });
      toast({
        title: status === "published" ? "Episode published to your feed" : "Episode saved as draft",
        description:
          status === "published"
            ? "Apple Podcasts and Spotify pull the feed automatically, usually within a few hours."
            : "Publish it when you are ready and the feed will update.",
      });
    } catch (e) {
      toast({
        title: "Publish failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Radio className="h-4 w-4" /> Publish to Apple Podcasts and Spotify
          </CardTitle>
          <CardDescription>
            Publishing adds the episode to your podcast RSS feed. Apple Podcasts, Spotify, and YouTube Music read that
            feed and pick up new episodes automatically once your show is submitted one time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Show</Label>
              <Select value={showId} onValueChange={setShowId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a show" />
                </SelectTrigger>
                <SelectContent>
                  {(shows ?? []).map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Audio file</Label>
              <Select
                value={sourcePath}
                onValueChange={(v) => {
                  setPickedByHand(true);
                  setSourcePath(v);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose the ready to publish master" />
                </SelectTrigger>
                <SelectContent className="max-w-[520px]">
                  {visibleAudioOptions.map((o) => (
                    <SelectItem key={o.path} value={o.path}>
                      {o.ready ? "Ready to publish: " : ""}{o.label}
                    </SelectItem>
                  ))}
                  {showAllAudio && mediaPath && (
                    <SelectItem value={mediaPath}>Original recording (uncut, no music or ads)</SelectItem>
                  )}
                  {!visibleAudioOptions.length && mediaPath && (
                    <SelectItem value={mediaPath}>Original recording (uncut, no music or ads)</SelectItem>
                  )}
                </SelectContent>
              </Select>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {readyMaster
                    ? "Showing the finished masters that include your cold open, music and commercials."
                    : "No full master yet. Render a full episode in the Export tab, then pick it here."}
                </p>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-xs"
                  onClick={() => setShowAllAudio((v) => !v)}
                >
                  {showAllAudio ? "Show only finished masters" : "Show all files"}
                </Button>
              </div>
              {rawSelected && hasFlow && (
                <p className="mt-1 text-xs text-destructive">
                  This is the original recording, so your intro music, commercials and outro will not be
                  heard. Render a full episode in the Export tab, then pick that file here.
                </p>
              )}
              {audioOptions.find((o) => o.path === sourcePath)?.staleWorker && (
                <p className="mt-1 text-xs text-amber-600">
                  This master was produced by a render worker build that cannot confirm cold open cuts or
                  intro trimming, so it may still start with the full length intro music. Update the render
                  worker to the latest build and re-render, or use Render master in browser in the Export tab
                  for a guaranteed cold open and 8 second sting.
                </p>
              )}

            </div>

          </div>


          <MasterRenderStatus
            projectId={projectId}
            selectedPath={sourcePath}
            episodeTitle={epTitle || title}
            showFlow={showFlow}
          />

          {sourcePath && <PrePublishCheck path={sourcePath} kind="audio" />}

          <ShowFlowPreview projectId={projectId} mediaPath={mediaPath} />


          <div className="grid gap-4 sm:grid-cols-3">

            <div className="sm:col-span-2">
              <Label>Episode title</Label>
              <Input value={epTitle} onChange={(e) => setEpTitle(e.target.value)} />
            </div>
            <div>
              <Label>Episode number</Label>
              <Input
                type="number"
                value={episodeNumber}
                onChange={(e) => setEpisodeNumber(e.target.value)}
                placeholder={episodeCount ? String(episodeCount + 1) : "1"}
              />
            </div>
          </div>

          <div>
            <Label>Description</Label>
            <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div>
            <Label>Show notes</Label>
            <Textarea rows={8} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select value={status} onValueChange={(v) => setStatus(v as "published" | "draft")}>
              <SelectTrigger className="w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="published">Publish to feed now</SelectItem>
                <SelectItem value="draft">Save as draft (not in feed)</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={publish} disabled={busy}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Rss className="mr-2 h-4 w-4" />}
              {status === "published" ? "Publish episode" : "Save draft"}
            </Button>
          </div>

          {result && (
            <div className="rounded-md border bg-muted/40 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <Check className="h-4 w-4" /> {result.status === "published" ? "Live in your feed" : "Draft saved"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" asChild>
                  <a href={result.rss_url} target="_blank" rel="noreferrer">
                    View feed <ExternalLink className="ml-1 h-3 w-3" />
                  </a>
                </Button>
                <Button size="sm" variant="outline" onClick={() => copy(result.rss_url, "RSS feed")}>
                  <Copy className="mr-1 h-3 w-3" /> Copy RSS feed
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Youtube className="h-4 w-4" /> Upload video podcast to YouTube
          </CardTitle>
          <CardDescription>
            Uses the rendered MP4 from the Export tab plus the title, description, and show notes above.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Video file</Label>
              <Select value={ytPath} onValueChange={setYtPath}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a rendered MP4" />
                </SelectTrigger>
                <SelectContent>
                  {videoOptions.map((o) => (
                    <SelectItem key={o.path} value={o.path}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!videoOptions.length && (
                <p className="mt-1 text-xs text-muted-foreground">
                  This episode has no video. Upload a video track in the Media tab or render an MP4 in the Export
                  tab first.
                </p>
              )}
            </div>
            <div>
              <Label>Visibility</Label>
              <Select value={ytPrivacy} onValueChange={(v) => setYtPrivacy(v as typeof ytPrivacy)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="unlisted">Unlisted</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Category</Label>
              <Select value={ytCategory} onValueChange={setYtCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="22">People and Blogs</SelectItem>
                  <SelectItem value="27">Education</SelectItem>
                  <SelectItem value="24">Entertainment</SelectItem>
                  <SelectItem value="25">News and Politics</SelectItem>
                  <SelectItem value="26">How to and Style</SelectItem>
                  <SelectItem value="28">Science and Technology</SelectItem>
                  <SelectItem value="29">Nonprofits and Activism</SelectItem>
                  <SelectItem value="10">Music</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Playlist ID (optional)</Label>
              <Input
                value={ytPlaylist}
                onChange={(e) => setYtPlaylist(e.target.value)}
                placeholder="PLxxxxxxxxxxxxxxxx"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Copy it from the playlist URL after list=
              </p>
            </div>
          </div>

          <div>
            <Label>Tags and keywords</Label>
            <Textarea
              value={ytTags}
              onChange={(e) => setYtTags(e.target.value)}
              rows={2}
              placeholder="podcast, leadership, mindset"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Separate with commas. Auto filled from the AI producer keywords when available.
            </p>
          </div>

          <div>
            <Label>YouTube thumbnail image</Label>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={thumbBusy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadThumbnail(file);
                }}
                className="max-w-xs"
              />
              {thumbBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {ytThumbPreview && (
                <img
                  src={ytThumbPreview}
                  alt="Selected YouTube thumbnail preview"
                  className="h-16 w-28 rounded border object-cover"
                />
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              1280 by 720 JPG or PNG under 2 MB. Custom thumbnails need a verified YouTube channel.
            </p>
          </div>

          <ThumbnailStudioPanel
            projectId={projectId}
            title={epTitle}
            onUse={(path, url) => {
              setYtThumbPath(path);
              void saveTitleCard(path);
              setYtThumbPreview(url);
            }}
          />

          {ytPath && <PrePublishCheck path={ytPath} kind="video" />}

          <div className="flex flex-wrap items-center gap-3">

            <Button onClick={uploadToYouTube} disabled={ytBusy}>
              {ytBusy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Youtube className="mr-2 h-4 w-4" />}
              {ytBusy ? "Uploading to YouTube" : "Upload to YouTube"}
            </Button>
            {ytVideoId && (
              <Button size="sm" variant="outline" asChild>
                <a href={`https://www.youtube.com/watch?v=${ytVideoId}`} target="_blank" rel="noreferrer">
                  View on YouTube <ExternalLink className="ml-1 h-3 w-3" />
                </a>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>



      <Card>
        <CardHeader>
          <CardTitle className="text-base">One time directory setup</CardTitle>
          <CardDescription>Submit the feed once per platform. After that, every publish shows up on its own.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border p-3">
            <p className="text-xs font-medium text-muted-foreground">Your RSS feed</p>
            <p className="break-all text-sm">{rssUrl || "Choose a show"}</p>
            {rssUrl && (
              <Button size="sm" variant="outline" className="mt-2" onClick={() => copy(rssUrl, "RSS feed")}>
                <Copy className="mr-1 h-3 w-3" /> Copy
              </Button>
            )}
          </div>
          {DIRECTORIES.map((d) => (
            <div key={d.name} className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{d.name}</span>
                <Badge variant="outline">RSS</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{d.note}</p>
              <Button size="sm" variant="ghost" asChild className="px-0">
                <a href={d.url} target="_blank" rel="noreferrer">
                  Open submission page <ExternalLink className="ml-1 h-3 w-3" />
                </a>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
