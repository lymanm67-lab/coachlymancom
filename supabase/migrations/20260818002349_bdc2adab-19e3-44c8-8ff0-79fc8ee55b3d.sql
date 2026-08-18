ALTER TABLE public.pos_thumbnail_tests
  ADD COLUMN IF NOT EXISTS a_go_live_at timestamptz,
  ADD COLUMN IF NOT EXISTS b_go_live_at timestamptz,
  ADD COLUMN IF NOT EXISTS test_ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS auto_rollover boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS live_variant text,
  ADD COLUMN IF NOT EXISTS schedule_status text,
  ADD COLUMN IF NOT EXISTS rollover_applied_at timestamptz;