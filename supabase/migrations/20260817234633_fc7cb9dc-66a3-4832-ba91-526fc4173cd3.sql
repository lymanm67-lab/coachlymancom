CREATE TABLE public.pos_thumbnails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id uuid NOT NULL,
  path text NOT NULL,
  style text,
  overlay_text text,
  notes text,
  score integer,
  reason text,
  tips jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_selected boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX pos_thumbnails_project_idx ON public.pos_thumbnails (project_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_thumbnails TO authenticated;
GRANT ALL ON public.pos_thumbnails TO service_role;

ALTER TABLE public.pos_thumbnails ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own saved thumbnails"
ON public.pos_thumbnails FOR ALL TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);