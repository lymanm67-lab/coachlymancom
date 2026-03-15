import { useState, useRef, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Play,
  Pause,
  RotateCcw,
  Camera,
  CameraOff,
  Type,
  Maximize,
  Minimize,
  FlipHorizontal,
  ChevronUp,
  ChevronDown,
  FileText,
  Settings,
  Clipboard,
  Circle,
  Square,
  Download,
  Upload,
  Cloud,
  Loader2,
  Eye,
  Save,
  Pencil,
  Check,
} from "lucide-react";
import { Input } from "@/components/ui/input";

const DEFAULT_SCRIPT = `Welcome to the CoachLyman Teleprompter.

Paste or type your script here, then press Play to start scrolling.

Adjust the speed, font size, and margins to your liking.

Turn on your camera to record while reading.`;

const Teleprompter = () => {
  const { toast } = useToast();
  const [script, setScript] = useState(DEFAULT_SCRIPT);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(5); // 1-10
  const [fontSize, setFontSize] = useState(36);
  const [textColor, setTextColor] = useState("#ffffff");
  const [cameraOn, setCameraOn] = useState(false);
  const [mirrorCamera, setMirrorCamera] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(true);
  const [cameraOpacity, setCameraOpacity] = useState(60);
  const [loadingScripts, setLoadingScripts] = useState(false);
  const [savedScripts, setSavedScripts] = useState<{ name: string; content: string; isUserSaved: boolean }[]>([]);
  const [showScriptPicker, setShowScriptPicker] = useState(false);
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingCountdown, setRecordingCountdown] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [cloudUrl, setCloudUrl] = useState<string | null>(null);
  const [isCorrectingGaze, setIsCorrectingGaze] = useState(false);
  const [correctedVideoUrl, setCorrectedVideoUrl] = useState<string | null>(null);
  const [gazeProgress, setGazeProgress] = useState(0);
  const [showRecordings, setShowRecordings] = useState(false);
  const [cloudRecordings, setCloudRecordings] = useState<{ name: string; signedUrl: string; created: string }[]>([]);
  const [loadingRecordings, setLoadingRecordings] = useState(false);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [playingRecording, setPlayingRecording] = useState<string | null>(null);
  const recordedBlobRef = useRef<Blob | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speedRef = useRef(speed);
  const scrollOffsetRef = useRef(0);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const getMaxOffset = useCallback(() => {
    const viewport = scrollRef.current;
    if (!viewport) return 0;
    return Math.max(0, viewport.scrollHeight - viewport.clientHeight);
  }, []);

  const applyOffset = useCallback((nextOffset: number) => {
    const viewport = scrollRef.current;
    if (!viewport) return 0;

    const maxOffset = getMaxOffset();
    const clamped = Math.min(maxOffset, Math.max(0, nextOffset));
    viewport.scrollTop = clamped;
    scrollOffsetRef.current = clamped;
    return clamped;
  }, [getMaxOffset]);

  const stopScrolling = useCallback(() => {
    if (animFrameRef.current) {
      clearInterval(animFrameRef.current);
      animFrameRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const startScrolling = useCallback(() => {
    const begin = () => {
      const maxOffset = getMaxOffset();
      if (maxOffset <= 0) return;

      if (scrollOffsetRef.current >= maxOffset - 2) {
        applyOffset(0);
      }

      if (animFrameRef.current) clearInterval(animFrameRef.current);

      setIsPlaying(true);
      let lastTick = performance.now();

      animFrameRef.current = setInterval(() => {
        const now = performance.now();
        const deltaMultiplier = Math.max(0.5, (now - lastTick) / 16.6667);
        lastTick = now;

        const step = Math.max(0.6, speedRef.current * 0.8) * deltaMultiplier;
        const next = applyOffset(scrollOffsetRef.current + step);
        const maxNow = getMaxOffset();
        if (next >= maxNow - 1) {
          stopScrolling();
        }
      }, 16);
    };

    const initialMax = getMaxOffset();
    if (initialMax <= 0) {
      let attempts = 0;
      const waitForLayout = () => {
        const delayedMax = getMaxOffset();
        if (delayedMax > 0) {
          begin();
          return;
        }
        attempts += 1;
        if (attempts < 24) requestAnimationFrame(waitForLayout);
      };
      requestAnimationFrame(waitForLayout);
      return;
    }

    begin();
  }, [applyOffset, getMaxOffset, stopScrolling]);

  // Manual scroll nudge
  const nudgeScroll = useCallback((direction: "up" | "down") => {
    const amount = Math.max(40, fontSize * 1.75);
    const delta = direction === "down" ? amount : -amount;
    applyOffset(scrollOffsetRef.current + delta);
  }, [applyOffset, fontSize]);

  const clearRecordingCountdown = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setRecordingCountdown(null);
  }, []);

  // Camera — getUserMedia called directly in click handler (user gesture)
  const toggleCamera = async () => {
    if (cameraOn) {
      clearRecordingCountdown();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      if (previewVideoRef.current) previewVideoRef.current.srcObject = null;
      setCameraOn(false);
      setIsRecording(false);
      setCameraError(null);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera is not supported in this browser context. Open the published URL directly in your browser.");
      return;
    }

    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 1280, height: 720 },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => null);
        }
        if (previewVideoRef.current) {
          previewVideoRef.current.srcObject = stream;
          previewVideoRef.current.play().catch(() => null);
        }
      });
    } catch (err) {
      const msg = err instanceof Error && err.name === "NotAllowedError"
        ? "Camera permission denied. Please allow camera access in your browser settings."
        : "Camera is not available in this context. Try opening the published URL directly.";
      setCameraError(msg);
    }
  };

  const startRecordingNow = useCallback(async () => {
    if (!streamRef.current) {
      setCameraError("Turn on the camera first before recording.");
      return;
    }

    try {
      let combinedStream = streamRef.current;
      let audioStream: MediaStream | null = null;

      try {
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const tracks = [...streamRef.current.getVideoTracks(), ...audioStream.getAudioTracks()];
        combinedStream = new MediaStream(tracks);
      } catch {
        // No audio — record video only
      }

      recordedChunksRef.current = [];
      setRecordedUrl(null);
      setRecordingTime(0);
      setRecordingCountdown(null);

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : MediaRecorder.isTypeSupported("video/webm")
        ? "video/webm"
        : "video/mp4";

      const recorder = new MediaRecorder(combinedStream, { mimeType });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        recordedBlobRef.current = blob;
        setCloudUrl(null);
        setIsRecording(false);
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }
        audioStream?.getTracks().forEach((track) => track.stop());
      };

      recorder.start(1000);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch {
      setCameraError("Recording is not supported in this browser.");
    }
  }, []);

  const beginRecordingCountdown = useCallback(() => {
    if (!streamRef.current) {
      setCameraError("Turn on the camera first before recording.");
      return;
    }

    if (recordingCountdown !== null) {
      clearRecordingCountdown();
      return;
    }

    if (isRecording) return;

    setCameraError(null);
    clearRecordingCountdown();

    let countdownValue = 5;
    setRecordingCountdown(countdownValue);

    countdownTimerRef.current = setInterval(() => {
      countdownValue -= 1;

      if (countdownValue <= 0) {
        clearRecordingCountdown();
        void startRecordingNow();
        return;
      }

      setRecordingCountdown(countdownValue);
    }, 1000);
  }, [clearRecordingCountdown, isRecording, recordingCountdown, startRecordingNow]);

  const stopRecording = useCallback(() => {
    clearRecordingCountdown();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    setIsRecording(false);
  }, [clearRecordingCountdown]);

  const uploadToCloud = useCallback(async () => {
    const blob = recordedBlobRef.current;
    if (!blob) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to save recordings to the cloud.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    setCloudUrl(null);

    try {
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      const fileName = `${user.id}/recording-${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from("teleprompter-recordings")
        .upload(fileName, blob, { contentType: blob.type, upsert: false });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from("teleprompter-recordings")
        .getPublicUrl(fileName);

      // Since bucket is private, generate a signed URL
      const { data: signedData, error: signedError } = await supabase.storage
        .from("teleprompter-recordings")
        .createSignedUrl(fileName, 60 * 60 * 24 * 7); // 7 days

      if (signedError) throw signedError;

      setCloudUrl(signedData.signedUrl);
      toast({ title: "Saved to cloud", description: "Recording uploaded successfully." });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast({ title: "Upload failed", description: msg, variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  }, [toast]);

  const correctEyeGaze = useCallback(async () => {
    if (!cloudUrl && !recordedBlobRef.current) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast({ title: "Sign in required", description: "Please sign in to use eye gaze correction.", variant: "destructive" });
      return;
    }

    setIsCorrectingGaze(true);
    setCorrectedVideoUrl(null);
    setGazeProgress(0);

    try {
      // If not yet uploaded to cloud, upload first
      let videoUrl = cloudUrl;
      if (!videoUrl) {
        await uploadToCloud();
        const blob = recordedBlobRef.current;
        if (!blob) throw new Error("No recording available");

        const ext = blob.type.includes("mp4") ? "mp4" : "webm";
        const fileName = `${session.user.id}/recording-${Date.now()}.${ext}`;

        const { error: upErr } = await supabase.storage
          .from("teleprompter-recordings")
          .upload(fileName, blob, { contentType: blob.type, upsert: false });
        if (upErr) throw upErr;

        const { data: signedData, error: signedErr } = await supabase.storage
          .from("teleprompter-recordings")
          .createSignedUrl(fileName, 60 * 60);
        if (signedErr) throw signedErr;
        videoUrl = signedData.signedUrl;
      }

      setGazeProgress(5);

      // Submit job (returns immediately with request_id)
      const { data: submitData, error: submitError } = await supabase.functions.invoke("eye-correct", {
        body: { video_url: videoUrl },
      });

      if (submitError) throw submitError;
      if (submitData?.error) throw new Error(submitData.error);
      if (!submitData?.request_id) throw new Error("Failed to start eye correction");

      setGazeProgress(10);

      // Poll for completion
      const requestId = submitData.request_id;
      const maxAttempts = 60; // ~5 minutes with 5s intervals
      for (let i = 0; i < maxAttempts; i++) {
        await new Promise((r) => setTimeout(r, 5000));

        // Ramp progress from 10 to 95
        setGazeProgress(Math.min(95, 10 + Math.round((i / maxAttempts) * 85)));

        const { data: pollData, error: pollError } = await supabase.functions.invoke("eye-correct", {
          body: { request_id: requestId },
        });

        if (pollError) throw pollError;

        if (pollData?.status === "completed" && pollData?.video?.url) {
          setGazeProgress(100);
          setCorrectedVideoUrl(pollData.video.url);
          toast({ title: "Eye gaze corrected!", description: "Your corrected video is ready to download." });
          return;
        }

        if (pollData?.status === "failed") {
          throw new Error(pollData?.error || "Eye correction failed on server");
        }
        // else still processing, continue polling
      }

      throw new Error("Eye correction timed out after 5 minutes");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Eye correction failed";
      toast({ title: "Eye correction failed", description: msg, variant: "destructive" });
    } finally {
      setIsCorrectingGaze(false);
      setGazeProgress(0);
    }
  }, [cloudUrl, toast, uploadToCloud]);

  const loadCloudRecordings = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to view cloud recordings.", variant: "destructive" });
      return;
    }
    setLoadingRecordings(true);
    try {
      const { data: files, error } = await supabase.storage
        .from("teleprompter-recordings")
        .list(user.id, { sortBy: { column: "created_at", order: "desc" } });
      if (error) throw error;
      if (!files || files.length === 0) {
        setCloudRecordings([]);
        setShowRecordings(true);
        return;
      }
      const recordings = await Promise.all(
        files
          .filter((f) => f.name.endsWith(".webm") || f.name.endsWith(".mp4"))
          .map(async (f) => {
            const { data } = await supabase.storage
              .from("teleprompter-recordings")
              .createSignedUrl(`${user.id}/${f.name}`, 60 * 60);
            return {
              name: f.name,
              signedUrl: data?.signedUrl || "",
              created: f.created_at || "",
            };
          })
      );
      setCloudRecordings(recordings.filter((r) => r.signedUrl));
      setShowRecordings(true);
    } catch (err) {
      toast({ title: "Failed to load recordings", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setLoadingRecordings(false);
    }
  }, [toast]);

  const deleteCloudRecording = useCallback(async (fileName: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    try {
      const { error } = await supabase.storage
        .from("teleprompter-recordings")
        .remove([`${user.id}/${fileName}`]);
      if (error) throw error;
      setCloudRecordings((prev) => prev.filter((r) => r.name !== fileName));
      toast({ title: "Recording deleted", description: `"${fileName}" removed from cloud.` });
    } catch (err) {
      toast({ title: "Delete failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    }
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
      const { error: moveErr } = await supabase.storage
        .from("teleprompter-recordings")
        .move(`${user.id}/${oldName}`, `${user.id}/${newFileName}`);
      if (moveErr) throw moveErr;
      setCloudRecordings((prev) =>
        prev.map((r) => r.name === oldName ? { ...r, name: newFileName } : r)
      );
      setEditingName(null);
      toast({ title: "Renamed", description: `"${newFileName}"` });
    } catch (err) {
      toast({ title: "Rename failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    }
  }, [toast]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) clearInterval(animFrameRef.current);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Re-align content when script/font changes
  useEffect(() => {
    stopScrolling();
    applyOffset(0);
  }, [script, fontSize, applyOffset, stopScrolling]);

  const resetScroll = useCallback(() => {
    stopScrolling();
    applyOffset(0);
  }, [applyOffset, stopScrolling]);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      stopScrolling();
      return;
    }
    startScrolling();
  }, [isPlaying, startScrolling, stopScrolling]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // Load stored scripts (file-based + localStorage)
  const loadStoredScripts = async () => {
    setLoadingScripts(true);
    try {
      const scriptFiles = [
        // General
        { name: "High-Ticket Offer (All Funnels)", path: "/scripts/high-ticket-offer-script.txt" },
        { name: "DODD 5 Systems VSL", path: "/scripts/dodd-5-systems-vsl-script.txt" },
        // Sacred Not Sinful
        { name: "Sacred Not Sinful — VSL", path: "/scripts/sacred-not-sinful-vsl-script.txt" },
        { name: "Sacred Not Sinful — OTM", path: "/scripts/sacred-not-sinful-otm-script.txt" },
        { name: "Sacred Not Sinful — Downsell", path: "/scripts/sacred-not-sinful-downsell-script.txt" },
        // Shattered Masks
        { name: "Shattered Masks — VSL", path: "/scripts/shattered-masks-vsl-script.txt" },
        { name: "Shattered Masks — OTM", path: "/scripts/shattered-masks-otm-script.txt" },
        { name: "Shattered Masks — Downsell", path: "/scripts/shattered-masks-downsell-script.txt" },
        // Focused Driven Lifestyles
        { name: "Focused Driven Lifestyles — VSL", path: "/scripts/focused-driven-lifestyles-vsl-script.txt" },
        { name: "Focused Driven Lifestyles — OTM", path: "/scripts/focused-driven-lifestyles-otm-script.txt" },
        { name: "Focused Driven Lifestyles — Downsell", path: "/scripts/focused-driven-lifestyles-downsell-script.txt" },
        // 7-Minute Success Journal
        { name: "7-Minute Success Journal — VSL", path: "/scripts/7-minute-success-journal-vsl-script.txt" },
        { name: "7-Minute Success Journal — OTM", path: "/scripts/7-minute-success-journal-otm-script.txt" },
        { name: "7-Minute Success Journal — Downsell", path: "/scripts/7-minute-success-journal-downsell-script.txt" },
        // Harmony in the Hustle
        { name: "Harmony in the Hustle — VSL", path: "/scripts/harmony-in-the-hustle-vsl-script.txt" },
        { name: "Harmony in the Hustle — OTM", path: "/scripts/harmony-in-the-hustle-otm-script.txt" },
        { name: "Harmony in the Hustle — Downsell", path: "/scripts/harmony-in-the-hustle-downsell-script.txt" },
        // Start & Grow
        { name: "Start & Grow — VSL", path: "/scripts/start-grow-vsl-script.txt" },
        { name: "Start & Grow — OTM", path: "/scripts/start-grow-otm-script.txt" },
        { name: "Start & Grow — Downsell", path: "/scripts/start-grow-downsell-script.txt" },
        // Focused Driven Agency
        { name: "Focused Driven Agency — VSL", path: "/scripts/focused-driven-agency-vsl-script.txt" },
        { name: "Focused Driven Agency — OTM", path: "/scripts/focused-driven-agency-otm-script.txt" },
        { name: "Focused Driven Agency — Downsell", path: "/scripts/focused-driven-agency-downsell-script.txt" },
        // Focused Driven Ad Blueprint
        { name: "Ad Blueprint — VSL", path: "/scripts/focused-driven-ad-blueprint-vsl-script.txt" },
        // FocusOS Capital Credit Funding
        { name: "Capital Credit & Funding — VSL", path: "/scripts/focusos-capital-credit-funding-vsl-script.txt" },
        // FOCUS Six Sigma
        { name: "FOCUS Six Sigma — VSL", path: "/scripts/focus-six-sigma-vsl-script.txt" },
        // Webinar Funnel
        { name: "Webinar Funnel — VSL", path: "/scripts/webinar-funnel-vsl-script.txt" },
        { name: "Webinar Funnel — OTM", path: "/scripts/webinar-funnel-otm-script.txt" },
        { name: "Webinar Funnel — Downsell", path: "/scripts/webinar-funnel-downsell-script.txt" },
        // Join Community
        { name: "Join Community — VSL", path: "/scripts/join-community-vsl-script.txt" },
        { name: "Join Community — OTM", path: "/scripts/join-community-otm-script.txt" },
        { name: "Join Community — Downsell", path: "/scripts/join-community-downsell-script.txt" },
        // Free Guide
        { name: "Free Guide — VSL", path: "/scripts/free-guide-vsl-script.txt" },
        { name: "Free Guide — OTM", path: "/scripts/free-guide-otm-script.txt" },
        { name: "Free Guide — Downsell", path: "/scripts/free-guide-downsell-script.txt" },
      ];
      const loaded: { name: string; content: string; isUserSaved: boolean }[] = [];
      for (const sf of scriptFiles) {
        try {
          const res = await fetch(sf.path);
          if (res.ok) {
            const text = await res.text();
            loaded.push({ name: sf.name, content: text, isUserSaved: false });
          }
        } catch {
          /* skip */
        }
      }

      // Load saved scripts from localStorage
      try {
        const saved = JSON.parse(localStorage.getItem("teleprompter-scripts") || "[]") as { name: string; content: string }[];
        loaded.push(...saved.map((s) => ({ ...s, isUserSaved: true })));
      } catch {
        /* skip */
      }

      setSavedScripts(loaded);
      setShowScriptPicker(true);
    } finally {
      setLoadingScripts(false);
    }
  };

  const saveScript = () => {
    const name = prompt("Script name:");
    if (!name?.trim()) return;

    try {
      const existing = JSON.parse(localStorage.getItem("teleprompter-scripts") || "[]") as { name: string; content: string }[];
      const updated = existing.filter((s) => s.name !== name.trim());
      updated.push({ name: name.trim(), content: script });
      localStorage.setItem("teleprompter-scripts", JSON.stringify(updated));
      toast({ title: "Script saved", description: `"${name.trim()}" saved successfully.` });
    } catch {
      toast({ title: "Save failed", description: "Could not save script.", variant: "destructive" });
    }
  };

  const deleteScript = (scriptName: string) => {
    try {
      const existing = JSON.parse(localStorage.getItem("teleprompter-scripts") || "[]") as { name: string; content: string }[];
      const updated = existing.filter((s) => s.name !== scriptName);
      localStorage.setItem("teleprompter-scripts", JSON.stringify(updated));
      setSavedScripts((prev) => prev.filter((s) => s.name !== scriptName));
      toast({ title: "Script deleted", description: `"${scriptName}" removed.` });
    } catch {
      /* skip */
    }
  };

  const pasteFromClipboard = async () => {
    try {
      setPasteError(null);
      const text = await navigator.clipboard.readText();
      if (text) {
        setScript(text);
        resetScroll();
      } else {
        setPasteError("Clipboard is empty.");
      }
    } catch {
      setPasteError("Clipboard access was blocked. Click in the script box and use Ctrl/Cmd+V.");
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        handlePlayPause();
      }
      if (e.code === "ArrowUp") {
        e.preventDefault();
        setSpeed((s) => Math.min(10, s + 1));
      }
      if (e.code === "ArrowDown") {
        e.preventDefault();
        setSpeed((s) => Math.max(1, s - 1));
      }
      if (e.code === "KeyR" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        resetScroll();
      }
      if (e.code === "KeyF" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handlePlayPause, resetScroll, toggleFullscreen]);

  return (
    <>
      <Helmet>
        <title>Teleprompter | CoachLyman</title>
        <meta name="description" content="Professional teleprompter with camera overlay for recording video scripts." />
      </Helmet>

      <div ref={containerRef} className="h-screen w-screen bg-black flex flex-col overflow-hidden relative">
        {/* Camera background — always mounted so refs are available */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover z-0"
          style={{
            opacity: cameraOn ? cameraOpacity / 100 : 0,
            transform: mirrorCamera ? "scaleX(-1)" : "none",
            display: cameraOn ? "block" : "none",
          }}
        />

        {cameraOn && (
          <div className="absolute top-4 right-4 z-20 w-56 h-32 rounded-lg overflow-hidden border border-border bg-card/80 shadow-xl">
            <video
              ref={previewVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: mirrorCamera ? "scaleX(-1)" : "none" }}
            />
            {isRecording && (
              <div className="absolute top-1 left-1 flex items-center gap-1 bg-red-600/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                <Circle className="w-2 h-2 fill-current animate-pulse" />
                REC {formatTime(recordingTime)}
              </div>
            )}
          </div>
        )}

        {/* Scrolling script overlay */}
        <div className="flex-1 relative z-10">
          {/* Guide line */}
          <div className="absolute top-1/3 left-0 right-0 h-px bg-red-500/40 z-20 pointer-events-none" />

          {recordingCountdown !== null && (
            <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center">
              <div className="rounded-full border border-border bg-background/80 text-foreground backdrop-blur-md h-28 w-28 flex items-center justify-center text-5xl font-bold shadow-2xl">
                {recordingCountdown}
              </div>
            </div>
          )}

          <div
            ref={scrollRef}
            className="absolute inset-0 overflow-y-auto px-8 md:px-16 lg:px-24 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div ref={contentRef} className="pt-[33vh] pb-[120vh]">
              <div
                className="text-center leading-relaxed font-semibold whitespace-pre-wrap max-w-4xl mx-auto"
                style={{
                  color: textColor,
                  fontSize: `${fontSize}px`,
                  lineHeight: 1.6,
                  textShadow: "0 2px 8px rgba(0,0,0,0.8), 0 0 40px rgba(0,0,0,0.5)",
                }}
              >
                {script}
              </div>
            </div>
          </div>
        </div>

        {/* Controls bar */}
        <div
          className={`fixed bottom-0 left-0 right-0 z-30 transition-all duration-300 ${
            showSettings ? "max-h-[420px] overflow-y-auto" : "max-h-12"
          }`}
        >
          {/* Toggle settings */}
          <button
            onClick={() => setShowSettings((s) => !s)}
            className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/60 hover:bg-black/80 text-white/70 hover:text-white rounded-t-lg px-4 py-1 text-xs flex items-center gap-1 backdrop-blur-sm transition-colors"
          >
            <Settings className="w-3 h-3" />
            {showSettings ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          </button>

          {showSettings && (
            <div className="bg-black/80 backdrop-blur-md border-t border-white/10 p-4 space-y-4">
              {/* Script input */}
              {!isPlaying && (
                <div className="flex gap-2">
                  <Textarea
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    placeholder="Paste your script here..."
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40 text-sm resize-none h-20"
                  />
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={pasteFromClipboard}
                      className="border-white/20 text-white hover:bg-white/10 text-xs"
                    >
                      <Clipboard className="w-3 h-3 mr-1" />
                      Paste
                    </Button>
                    <Select
                      onOpenChange={(open) => { if (open && savedScripts.length === 0) loadStoredScripts(); }}
                      onValueChange={(val) => {
                        const found = savedScripts.find((s) => s.name === val);
                        if (found) {
                          setScript(found.content);
                          resetScroll();
                          toast({ title: "Script loaded", description: `"${found.name}" loaded into teleprompter.` });
                        }
                      }}
                    >
                      <SelectTrigger className="w-[200px] bg-white/10 border-white/20 text-white text-xs h-8">
                        <FileText className="w-3 h-3 mr-1 shrink-0" />
                        <SelectValue placeholder="Load script..." />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-border">
                        {loadingScripts ? (
                          <div className="flex items-center justify-center py-3">
                            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                          </div>
                        ) : savedScripts.length === 0 ? (
                          <div className="px-3 py-2 text-xs text-muted-foreground">No scripts found</div>
                        ) : (
                          savedScripts.map((s) => (
                            <SelectItem key={s.name} value={s.name} className="text-xs">
                              {s.isUserSaved ? "📝" : "📄"} {s.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={saveScript}
                      disabled={!script.trim() || script === DEFAULT_SCRIPT}
                      className="border-green-400/40 text-green-400 hover:bg-green-400/10 text-xs"
                    >
                      <Save className="w-3 h-3 mr-1" />
                      Save
                    </Button>
                  </div>
                </div>
              )}

              {/* Main controls */}
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <Button
                  onClick={handlePlayPause}
                  size="sm"
                  className="bg-accent hover:bg-accent/80 text-white min-w-[100px]"
                >
                  {isPlaying ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
                  {isPlaying ? "Pause" : "Play"}
                </Button>

                {/* Manual scroll buttons */}
                <div className="flex flex-col gap-0.5">
                  <Button
                    onClick={() => nudgeScroll("up")}
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10 h-6 w-8 p-0"
                    title="Scroll up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => nudgeScroll("down")}
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10 h-6 w-8 p-0"
                    title="Scroll down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </div>

                <Button onClick={resetScroll} variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10">
                  <RotateCcw className="w-4 h-4" />
                </Button>

                <div className="flex items-center gap-2 text-white/70 text-xs">
                  <span>Speed</span>
                  <Slider
                    value={[speed]}
                    onValueChange={([v]) => setSpeed(v)}
                    min={1}
                    max={10}
                    step={1}
                    className="w-24"
                  />
                  <span className="w-4 text-center">{speed}</span>
                </div>

                <div className="flex items-center gap-2 text-white/70 text-xs">
                  <Type className="w-3 h-3" />
                  <Slider
                    value={[fontSize]}
                    onValueChange={([v]) => setFontSize(v)}
                    min={18}
                    max={72}
                    step={2}
                    className="w-24"
                  />
                  <span className="w-6 text-center">{fontSize}</span>
                </div>

                <div className="flex items-center gap-1.5 text-white/70 text-xs">
                  <span>Color</span>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border border-white/20 bg-transparent p-0"
                  />
                </div>

                <div className="h-6 w-px bg-white/20" />

                <Button
                  onClick={toggleCamera}
                  variant="outline"
                  size="sm"
                  className={`border-white/20 hover:bg-white/10 text-xs ${cameraOn ? "text-green-400 border-green-400/40" : "text-white"}`}
                >
                  {cameraOn ? <Camera className="w-4 h-4 mr-1" /> : <CameraOff className="w-4 h-4 mr-1" />}
                  {cameraOn ? "Cam On" : "Cam Off"}
                </Button>

                {cameraOn && (
                  <>
                    <Button
                      onClick={() => setMirrorCamera((m) => !m)}
                      variant="outline"
                      size="sm"
                      className={`border-white/20 hover:bg-white/10 text-xs ${mirrorCamera ? "text-accent" : "text-white"}`}
                    >
                      <FlipHorizontal className="w-4 h-4" />
                    </Button>
                    <div className="flex items-center gap-2 text-white/70 text-xs">
                      <span>Opacity</span>
                      <Slider
                        value={[cameraOpacity]}
                        onValueChange={([v]) => setCameraOpacity(v)}
                        min={10}
                        max={100}
                        step={5}
                        className="w-20"
                      />
                      <span className="w-6 text-center">{cameraOpacity}%</span>
                    </div>
                  </>
                )}

                <div className="h-6 w-px bg-white/20" />

                {/* Record button */}
                {cameraOn && (
                  <Button
                    onClick={isRecording ? stopRecording : beginRecordingCountdown}
                    size="sm"
                    className={`min-w-[132px] text-xs ${
                      isRecording
                        ? "bg-red-600 hover:bg-red-700 text-white animate-pulse"
                        : recordingCountdown !== null
                        ? "bg-muted text-foreground border border-border hover:bg-muted/80"
                        : "bg-red-500/80 hover:bg-red-500 text-white"
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="w-3 h-3 mr-1 fill-current" />
                        Stop {formatTime(recordingTime)}
                      </>
                    ) : recordingCountdown !== null ? (
                      <>
                        <Square className="w-3 h-3 mr-1" />
                        Start in 00:0{recordingCountdown}
                      </>
                    ) : (
                      <>
                        <Circle className="w-3 h-3 mr-1 fill-current" />
                        Record
                      </>
                    )}
                  </Button>
                )}

                {/* Download & Cloud save */}
                {recordedUrl && !isRecording && (
                  <>
                    <a href={recordedUrl} download={`recording-${Date.now()}.webm`}>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-green-400/40 text-green-400 hover:bg-green-400/10 text-xs"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </a>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isUploading || !!cloudUrl}
                      onClick={uploadToCloud}
                      className="border-accent/40 text-accent hover:bg-accent/10 text-xs"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                          Uploading…
                        </>
                      ) : cloudUrl ? (
                        <>
                          <Cloud className="w-3 h-3 mr-1" />
                          Saved ✓
                        </>
                      ) : (
                        <>
                          <Upload className="w-3 h-3 mr-1" />
                          Save to Cloud
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isCorrectingGaze || !!correctedVideoUrl}
                      onClick={correctEyeGaze}
                      className="border-purple-400/40 text-purple-400 hover:bg-purple-400/10 text-xs"
                    >
                      {isCorrectingGaze ? (
                        <>
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                          {gazeProgress}%
                        </>
                      ) : correctedVideoUrl ? (
                        <>
                          <Eye className="w-3 h-3 mr-1" />
                          Corrected ✓
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3 mr-1" />
                          Eye Correct
                        </>
                      )}
                    </Button>
                    {correctedVideoUrl && (
                      <a href={correctedVideoUrl} download={`corrected-${Date.now()}.mp4`} target="_blank" rel="noopener noreferrer">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-green-400/40 text-green-400 hover:bg-green-400/10 text-xs"
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Corrected Video
                        </Button>
                      </a>
                    )}
                  </>
                )}

                <div className="h-6 w-px bg-white/20" />

                <Button
                  onClick={loadCloudRecordings}
                  variant="outline"
                  size="sm"
                  disabled={loadingRecordings}
                  className="border-blue-400/40 text-blue-400 hover:bg-blue-400/10 text-xs"
                >
                  {loadingRecordings ? (
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                  ) : (
                    <Cloud className="w-3 h-3 mr-1" />
                  )}
                  My Recordings
                </Button>

                <Button
                  onClick={toggleFullscreen}
                  variant="outline"
                  size="sm"
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </Button>
              </div>

              {/* Cloud recordings panel */}
              {showRecordings && (
                <div className="bg-white/5 rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-white/80 text-xs font-semibold flex items-center gap-1">
                      <Cloud className="w-3 h-3" /> Cloud Recordings
                    </h3>
                    <Button variant="ghost" size="sm" onClick={() => { setShowRecordings(false); setPlayingRecording(null); }} className="text-white/50 text-xs h-6 px-2">Close</Button>
                  </div>
                  {cloudRecordings.length === 0 ? (
                    <p className="text-white/40 text-xs text-center py-2">No recordings found.</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {cloudRecordings.map((rec) => (
                        <div key={rec.name} className="flex items-center gap-2 bg-white/5 rounded-md p-2">
                          <div className="flex-1 min-w-0">
                            {editingName === rec.name ? (
                              <div className="flex items-center gap-1">
                                <Input
                                  value={newName}
                                  onChange={(e) => setNewName(e.target.value)}
                                  onKeyDown={(e) => { if (e.key === "Enter") renameCloudRecording(rec.name, newName); if (e.key === "Escape") setEditingName(null); }}
                                  className="h-6 text-xs bg-white/10 border-white/20 text-white px-1"
                                  autoFocus
                                />
                                <button onClick={() => renameCloudRecording(rec.name, newName)} className="text-green-400 hover:text-green-300 p-0.5">
                                  <Check className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <p className="text-white/70 text-xs truncate">{rec.name}</p>
                            )}
                            {rec.created && (
                              <p className="text-white/30 text-[10px]">{new Date(rec.created).toLocaleString()}</p>
                            )}
                          </div>
                          {editingName !== rec.name && (
                            <button
                              onClick={() => { setEditingName(rec.name); setNewName(rec.name.replace(/\.[^.]+$/, "")); }}
                              className="text-white/40 hover:text-white/70 p-1 transition-colors"
                              title="Rename"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPlayingRecording(playingRecording === rec.signedUrl ? null : rec.signedUrl)}
                            className="border-white/20 text-white hover:bg-white/10 text-[10px] h-6 px-2"
                          >
                            {playingRecording === rec.signedUrl ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          </Button>
                          <a href={rec.signedUrl} download={rec.name} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline" className="border-green-400/40 text-green-400 hover:bg-green-400/10 text-[10px] h-6 px-2">
                              <Download className="w-3 h-3" />
                            </Button>
                          </a>
                          <button
                            onClick={() => deleteCloudRecording(rec.name)}
                            className="text-red-400/60 hover:text-red-400 hover:bg-red-400/10 rounded p-1 transition-colors"
                            title={`Delete "${rec.name}"`}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {playingRecording && (
                    <video src={playingRecording} controls autoPlay className="w-full max-h-40 rounded-md mt-2" />
                  )}
                </div>
              )}

              {(pasteError || cameraError) && (
                <p className="text-red-300 text-[11px] text-center">
                  {pasteError || cameraError}
                </p>
              )}

              {/* Keyboard shortcuts hint */}
              <p className="text-white/30 text-[10px] text-center">
                Space: Play/Pause · ↑↓: Speed · R: Reset · F: Fullscreen
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Teleprompter;
