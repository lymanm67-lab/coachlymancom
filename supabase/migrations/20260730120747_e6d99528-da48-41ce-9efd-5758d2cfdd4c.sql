ALTER TABLE public.quick_send_videos
  ADD COLUMN IF NOT EXISTS page_config jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS public.quick_send_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id uuid NOT NULL REFERENCES public.quick_send_videos(id) ON DELETE CASCADE,
  name text,
  email text NOT NULL,
  phone text,
  message text,
  viewer_token text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.quick_send_leads TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.quick_send_leads TO authenticated;
GRANT ALL ON public.quick_send_leads TO service_role;

ALTER TABLE public.quick_send_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a lead from a video page"
  ON public.quick_send_leads FOR INSERT TO anon, authenticated
  WITH CHECK (
    email IS NOT NULL
    AND length(btrim(email)) BETWEEN 3 AND 320
    AND coalesce(length(name), 0) <= 200
    AND coalesce(length(phone), 0) <= 40
    AND coalesce(length(message), 0) <= 2000
    AND EXISTS (SELECT 1 FROM public.quick_send_videos v WHERE v.id = video_id AND v.is_archived = false)
  );

CREATE POLICY "Owners and admins can read video leads"
  ON public.quick_send_leads FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR EXISTS (SELECT 1 FROM public.quick_send_videos v WHERE v.id = video_id AND v.owner_id = auth.uid())
  );

CREATE POLICY "Owners and admins can delete video leads"
  ON public.quick_send_leads FOR DELETE TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR EXISTS (SELECT 1 FROM public.quick_send_videos v WHERE v.id = video_id AND v.owner_id = auth.uid())
  );

CREATE INDEX IF NOT EXISTS quick_send_leads_video_idx ON public.quick_send_leads(video_id, created_at DESC);