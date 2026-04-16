import { useState, useRef, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export function useTeleprompterCamera() {
  const { toast } = useToast();
  const [cameraOn, setCameraOn] = useState(false);
  const [mirrorCamera, setMirrorCamera] = useState(true);
  const [cameraOpacity, setCameraOpacity] = useState(60);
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

  const videoRef = useRef<HTMLVideoElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordedBlobRef = useRef<Blob | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearRecordingCountdown = useCallback(() => {
    if (countdownTimerRef.current) { clearInterval(countdownTimerRef.current); countdownTimerRef.current = null; }
    setRecordingCountdown(null);
  }, []);

  const toggleCamera = async () => {
    if (cameraOn) {
      clearRecordingCountdown();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") mediaRecorderRef.current.stop();
      if (recordingTimerRef.current) { clearInterval(recordingTimerRef.current); recordingTimerRef.current = null; }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      if (previewVideoRef.current) previewVideoRef.current.srcObject = null;
      setCameraOn(false); setIsRecording(false); setCameraError(null);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) { setCameraError("Camera is not supported in this browser context."); return; }
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 1280, height: 720 }, audio: false });
      streamRef.current = stream; setCameraOn(true);
      requestAnimationFrame(() => {
        if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play().catch(() => null); }
        if (previewVideoRef.current) { previewVideoRef.current.srcObject = stream; previewVideoRef.current.play().catch(() => null); }
      });
    } catch (err) {
      const msg = err instanceof Error && err.name === "NotAllowedError"
        ? "Camera permission denied. Please allow camera access in your browser settings."
        : "Camera is not available in this context. Try opening the published URL directly.";
      setCameraError(msg);
    }
  };

  const startRecordingNow = useCallback(async () => {
    if (!streamRef.current) { setCameraError("Turn on the camera first before recording."); return; }
    try {
      let combinedStream = streamRef.current;
      let audioStream: MediaStream | null = null;
      try { audioStream = await navigator.mediaDevices.getUserMedia({ audio: true }); const tracks = [...streamRef.current.getVideoTracks(), ...audioStream.getAudioTracks()]; combinedStream = new MediaStream(tracks); } catch { /* no audio */ }
      recordedChunksRef.current = []; setRecordedUrl(null); setRecordingTime(0); setRecordingCountdown(null);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : MediaRecorder.isTypeSupported("video/webm") ? "video/webm" : "video/mp4";
      const recorder = new MediaRecorder(combinedStream, { mimeType });
      recorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        setRecordedUrl(URL.createObjectURL(blob)); recordedBlobRef.current = blob; setCloudUrl(null); setIsRecording(false);
        if (recordingTimerRef.current) { clearInterval(recordingTimerRef.current); recordingTimerRef.current = null; }
        audioStream?.getTracks().forEach((track) => track.stop());
      };
      recorder.start(1000); mediaRecorderRef.current = recorder; setIsRecording(true);
      recordingTimerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    } catch { setCameraError("Recording is not supported in this browser."); }
  }, []);

  const beginRecordingCountdown = useCallback(() => {
    if (!streamRef.current) { setCameraError("Turn on the camera first before recording."); return; }
    if (recordingCountdown !== null) { clearRecordingCountdown(); return; }
    if (isRecording) return;
    setCameraError(null); clearRecordingCountdown();
    let countdownValue = 5; setRecordingCountdown(countdownValue);
    countdownTimerRef.current = setInterval(() => {
      countdownValue -= 1;
      if (countdownValue <= 0) { clearRecordingCountdown(); void startRecordingNow(); return; }
      setRecordingCountdown(countdownValue);
    }, 1000);
  }, [clearRecordingCountdown, isRecording, recordingCountdown, startRecordingNow]);

  const stopRecording = useCallback(() => {
    clearRecordingCountdown();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") mediaRecorderRef.current.stop();
    if (recordingTimerRef.current) { clearInterval(recordingTimerRef.current); recordingTimerRef.current = null; }
    setIsRecording(false);
  }, [clearRecordingCountdown]);

  const uploadToCloud = useCallback(async () => {
    const blob = recordedBlobRef.current; if (!blob) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast({ title: "Sign in required", description: "Please sign in to save recordings to the cloud.", variant: "destructive" }); return; }
    setIsUploading(true); setCloudUrl(null);
    try {
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      const fileName = `${user.id}/recording-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("teleprompter-recordings").upload(fileName, blob, { contentType: blob.type, upsert: false });
      if (error) throw error;
      const { data: signedData, error: signedError } = await supabase.storage.from("teleprompter-recordings").createSignedUrl(fileName, 60 * 60 * 24 * 7);
      if (signedError) throw signedError;
      setCloudUrl(signedData.signedUrl);
      toast({ title: "Saved to cloud", description: "Recording uploaded successfully." });
    } catch (err) { toast({ title: "Upload failed", description: err instanceof Error ? err.message : "Upload failed", variant: "destructive" }); }
    finally { setIsUploading(false); }
  }, [toast]);

  const correctEyeGaze = useCallback(async () => {
    if (!cloudUrl && !recordedBlobRef.current) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { toast({ title: "Sign in required", variant: "destructive" }); return; }
    setIsCorrectingGaze(true); setCorrectedVideoUrl(null); setGazeProgress(0);
    try {
      let videoUrl = cloudUrl;
      if (!videoUrl) {
        await uploadToCloud();
        const blob = recordedBlobRef.current; if (!blob) throw new Error("No recording available");
        const ext = blob.type.includes("mp4") ? "mp4" : "webm";
        const fileName = `${session.user.id}/recording-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("teleprompter-recordings").upload(fileName, blob, { contentType: blob.type, upsert: false });
        if (upErr) throw upErr;
        const { data: signedData, error: signedErr } = await supabase.storage.from("teleprompter-recordings").createSignedUrl(fileName, 60 * 60);
        if (signedErr) throw signedErr;
        videoUrl = signedData.signedUrl;
      }
      setGazeProgress(5);
      const { data: submitData, error: submitError } = await supabase.functions.invoke("eye-correct", { body: { video_url: videoUrl } });
      if (submitError) throw submitError; if (submitData?.error) throw new Error(submitData.error);
      if (!submitData?.request_id) throw new Error("Failed to start eye correction");
      setGazeProgress(10);
      const requestId = submitData.request_id;
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => setTimeout(r, 5000));
        setGazeProgress(Math.min(95, 10 + Math.round((i / 60) * 85)));
        const { data: pollData, error: pollError } = await supabase.functions.invoke("eye-correct", { body: { request_id: requestId } });
        if (pollError) throw pollError;
        if (pollData?.status === "completed" && pollData?.video?.url) { setGazeProgress(100); setCorrectedVideoUrl(pollData.video.url); toast({ title: "Eye gaze corrected!" }); return; }
        if (pollData?.status === "failed") throw new Error(pollData?.error || "Eye correction failed");
      }
      throw new Error("Eye correction timed out after 5 minutes");
    } catch (err) { toast({ title: "Eye correction failed", description: err instanceof Error ? err.message : "Failed", variant: "destructive" }); }
    finally { setIsCorrectingGaze(false); setGazeProgress(0); }
  }, [cloudUrl, toast, uploadToCloud]);

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") mediaRecorderRef.current.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return {
    cameraOn, mirrorCamera, setMirrorCamera, cameraOpacity, setCameraOpacity, cameraError,
    isRecording, recordedUrl, recordingTime, recordingCountdown,
    isUploading, cloudUrl, isCorrectingGaze, correctedVideoUrl, gazeProgress,
    videoRef, previewVideoRef,
    toggleCamera, beginRecordingCountdown, stopRecording, uploadToCloud, correctEyeGaze, formatTime,
  };
}
