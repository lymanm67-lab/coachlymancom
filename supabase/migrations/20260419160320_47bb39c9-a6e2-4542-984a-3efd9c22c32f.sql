-- Saved opportunity videos library
CREATE TABLE public.yt_opportunity_library (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  video_id TEXT NOT NULL,
  profile TEXT NOT NULL DEFAULT 'sacred_greeks',
  title TEXT NOT NULL,
  channel TEXT,
  thumbnail TEXT,
  url TEXT,
  published_at TIMESTAMPTZ,
  views INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  emotional_score INTEGER,
  audience_score INTEGER,
  response_score INTEGER,
  priority NUMERIC,
  priority_label TEXT,
  segment TEXT,
  response_format TEXT,
  why_it_matters TEXT,
  suggested_angle TEXT,
  auto_triggers TEXT[],
  high_alert BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, video_id)
);

ALTER TABLE public.yt_opportunity_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own saved opportunities"
ON public.yt_opportunity_library FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users save own opportunities"
ON public.yt_opportunity_library FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own saved opportunities"
ON public.yt_opportunity_library FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users delete own saved opportunities"
ON public.yt_opportunity_library FOR DELETE
USING (auth.uid() = user_id);

CREATE TRIGGER update_yt_opportunity_library_updated_at
BEFORE UPDATE ON public.yt_opportunity_library
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_yt_opp_lib_user ON public.yt_opportunity_library(user_id, created_at DESC);