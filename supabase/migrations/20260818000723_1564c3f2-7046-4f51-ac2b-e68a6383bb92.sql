CREATE TABLE public.pos_thumbnail_tests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  project_id UUID NOT NULL REFERENCES public.pos_projects(id) ON DELETE CASCADE,
  label TEXT,
  variant_a_id UUID REFERENCES public.pos_thumbnails(id) ON DELETE SET NULL,
  variant_b_id UUID REFERENCES public.pos_thumbnails(id) ON DELETE SET NULL,
  variant_a_path TEXT NOT NULL,
  variant_b_path TEXT NOT NULL,
  a_started_at TIMESTAMPTZ,
  a_ended_at TIMESTAMPTZ,
  b_started_at TIMESTAMPTZ,
  b_ended_at TIMESTAMPTZ,
  a_impressions INTEGER NOT NULL DEFAULT 0,
  a_clicks INTEGER NOT NULL DEFAULT 0,
  b_impressions INTEGER NOT NULL DEFAULT 0,
  b_clicks INTEGER NOT NULL DEFAULT 0,
  winner TEXT,
  status TEXT NOT NULL DEFAULT 'running',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_thumbnail_tests TO authenticated;
GRANT ALL ON public.pos_thumbnail_tests TO service_role;

ALTER TABLE public.pos_thumbnail_tests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own thumbnail tests"
ON public.pos_thumbnail_tests
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_pos_thumbnail_tests_updated_at
BEFORE UPDATE ON public.pos_thumbnail_tests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();