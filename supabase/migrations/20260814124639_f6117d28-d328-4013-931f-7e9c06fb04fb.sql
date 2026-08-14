-- BRANDS
CREATE TABLE public.pos_brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  brand_name TEXT NOT NULL,
  show_name TEXT,
  description TEXT,
  audience TEXT,
  voice TEXT,
  topics TEXT,
  avoid TEXT,
  website TEXT,
  default_cta TEXT,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#0B1220',
  secondary_color TEXT DEFAULT '#F5A524',
  default_intro_url TEXT,
  default_outro_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_brands TO authenticated;
GRANT ALL ON public.pos_brands TO service_role;
ALTER TABLE public.pos_brands ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own brands" ON public.pos_brands FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- PROJECTS
CREATE TABLE public.pos_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  brand_id UUID REFERENCES public.pos_brands(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'Untitled Episode',
  description TEXT,
  status TEXT NOT NULL DEFAULT 'uploading',
  transcript_status TEXT NOT NULL DEFAULT 'pending',
  duration NUMERIC,
  media_path TEXT,
  media_name TEXT,
  media_size BIGINT,
  media_type TEXT,
  thumbnail_url TEXT,
  guest_name TEXT,
  guest_title TEXT,
  guest_org TEXT,
  guest_email TEXT,
  guest_website TEXT,
  guest_bio TEXT,
  guest_headshot_url TEXT,
  notes TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_projects TO authenticated;
GRANT ALL ON public.pos_projects TO service_role;
ALTER TABLE public.pos_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own projects" ON public.pos_projects FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE INDEX pos_projects_user_idx ON public.pos_projects(user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.pos_owns_project(_project_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.pos_projects p WHERE p.id = _project_id AND p.user_id = auth.uid())
$$;

-- SPEAKERS
CREATE TABLE public.pos_speakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.pos_projects(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_speakers TO authenticated;
GRANT ALL ON public.pos_speakers TO service_role;
ALTER TABLE public.pos_speakers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own speakers" ON public.pos_speakers FOR ALL TO authenticated
  USING (public.pos_owns_project(project_id)) WITH CHECK (public.pos_owns_project(project_id));

-- TRANSCRIPT SEGMENTS
CREATE TABLE public.pos_transcript_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.pos_projects(id) ON DELETE CASCADE,
  speaker_id UUID REFERENCES public.pos_speakers(id) ON DELETE SET NULL,
  seq INTEGER NOT NULL DEFAULT 0,
  start_time NUMERIC NOT NULL DEFAULT 0,
  end_time NUMERIC NOT NULL DEFAULT 0,
  text TEXT NOT NULL DEFAULT '',
  edited_text TEXT,
  removed BOOLEAN NOT NULL DEFAULT false,
  highlighted BOOLEAN NOT NULL DEFAULT false,
  confidence NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_transcript_segments TO authenticated;
GRANT ALL ON public.pos_transcript_segments TO service_role;
ALTER TABLE public.pos_transcript_segments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own segments" ON public.pos_transcript_segments FOR ALL TO authenticated
  USING (public.pos_owns_project(project_id)) WITH CHECK (public.pos_owns_project(project_id));
CREATE INDEX pos_segments_project_idx ON public.pos_transcript_segments(project_id, seq);

-- EDIT DECISIONS
CREATE TABLE public.pos_edit_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.pos_projects(id) ON DELETE CASCADE,
  start_time NUMERIC NOT NULL,
  end_time NUMERIC NOT NULL,
  action TEXT NOT NULL DEFAULT 'keep',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_edit_decisions TO authenticated;
GRANT ALL ON public.pos_edit_decisions TO service_role;
ALTER TABLE public.pos_edit_decisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own decisions" ON public.pos_edit_decisions FOR ALL TO authenticated
  USING (public.pos_owns_project(project_id)) WITH CHECK (public.pos_owns_project(project_id));

-- GENERATED CONTENT
CREATE TABLE public.pos_generated_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.pos_projects(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_generated_content TO authenticated;
GRANT ALL ON public.pos_generated_content TO service_role;
ALTER TABLE public.pos_generated_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own generated content" ON public.pos_generated_content FOR ALL TO authenticated
  USING (public.pos_owns_project(project_id)) WITH CHECK (public.pos_owns_project(project_id));
CREATE UNIQUE INDEX pos_generated_unique ON public.pos_generated_content(project_id, content_type);

-- EXPORTS
CREATE TABLE public.pos_exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.pos_projects(id) ON DELETE CASCADE,
  export_type TEXT NOT NULL,
  format TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  progress INTEGER NOT NULL DEFAULT 0,
  edl JSONB NOT NULL DEFAULT '[]'::jsonb,
  options JSONB NOT NULL DEFAULT '{}'::jsonb,
  output_url TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_exports TO authenticated;
GRANT ALL ON public.pos_exports TO service_role;
ALTER TABLE public.pos_exports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own exports" ON public.pos_exports FOR ALL TO authenticated
  USING (public.pos_owns_project(project_id)) WITH CHECK (public.pos_owns_project(project_id));

CREATE TRIGGER pos_brands_updated BEFORE UPDATE ON public.pos_brands
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER pos_projects_updated BEFORE UPDATE ON public.pos_projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER pos_generated_updated BEFORE UPDATE ON public.pos_generated_content
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER pos_exports_updated BEFORE UPDATE ON public.pos_exports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- STORAGE policies (bucket already created)
CREATE POLICY "podcastos own media read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'podcastos-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "podcastos own media insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'podcastos-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "podcastos own media update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'podcastos-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "podcastos own media delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'podcastos-media' AND (storage.foldername(name))[1] = auth.uid()::text);