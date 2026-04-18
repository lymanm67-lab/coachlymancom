CREATE TABLE public.audience_personas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  niche TEXT,
  offer_type TEXT,
  source_url TEXT,
  demographics JSONB NOT NULL DEFAULT '{}'::jsonb,
  psychographics JSONB NOT NULL DEFAULT '{}'::jsonb,
  socialgraphics JSONB NOT NULL DEFAULT '{}'::jsonb,
  pain_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  fears JSONB NOT NULL DEFAULT '[]'::jsonb,
  aspirations JSONB NOT NULL DEFAULT '[]'::jsonb,
  buying_triggers JSONB NOT NULL DEFAULT '[]'::jsonb,
  search_behavior JSONB NOT NULL DEFAULT '{}'::jsonb,
  content_consumption JSONB NOT NULL DEFAULT '{}'::jsonb,
  trusted_sources JSONB NOT NULL DEFAULT '{}'::jsonb,
  ai_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.audience_personas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own personas" ON public.audience_personas FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own personas" ON public.audience_personas FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own personas" ON public.audience_personas FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own personas" ON public.audience_personas FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_audience_personas_updated_at
BEFORE UPDATE ON public.audience_personas
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_audience_personas_user ON public.audience_personas(user_id, updated_at DESC);