import { useState, useEffect } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Download,
  Copy,
  Check,
  Image as ImageIcon,
  Video,
  Loader2,
  Search,
  Grid3X3,
  LayoutList,
  Trash2,
  ExternalLink,
  FolderOpen,
  Youtube,
  CheckSquare,
  Square,
  X,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

interface MediaFile {
  name: string;
  url: string;
  type: "image" | "video";
  created_at: string;
  size: number;
}

type ViewMode = "grid" | "list";
type FilterType = "all" | "image" | "video";

const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "gif", "svg"];
const VIDEO_EXTENSIONS = ["mp4", "webm", "mov"];

function getFileType(name: string): "image" | "video" {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (VIDEO_EXTENSIONS.includes(ext)) return "video";
  return "image";
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const MediaGallery = ({ embedded }: { embedded?: boolean }) => {
  const { checking, isAdmin } = useRequireAdmin();
  const isMobile = useIsMobile();
  const { toast } = useToast();

  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ViewMode>("grid");
  const [filter, setFilter] = useState<FilterType>("all");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null);

  // YouTube upload state
  const [ytTitle, setYtTitle] = useState("");
  const [ytDescription, setYtDescription] = useState("");
  const [ytPlaylist, setYtPlaylist] = useState("");
  const [ytPrivacy, setYtPrivacy] = useState("public");
  const [ytUploading, setYtUploading] = useState(false);

  // Bulk selection state
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedNames, setSelectedNames] = useState<Set<string>>(new Set());
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkPlaylist, setBulkPlaylist] = useState("");
  const [bulkPrivacy, setBulkPrivacy] = useState("public");
  const [bulkProgress, setBulkProgress] = useState<{ current: number; total: number; currentName: string } | null>(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.storage
        .from("ai-images")
        .list("", { limit: 200, sortBy: { column: "created_at", order: "desc" } });

      if (error) throw error;

      const mediaFiles: MediaFile[] = (data || [])
        .filter((f) => !f.name.startsWith("."))
        .map((f) => {
          const { data: urlData } = supabase.storage.from("ai-images").getPublicUrl(f.name);
          return {
            name: f.name,
            url: urlData.publicUrl,
            type: getFileType(f.name),
            created_at: f.created_at || new Date().toISOString(),
            size: (f.metadata as any)?.size || 0,
          };
        });

      setFiles(mediaFiles);
    } catch (err: any) {
      toast({ title: "Failed to load media", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
    toast({ title: "URL copied to clipboard" });
  };

  const deleteFile = async (name: string) => {
    const { error } = await supabase.storage.from("ai-images").remove([name]);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    setFiles((prev) => prev.filter((f) => f.name !== name));
    setSelectedFile(null);
    toast({ title: "File deleted" });
  };

  const uploadToYouTube = async (file: MediaFile) => {
    if (!ytTitle.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    setYtUploading(true);
    try {
      const { data, error } = await supabase.functions.invoke("upload-youtube", {
        body: {
          video_url: file.url,
          title: ytTitle,
          description: ytDescription,
          tags: [],
          playlist_key: ytPlaylist || undefined,
          privacy_status: ytPrivacy,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast({
        title: "Uploaded to YouTube!",
        description: data?.youtube_url || "Video published successfully.",
      });
      setYtTitle("");
      setYtDescription("");
      setYtPlaylist("");
      setYtPrivacy("public");
    } catch (err: any) {
      toast({ title: "YouTube upload failed", description: err.message, variant: "destructive" });
    } finally {
      setYtUploading(false);
    }
  };

  const toggleSelect = (name: string) => {
    setSelectedNames((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const selectedVideos = files.filter((f) => f.type === "video" && selectedNames.has(f.name));

  const selectAllVideos = () => {
    const videoNames = filtered.filter((f) => f.type === "video").map((f) => f.name);
    setSelectedNames(new Set(videoNames));
  };

  const bulkUpload = async () => {
    const videos = selectedVideos;
    if (videos.length === 0) return;
    setBulkProgress({ current: 0, total: videos.length, currentName: "" });

    let successes = 0;
    for (let i = 0; i < videos.length; i++) {
      const file = videos[i];
      const title = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setBulkProgress({ current: i, total: videos.length, currentName: file.name });
      try {
        const { data, error } = await supabase.functions.invoke("upload-youtube", {
          body: {
            video_url: file.url,
            title,
            description: "",
            tags: [],
            playlist_key: bulkPlaylist && bulkPlaylist !== "none" ? bulkPlaylist : undefined,
            privacy_status: bulkPrivacy,
          },
        });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        successes++;
      } catch (err: any) {
        toast({ title: `Failed: ${file.name}`, description: err.message, variant: "destructive" });
      }
    }

    setBulkProgress(null);
    setBulkModalOpen(false);
    setBulkMode(false);
    setSelectedNames(new Set());
    toast({ title: `Uploaded ${successes}/${videos.length} videos to YouTube` });
  };

  const filtered = files.filter((f) => {
    if (filter !== "all" && f.type !== filter) return false;
    if (search && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const imageCount = files.filter((f) => f.type === "image").length;
  const videoCount = files.filter((f) => f.type === "video").length;

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Media Gallery | CoachLyman</title>
        <meta name="description" content="Browse all AI-generated images and videos." />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <FolderOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-heading font-bold">Media Gallery</h1>
              <p className="text-sm text-muted-foreground">
                {files.length} files · {imageCount} images · {videoCount} videos
              </p>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="pl-9"
            />
          </div>

          <div className="flex gap-1 rounded-lg border p-0.5">
            {(["all", "image", "video"] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  filter === f
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f === "image" && <ImageIcon className="w-3 h-3" />}
                {f === "video" && <Video className="w-3 h-3" />}
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex gap-1 rounded-lg border p-0.5">
            <button
              onClick={() => setView("grid")}
              className={`p-1.5 rounded-md transition-colors ${
                view === "grid" ? "bg-muted text-foreground" : "text-muted-foreground"
              }`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`p-1.5 rounded-md transition-colors ${
                view === "list" ? "bg-muted text-foreground" : "text-muted-foreground"
              }`}
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>

          <Button variant="outline" size="sm" onClick={fetchFiles} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh"}
          </Button>

          <Button
            variant={bulkMode ? "default" : "outline"}
            size="sm"
            onClick={() => { setBulkMode(!bulkMode); setSelectedNames(new Set()); }}
            className="gap-1.5"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            {bulkMode ? "Cancel Select" : "Bulk Upload"}
          </Button>
        </div>

        {/* Bulk action bar */}
        {bulkMode && selectedNames.size > 0 && (
          <div className="flex items-center gap-3 mb-4 p-3 rounded-xl border bg-muted/50">
            <p className="text-sm font-medium">{selectedVideos.length} video{selectedVideos.length !== 1 ? "s" : ""} selected</p>
            <Button variant="outline" size="sm" onClick={selectAllVideos}>Select all videos</Button>
            <Button variant="outline" size="sm" onClick={() => setSelectedNames(new Set())}>Clear</Button>
            <div className="flex-1" />
            <Button
              size="sm"
              className="gap-1.5 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              disabled={selectedVideos.length === 0}
              onClick={() => setBulkModalOpen(true)}
            >
              <Youtube className="w-3.5 h-3.5" />
              Upload {selectedVideos.length} to YouTube
            </Button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 space-y-3">
            <FolderOpen className="w-12 h-12 mx-auto text-muted-foreground/50" />
            <p className="text-muted-foreground font-medium">
              {search || filter !== "all" ? "No matching files found" : "No media files yet"}
            </p>
            <p className="text-sm text-muted-foreground">
              Generate images or videos to see them here
            </p>
          </div>
        )}

        {/* Grid view */}
        {!loading && filtered.length > 0 && view === "grid" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filtered.map((file) => (
              <div
                key={file.name}
                onClick={() => {
                  if (bulkMode && file.type === "video") {
                    toggleSelect(file.name);
                  } else {
                    setSelectedFile(file);
                  }
                }}
                className={`group relative rounded-xl border bg-card overflow-hidden cursor-pointer hover:ring-2 transition-all ${
                  bulkMode && selectedNames.has(file.name)
                    ? "ring-2 ring-destructive"
                    : "hover:ring-primary/50"
                }`}
              >
                <div className="aspect-square bg-muted/30 flex items-center justify-center overflow-hidden">
                  {file.type === "image" ? (
                    <img
                      src={file.url}
                      alt={file.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      <video
                        src={file.url}
                        className="w-full h-full object-cover"
                        muted
                        preload="metadata"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-foreground/10">
                        <div className="w-10 h-10 rounded-full bg-foreground/70 text-background flex items-center justify-center">
                          <Video className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-2">
                  <p className="text-xs truncate text-muted-foreground">{file.name}</p>
                </div>
                {/* Type badge */}
                <div className="absolute top-2 left-2">
                  <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                    file.type === "video"
                      ? "bg-secondary/90 text-secondary-foreground"
                      : "bg-primary/90 text-primary-foreground"
                  }`}>
                    {file.type === "video" ? <Video className="w-2.5 h-2.5" /> : <ImageIcon className="w-2.5 h-2.5" />}
                    {file.type === "video" ? "MP4" : "IMG"}
                  </span>
                </div>
                {/* Bulk select checkbox or YouTube button */}
                {file.type === "video" && bulkMode ? (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded bg-background/80 flex items-center justify-center">
                    <Checkbox checked={selectedNames.has(file.name)} />
                  </div>
                ) : file.type === "video" ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); setSelectedFile(file); }}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                    title="Upload to YouTube"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {/* List view */}
        {!loading && filtered.length > 0 && view === "list" && (
          <div className="border rounded-xl divide-y overflow-hidden">
            {filtered.map((file) => (
              <div
                key={file.name}
                onClick={() => {
                  if (bulkMode && file.type === "video") {
                    toggleSelect(file.name);
                  } else {
                    setSelectedFile(file);
                  }
                }}
                className={`flex items-center gap-4 p-3 hover:bg-muted/30 cursor-pointer transition-colors ${
                  bulkMode && selectedNames.has(file.name) ? "bg-destructive/5" : ""
                }`}
              >
                {bulkMode && file.type === "video" && (
                  <Checkbox checked={selectedNames.has(file.name)} className="shrink-0" />
                )}
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted/30 shrink-0">
                  {file.type === "image" ? (
                    <img src={file.url} alt={file.name} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted">
                      <Video className="w-5 h-5 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(file.created_at)} · {formatBytes(file.size)}
                  </p>
                </div>
                {!bulkMode && file.type === "video" ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); setSelectedFile(file); }}
                    className="w-7 h-7 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shrink-0 shadow-sm hover:bg-destructive/90 transition-colors"
                    title="Upload to YouTube"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                  </button>
                ) : !bulkMode ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    image
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {/* Detail modal */}
        {selectedFile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm" onClick={() => setSelectedFile(null)}>
            <div className="bg-card rounded-2xl border shadow-xl max-w-2xl w-full max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
              <div className="p-1">
                {selectedFile.type === "image" ? (
                  <img src={selectedFile.url} alt={selectedFile.name} className="w-full h-auto rounded-xl max-h-[500px] object-contain" />
                ) : (
                  <video src={selectedFile.url} controls autoPlay loop muted className="w-full h-auto rounded-xl max-h-[500px]" />
                )}
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <p className="text-sm font-medium break-all">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(selectedFile.created_at)} · {formatBytes(selectedFile.size)} · {selectedFile.type}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => copyUrl(selectedFile.url)} className="gap-1.5">
                    {copiedUrl === selectedFile.url ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedUrl === selectedFile.url ? "Copied" : "Copy URL"}
                  </Button>
                  <Button variant="outline" size="sm" asChild className="gap-1.5">
                    <a href={selectedFile.url} download target="_blank" rel="noopener noreferrer">
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" asChild className="gap-1.5">
                    <a href={selectedFile.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3.5 h-3.5" /> Open
                    </a>
                  </Button>
                  <div className="flex-1" />
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteFile(selectedFile.name)}
                    className="gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </Button>
                </div>

                {/* YouTube upload section for videos */}
                {selectedFile.type === "video" && (
                  <div className="border-t pt-3 space-y-3">
                    <div className="flex items-center gap-2">
                      <Youtube className="w-4 h-4 text-destructive" />
                      <p className="text-sm font-semibold">Publish to YouTube</p>
                    </div>
                    <Input
                      placeholder="Video title *"
                      value={ytTitle}
                      onChange={(e) => setYtTitle(e.target.value)}
                    />
                    <Input
                      placeholder="Description (optional)"
                      value={ytDescription}
                      onChange={(e) => setYtDescription(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Select value={ytPlaylist} onValueChange={setYtPlaylist}>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Playlist (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          <SelectItem value="bglo">BGLO</SelectItem>
                          <SelectItem value="sacred_greeks">Sacred Greeks</SelectItem>
                          <SelectItem value="dodd">DODD</SelectItem>
                          <SelectItem value="personal_dev">Personal Dev</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={ytPrivacy} onValueChange={setYtPrivacy}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Public</SelectItem>
                          <SelectItem value="unlisted">Unlisted</SelectItem>
                          <SelectItem value="private">Private</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      className="w-full gap-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                      disabled={ytUploading || !ytTitle.trim()}
                      onClick={() => uploadToYouTube(selectedFile)}
                    >
                      {ytUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Youtube className="w-4 h-4" />}
                      {ytUploading ? "Uploading…" : "Upload to YouTube"}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bulk upload modal */}
        {bulkModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm" onClick={() => !bulkProgress && setBulkModalOpen(false)}>
            <div className="bg-card rounded-2xl border shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Youtube className="w-5 h-5 text-destructive" />
                    <h2 className="text-lg font-semibold">Bulk YouTube Upload</h2>
                  </div>
                  {!bulkProgress && (
                    <button onClick={() => setBulkModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-muted-foreground">
                  Upload <span className="font-medium text-foreground">{selectedVideos.length}</span> video{selectedVideos.length !== 1 ? "s" : ""} to YouTube. Each video will use its filename as the title.
                </p>

                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Select value={bulkPlaylist} onValueChange={setBulkPlaylist}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Playlist (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="bglo">BGLO</SelectItem>
                        <SelectItem value="sacred_greeks">Sacred Greeks</SelectItem>
                        <SelectItem value="dodd">DODD</SelectItem>
                        <SelectItem value="personal_dev">Personal Dev</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={bulkPrivacy} onValueChange={setBulkPrivacy}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="public">Public</SelectItem>
                        <SelectItem value="unlisted">Unlisted</SelectItem>
                        <SelectItem value="private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Selected files preview */}
                  <div className="max-h-40 overflow-auto border rounded-lg divide-y">
                    {selectedVideos.map((f) => (
                      <div key={f.name} className="flex items-center gap-2 px-3 py-2 text-xs">
                        <Video className="w-3 h-3 text-muted-foreground shrink-0" />
                        <span className="truncate">{f.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Progress */}
                {bulkProgress && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Uploading {bulkProgress.current + 1} of {bulkProgress.total}</span>
                      <span>{Math.round(((bulkProgress.current) / bulkProgress.total) * 100)}%</span>
                    </div>
                    <Progress value={(bulkProgress.current / bulkProgress.total) * 100} />
                    <p className="text-xs text-muted-foreground truncate">
                      <Loader2 className="w-3 h-3 inline animate-spin mr-1" />
                      {bulkProgress.currentName}
                    </p>
                  </div>
                )}

                <Button
                  className="w-full gap-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                  disabled={!!bulkProgress}
                  onClick={bulkUpload}
                >
                  {bulkProgress ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</>
                  ) : (
                    <><Youtube className="w-4 h-4" /> Upload {selectedVideos.length} Videos</>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaGallery;
