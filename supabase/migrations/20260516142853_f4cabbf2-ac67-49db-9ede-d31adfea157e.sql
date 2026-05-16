
CREATE TABLE public.clarity_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  name TEXT,
  pillar TEXT,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  dimension_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_score INTEGER NOT NULL DEFAULT 0,
  tier TEXT NOT NULL DEFAULT 'Spark',
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  ai_feedback TEXT,
  share_token TEXT NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', ''),
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX clarity_scores_share_token_idx ON public.clarity_scores(share_token);
CREATE INDEX clarity_scores_email_idx ON public.clarity_scores(email);
CREATE INDEX clarity_scores_created_idx ON public.clarity_scores(created_at DESC);

ALTER TABLE public.clarity_scores ENABLE ROW LEVEL SECURITY;

-- Anyone (including anon) can insert a quiz result
CREATE POLICY "anyone can submit clarity score"
  ON public.clarity_scores FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Anyone can read by share token (RLS doesn't enforce token; the app filters by it)
CREATE POLICY "anyone can read clarity scores"
  ON public.clarity_scores FOR SELECT
  TO anon, authenticated
  USING (true);

-- Admins can do everything
CREATE POLICY "admins manage clarity scores"
  ON public.clarity_scores FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
