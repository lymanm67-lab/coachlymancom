import { useState, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MonitorPlay, Video, Mic, Monitor, StopCircle, Play, Download, Trash2, Clock, Image, Sparkles, Loader2, ArrowRight, Upload } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import PitchloopRecorder from "@/components/LoomRecorder";

type RecordingType = "audio" | "screen" | null;

export function RecordSection() {
  const navigate = useNavigate();
  const [recording, setRecording] = useState<RecordingType>(null);
  const [recordedBlobs, setRecordedBlobs] = useState<{ type: RecordingType; url: string; blob: Blob; duration: number }[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);

  // Thumbnail generator state
  const [thumbPrompt, setThumbPrompt] = useState("");
  const [thumbLoading, setThumbLoading] = useState(false);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  const startRecording = useCallback(async (type: RecordingType) => {
    try {
      let stream: MediaStream;
      if (type === "audio") {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } else {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      }

      const mimeType = type === "audio" ? "audio/webm" : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      startTimeRef.current = Date.now();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
        setRecordedBlobs((prev) => [...prev, { type, url, blob, duration }]);
        stream.getTracks().forEach((t) => t.stop());
        setRecording(null);
        toast.success(`${type === "audio" ? "Audio" : "Screen"} recording saved!`);
      };

      // Handle user stopping screen share via browser UI
      if (type === "screen") {
        stream.getVideoTracks()[0].onended = () => {
          if (mediaRecorderRef.current?.state === "recording") {
            mediaRecorderRef.current.stop();
          }
        };
      }

      recorder.start(1000);
      mediaRecorderRef.current = recorder;
      setRecording(type);
    } catch (err: any) {
      if (err.name === "NotAllowedError") {
        toast.error("Permission denied. Please allow access to your microphone/screen.");
      } else {
        toast.error(err.message || "Could not start recording");
      }
      setRecording(null);
    }
  }, []);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
  }, []);

  const deleteRecording = useCallback((index: number) => {
    setRecordedBlobs((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const downloadRecording = useCallback((rec: { url: string; type: RecordingType; blob: Blob }) => {
    const ext = rec.type === "audio" ? "webm" : "webm";
    const a = document.createElement("a");
    a.href = rec.url;
    a.download = `${rec.type}-recording-${Date.now()}.${ext}`;
    a.click();
  }, []);

  const uploadToCloud = useCallback(async (rec: { blob: Blob; type: RecordingType }) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast.error("Sign in to upload recordings"); return; }
      const filename = `${rec.type}-${Date.now()}.webm`;
      const { error } = await supabase.storage.from("teleprompter-recordings").upload(`${user.id}/${filename}`, rec.blob);
      if (error) throw error;
      toast.success("Uploaded to cloud!");
    } catch (err: any) {
      toast.error("Upload failed: " + err.message);
    }
  }, []);

  // AI Thumbnail Generator
  const handleGenerateThumbnail = async () => {
    if (!thumbPrompt.trim()) { toast.error("Enter a thumbnail description"); return; }
    setThumbLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: {
          prompt: `Generate a YouTube video thumbnail concept. The thumbnail should be eye-catching, high contrast, with bold text overlay potential. Theme: ${thumbPrompt}. Return a detailed visual description that could be used as an image generation prompt.`,
          model: "google/gemini-2.5-flash",
        },
      });
      if (error) throw error;
      // For now, provide the AI description - actual image generation would need an image model
      setThumbUrl(null);
      toast.success("Thumbnail concept generated! Use this description in an image generator.");
      // Show the concept
      toast(data?.text?.substring(0, 200) || "Concept ready", { duration: 10000 });
    } catch (err: any) {
      toast.error("Generation failed: " + err.message);
    } finally {
      setThumbLoading(false);
    }
  };

  const formatDuration = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <section className="py-8 bg-dark-section text-dark-section-foreground">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <h2 className="text-xl font-bold">Production Studio</h2>
            <p className="text-sm text-muted-foreground">Record, capture, and produce content in multiple formats</p>
          </div>

          {/* Pitchloop — featured screen + face recorder */}
          <Card className="border-violet-500/40 bg-gradient-to-br from-violet-500/10 to-indigo-500/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="w-4 h-4 text-violet-400" />
                    Pitchloop Recorder
                    <Badge variant="outline" className="text-[10px] border-violet-400/50 text-violet-300">NEW</Badge>
                  </CardTitle>
                  <CardDescription className="text-xs mt-1">
                    Screen + face-in-a-circle recorder. Auto-saves to a local library you can rename, play, download or share.
                  </CardDescription>
                </div>
                <Button asChild size="sm" variant="secondary">
                  <Link to="/pitchloop">
                    Open full page <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <PitchloopRecorder />
            </CardContent>
          </Card>

          {/* Primary tools */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/teleprompter">
              <Card className="hover:border-secondary/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6 text-center space-y-2">
                  <MonitorPlay className="w-10 h-10 mx-auto text-secondary" />
                  <p className="font-semibold text-sm">Teleprompter Suite</p>
                  <p className="text-[11px] text-muted-foreground">Scrolling scripts with webcam overlay & recording</p>
                  <Badge variant="outline" className="text-[10px] border-secondary/30 text-secondary">Video + Script</Badge>
                </CardContent>
              </Card>
            </Link>

            <Link to="/video-generator">
              <Card className="hover:border-secondary/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6 text-center space-y-2">
                  <Video className="w-10 h-10 mx-auto text-secondary" />
                  <p className="font-semibold text-sm">Video Generator</p>
                  <p className="text-[11px] text-muted-foreground">AI-powered video creation from text prompts</p>
                  <Badge variant="outline" className="text-[10px] border-secondary/30 text-secondary">AI Video</Badge>
                </CardContent>
              </Card>
            </Link>

            {/* Audio Recorder */}
            <Card className={`transition-colors h-full ${recording === "audio" ? "border-red-500 ring-1 ring-red-500/30" : "hover:border-secondary/50"}`}>
              <CardContent className="pt-6 text-center space-y-2">
                <Mic className={`w-10 h-10 mx-auto ${recording === "audio" ? "text-red-500 animate-pulse" : "text-secondary"}`} />
                <p className="font-semibold text-sm">Audio Recorder</p>
                <p className="text-[11px] text-muted-foreground">Record voiceovers, podcasts & narration</p>
                {recording === "audio" ? (
                  <Button size="sm" variant="destructive" onClick={stopRecording} className="w-full">
                    <StopCircle className="w-3.5 h-3.5 mr-1" /> Stop Recording
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => startRecording("audio")} disabled={recording !== null} className="w-full border-secondary/40 text-secondary hover:bg-secondary/10">
                    <Play className="w-3.5 h-3.5 mr-1" /> Start Recording
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Screen Recorder */}
            <Card className={`transition-colors h-full ${recording === "screen" ? "border-red-500 ring-1 ring-red-500/30" : "hover:border-secondary/50"}`}>
              <CardContent className="pt-6 text-center space-y-2">
                <Monitor className={`w-10 h-10 mx-auto ${recording === "screen" ? "text-red-500 animate-pulse" : "text-secondary"}`} />
                <p className="font-semibold text-sm">Screen Recorder</p>
                <p className="text-[11px] text-muted-foreground">Capture screen for tutorials & demos</p>
                {recording === "screen" ? (
                  <Button size="sm" variant="destructive" onClick={stopRecording} className="w-full">
                    <StopCircle className="w-3.5 h-3.5 mr-1" /> Stop Recording
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => startRecording("screen")} disabled={recording !== null} className="w-full border-secondary/40 text-secondary hover:bg-secondary/10">
                    <Play className="w-3.5 h-3.5 mr-1" /> Start Recording
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* AI Thumbnail Creator */}
          <Card className="border-accent/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Image className="w-4 h-4 text-accent" /> AI Thumbnail Creator
              </CardTitle>
              <CardDescription className="text-xs">Generate eye-catching video thumbnails with AI</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  value={thumbPrompt}
                  onChange={(e) => setThumbPrompt(e.target.value)}
                  placeholder="e.g., DODD compliance guide, bold red text, professional speaker"
                  className="text-xs h-9"
                />
                <Button size="sm" onClick={handleGenerateThumbnail} disabled={thumbLoading || !thumbPrompt.trim()} className="shrink-0">
                  {thumbLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 mr-1" />}
                  Generate
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">💡 Tip: Use with the <Link to="/image-generator" className="text-accent underline">Image Generator</Link> for full visual creation</p>
            </CardContent>
          </Card>

          {/* Recordings list */}
          {recordedBlobs.length > 0 && (
            <Card>
              <CardContent className="pt-4 space-y-2">
                <p className="text-sm font-semibold">Recent Recordings ({recordedBlobs.length})</p>
                {recordedBlobs.map((rec, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg border bg-muted/20">
                    {rec.type === "audio" ? <Mic className="w-4 h-4 text-secondary shrink-0" /> : <Monitor className="w-4 h-4 text-secondary shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium capitalize">{rec.type} Recording</p>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="w-3 h-3" /> {formatDuration(rec.duration)}
                      </div>
                    </div>
                    {rec.type === "audio" ? (
                      <audio controls src={rec.url} className="h-8 max-w-[200px]" />
                    ) : (
                      <video controls src={rec.url} className="h-16 max-w-[120px] rounded" />
                    )}
                    <div className="flex gap-1 shrink-0">
                      <Button size="icon" variant="ghost" className="h-7 w-7" title="Upload to cloud" onClick={() => uploadToCloud(rec)}>
                        <Upload className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => downloadRecording(rec)}>
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteRecording(i)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Script-to-Teleprompter workflow */}
          <Card className="border-dashed border-secondary/30">
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">🎯 Workflow:</span> Generate a script in{" "}
                  <span className="text-secondary font-medium">Create → Scripts</span>, then launch it directly in the Teleprompter to record.
                </p>
                <Button size="sm" variant="outline" className="text-xs gap-1 shrink-0" onClick={() => navigate("/teleprompter")}>
                  <ArrowRight className="w-3 h-3" /> Open Teleprompter
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
