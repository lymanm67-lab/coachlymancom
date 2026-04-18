CREATE TABLE public.yt_response_briefs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  video_id text NOT NULL,
  profile text NOT NULL,
  brand_mode text,
  brief_json jsonb NOT NULL,
  thumbnail_url text,
  thumbnail_prompt text,
  thumbnail_hook text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, video_id)
);

ALTER TABLE public.yt_response_briefs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own briefs" ON public.yt_response_briefs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all briefs" ON public.yt_response_briefs
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX idx_yt_response_briefs_video ON public.yt_response_briefs(video_id);
CREATE TRIGGER trg_yt_response_briefs_updated BEFORE UPDATE ON public.yt_response_briefs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();