ALTER TABLE public.pos_projects
  ADD COLUMN IF NOT EXISTS cold_open_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS cold_open_start numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cold_open_end numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cold_open_gap_seconds numeric NOT NULL DEFAULT 0.6,
  ADD COLUMN IF NOT EXISTS intro_trim_seconds numeric NOT NULL DEFAULT 0;