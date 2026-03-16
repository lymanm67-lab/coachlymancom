
CREATE TABLE public.guide_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  guide_slug TEXT NOT NULL,
  step_index INTEGER NOT NULL,
  checked_items BOOLEAN[] DEFAULT '{}',
  notes TEXT DEFAULT '',
  self_score INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, guide_slug, step_index)
);

ALTER TABLE public.guide_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own guide responses"
  ON public.guide_responses
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE TRIGGER update_guide_responses_updated_at
  BEFORE UPDATE ON public.guide_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
