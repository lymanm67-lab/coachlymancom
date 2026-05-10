
CREATE TABLE public.viral_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  platform TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  pillar TEXT NOT NULL DEFAULT 'general',
  uses_count INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.viral_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read templates" ON public.viral_templates
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage templates" ON public.viral_templates
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_viral_templates_updated_at
  BEFORE UPDATE ON public.viral_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_viral_templates_platform ON public.viral_templates(platform);
CREATE INDEX idx_viral_templates_category ON public.viral_templates(category);

CREATE TABLE public.viral_coach_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  platform TEXT NOT NULL,
  goal TEXT NOT NULL,
  input_script TEXT,
  input_thumbnail_url TEXT,
  input_video_url TEXT,
  result JSONB NOT NULL,
  cache_hit BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.viral_coach_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own coach runs" ON public.viral_coach_runs
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own coach runs" ON public.viral_coach_runs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own coach runs" ON public.viral_coach_runs
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins see all coach runs" ON public.viral_coach_runs
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE INDEX idx_viral_coach_runs_user ON public.viral_coach_runs(user_id, created_at DESC);
