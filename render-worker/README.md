# PodcastOS Render Worker

Renders PodcastOS Studio video cuts with FFmpeg outside the app: cuts the edit
decision list, cleans the audio, and optionally denoises, sharpens, and upscales
the picture to 1080p, 1440p, or 4K.

## What it does

1. Polls the backend for the oldest queued `video`, `audio`, or `clip` export.
2. Downloads the source recording with a short-lived signed URL.
3. Cuts and concatenates every kept range in one FFmpeg pass.
4. Audio: noise reduction (`afftdn`), voice EQ, gentle compression, loudness
   normalization to -16 LUFS.
5. Video: `hqdn3d` denoise, Lanczos upscale to the chosen height, `unsharp`
   sharpening, H.264 CRF 18-20 with `+faststart`.
6. Uploads the result to private storage and marks the job complete. Progress
   shows live in the Export tab.

Jobs that die mid-render are re-queued automatically after 30 minutes and
retried up to three times.

## Run it

Requires Node 20+ and `ffmpeg` on PATH.

```bash
cd render-worker
export SUPABASE_URL="https://<your-project-ref>.supabase.co"
export POS_RENDER_WORKER_TOKEN="<the token stored in your backend secrets>"
npm start
```

Docker:

```bash
docker build -t podcastos-worker .
docker run -d --restart=always \
  -e SUPABASE_URL="https://<your-project-ref>.supabase.co" \
  -e POS_RENDER_WORKER_TOKEN="<token>" \
  podcastos-worker
```

Any always-on box works: a home machine, a small VPS, Fly.io, Railway, or
Render. Video rendering is CPU heavy, so give it at least 2 vCPU. You can run
several workers at once; job leasing prevents double work.

## Environment

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `SUPABASE_URL` | yes | | Backend URL |
| `POS_RENDER_WORKER_TOKEN` | yes | | Shared secret, must match backend |
| `WORKER_ID` | no | `worker-<hostname>` | Label on claimed jobs |
| `POLL_SECONDS` | no | `15` | First idle check interval |
| `MAX_IDLE_SECONDS` | no | `120` | Longest wait between checks while nothing is queued (waits double up to this) |
| `WORK_DIR` | no | system temp | Scratch space for large files |
