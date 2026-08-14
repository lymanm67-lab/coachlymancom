ALTER TABLE public.pos_projects
  ADD COLUMN IF NOT EXISTS audio_path text,
  ADD COLUMN IF NOT EXISTS audio_name text,
  ADD COLUMN IF NOT EXISTS audio_size bigint,
  ADD COLUMN IF NOT EXISTS audio_type text;