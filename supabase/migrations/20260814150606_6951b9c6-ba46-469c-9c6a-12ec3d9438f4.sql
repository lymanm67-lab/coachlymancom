CREATE TABLE public.pos_tracks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.pos_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('mic','camera','screen','system','guest')),
  label TEXT,
  storage_path TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  duration NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX pos_tracks_project_id_idx ON public.pos_tracks(project_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_tracks TO authenticated;
GRANT ALL ON public.pos_tracks TO service_role;

ALTER TABLE public.pos_tracks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own recording tracks"
ON public.pos_tracks FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);