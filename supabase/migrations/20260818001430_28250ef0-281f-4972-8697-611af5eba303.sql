ALTER TABLE public.pos_thumbnail_tests
  ADD COLUMN IF NOT EXISTS video_id text,
  ADD COLUMN IF NOT EXISTS a_start date,
  ADD COLUMN IF NOT EXISTS a_end date,
  ADD COLUMN IF NOT EXISTS b_start date,
  ADD COLUMN IF NOT EXISTS b_end date,
  ADD COLUMN IF NOT EXISTS last_synced_at timestamptz;