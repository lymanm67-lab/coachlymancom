# render-worker: external FFmpeg worker for PodcastOS

- PodcastOS render worker asks for work with one combined `claim_next` call (render jobs, YouTube imports, voice tracks) and doubles its wait while idle up to MAX_IDLE_SECONDS; keep render-worker/render.mjs and public/worker/render.mjs identical, and keep the single-queue claim actions for older worker builds, so an empty queue costs few function calls.
