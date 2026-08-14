ALTER TABLE public.pos_exports
  ADD COLUMN IF NOT EXISTS worker_id TEXT,
  ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS pos_exports_queue_idx
  ON public.pos_exports (status, created_at)
  WHERE status IN ('queued', 'processing');