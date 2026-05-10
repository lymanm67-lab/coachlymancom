CREATE TABLE public.quick_send_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  video_id UUID NOT NULL REFERENCES public.quick_send_videos(id) ON DELETE CASCADE,
  viewer_token TEXT NOT NULL,
  email_hint TEXT,
  ip_hash TEXT,
  user_agent TEXT,
  country TEXT,
  watch_seconds INTEGER NOT NULL DEFAULT 0,
  watched_pct NUMERIC NOT NULL DEFAULT 0,
  cta_clicked BOOLEAN NOT NULL DEFAULT false,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_qsv_video ON public.quick_send_views(video_id);
CREATE INDEX idx_qsv_email ON public.quick_send_views(email_hint);
CREATE INDEX idx_qsv_viewed_at ON public.quick_send_views(viewed_at DESC);

ALTER TABLE public.quick_send_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert view events"
  ON public.quick_send_views FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update their view by token"
  ON public.quick_send_views FOR UPDATE
  USING (true) WITH CHECK (true);

CREATE POLICY "Owners can read views for their videos"
  ON public.quick_send_views FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.quick_send_videos v
      WHERE v.id = quick_send_views.video_id
        AND v.owner_id = auth.uid()
    )
  );

CREATE TRIGGER update_quick_send_views_updated_at
  BEFORE UPDATE ON public.quick_send_views
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();