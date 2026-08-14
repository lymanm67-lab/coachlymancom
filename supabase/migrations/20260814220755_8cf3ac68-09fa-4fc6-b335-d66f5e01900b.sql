ALTER TABLE public.pos_projects
  ADD COLUMN IF NOT EXISTS intro_overlap_seconds numeric NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS outro_overlap_seconds numeric NOT NULL DEFAULT 4,
  ADD COLUMN IF NOT EXISTS music_fade_seconds numeric NOT NULL DEFAULT 2;