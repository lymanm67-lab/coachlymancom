
CREATE TABLE public.yt_opportunity_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  video_id text NOT NULL,
  video_title text,
  channel_title text,
  emotional_score integer,
  audience_score integer,
  response_score integer,
  segment text,
  response_format text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, video_id)
);

ALTER TABLE public.yt_opportunity_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage their own overrides"
ON public.yt_opportunity_overrides
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin') AND user_id = auth.uid())
WITH CHECK (public.has_role(auth.uid(), 'admin') AND user_id = auth.uid());

CREATE TRIGGER yt_opportunity_overrides_updated_at
BEFORE UPDATE ON public.yt_opportunity_overrides
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_yt_overrides_user ON public.yt_opportunity_overrides(user_id, video_id);
