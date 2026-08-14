ALTER TABLE public.pos_projects
  ADD COLUMN IF NOT EXISTS normalize_loudness boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS loudness_target_lufs numeric NOT NULL DEFAULT -16,
  ADD COLUMN IF NOT EXISTS music_target_lufs numeric NOT NULL DEFAULT -18;