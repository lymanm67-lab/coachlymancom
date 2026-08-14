/**
 * Browser multitrack recorder for PodcastOS Studio.
 *
 * Captures up to three independent tracks in one session:
 *  - mic    : audio only (used for transcription, cleanup, and audio exports)
 *  - camera : webcam video muxed with mic audio
 *  - screen : screen share video muxed with mic audio
 *
 * Every source gets its own MediaRecorder so tracks stay separate on disk.
 */

export type PosTrackKind = "mic" | "camera" | "screen";

export interface RecordedTrack {
  kind: PosTrackKind;
  blob: Blob;
  mimeType: string;
  url: string;
  size: number;
}

export interface RecorderSources {
  mic: boolean;
  camera: boolean;
  screen: boolean;
}

const AUDIO_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
const VIDEO_CANDIDATES = [
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
  "video/mp4",
];

function pickMime(candidates: string[]) {
  if (typeof MediaRecorder === "undefined") return "";
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

export function extensionFor(mimeType: string) {
  if (mimeType.includes("mp4")) return "mp4";
  if (mimeType.startsWith("audio")) return "webm";
  return "webm";
}

export function recorderSupported() {
  return (
    typeof MediaRecorder !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}

interface Lane {
  kind: PosTrackKind;
  recorder: MediaRecorder;
  chunks: Blob[];
  mimeType: string;
}

export class MultiTrackRecorder {
  private lanes: Lane[] = [];
  private streams: MediaStream[] = [];
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private cameraStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;

  /** Requests permissions and returns preview streams for the UI. */
  async prepare(sources: RecorderSources, micDeviceId?: string, cameraDeviceId?: string) {
    if (!recorderSupported()) throw new Error("This browser does not support recording.");
    if (!sources.mic && !sources.camera && !sources.screen) {
      throw new Error("Pick at least one source to record.");
    }

    if (sources.mic || sources.camera) {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: micDeviceId ? { exact: micDeviceId } : undefined,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      this.streams.push(this.micStream);
      this.audioCtx = new AudioContext();
      const src = this.audioCtx.createMediaStreamSource(this.micStream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 1024;
      src.connect(this.analyser);
    }

    if (sources.camera) {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: cameraDeviceId ? { exact: cameraDeviceId } : undefined,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 },
        },
      });
      this.streams.push(this.cameraStream);
    }

    if (sources.screen) {
      this.screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30 } },
        audio: false,
      });
      this.streams.push(this.screenStream);
    }

    return {
      micStream: this.micStream,
      cameraStream: this.cameraStream,
      screenStream: this.screenStream,
    };
  }

  /** Current mic input level, 0 to 1. */
  level() {
    if (!this.analyser) return 0;
    const buf = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(buf);
    let peak = 0;
    for (const v of buf) peak = Math.max(peak, Math.abs(v - 128) / 128);
    return peak;
  }

  private addLane(kind: PosTrackKind, stream: MediaStream, mimeType: string) {
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const lane: Lane = { kind, recorder, chunks: [], mimeType: mimeType || recorder.mimeType };
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) lane.chunks.push(e.data);
    };
    this.lanes.push(lane);
    // 2 second slices keep memory predictable on long sessions.
    recorder.start(2000);
  }

  start(sources: RecorderSources) {
    const audioMime = pickMime(AUDIO_CANDIDATES);
    const videoMime = pickMime(VIDEO_CANDIDATES);
    const micTrack = this.micStream?.getAudioTracks()[0];

    if (sources.mic && this.micStream) {
      this.addLane("mic", new MediaStream(this.micStream.getAudioTracks()), audioMime);
    }
    if (sources.camera && this.cameraStream) {
      const tracks = [...this.cameraStream.getVideoTracks()];
      if (micTrack) tracks.push(micTrack);
      this.addLane("camera", new MediaStream(tracks), videoMime);
    }
    if (sources.screen && this.screenStream) {
      const tracks = [...this.screenStream.getVideoTracks()];
      if (micTrack) tracks.push(micTrack);
      this.addLane("screen", new MediaStream(tracks), videoMime);
    }
  }

  pause() {
    this.lanes.forEach((l) => l.recorder.state === "recording" && l.recorder.pause());
  }

  resume() {
    this.lanes.forEach((l) => l.recorder.state === "paused" && l.recorder.resume());
  }

  /** Stops every lane and returns the finished tracks. */
  stop(): Promise<RecordedTrack[]> {
    const done = this.lanes.map(
      (lane) =>
        new Promise<RecordedTrack>((resolve) => {
          lane.recorder.onstop = () => {
            const blob = new Blob(lane.chunks, { type: lane.mimeType });
            resolve({
              kind: lane.kind,
              blob,
              mimeType: lane.mimeType,
              url: URL.createObjectURL(blob),
              size: blob.size,
            });
          };
          if (lane.recorder.state === "inactive") lane.recorder.onstop?.(new Event("stop"));
          else lane.recorder.stop();
        }),
    );
    return Promise.all(done).then((tracks) => {
      this.release();
      return tracks;
    });
  }

  /** Stops all hardware and closes the audio graph. */
  release() {
    this.streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
    this.streams = [];
    this.lanes = [];
    this.micStream = null;
    this.cameraStream = null;
    this.screenStream = null;
    this.analyser = null;
    void this.audioCtx?.close().catch(() => undefined);
    this.audioCtx = null;
  }
}

/** Reads a recorded blob's duration in seconds. */
export function readBlobDuration(blob: Blob, isVideo: boolean): Promise<number | null> {
  return new Promise((resolve) => {
    const el = document.createElement(isVideo ? "video" : "audio");
    const url = URL.createObjectURL(blob);
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      const d = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : null;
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
