CREATE TABLE public.ebn_join_requests (
  user_id uuid PRIMARY KEY,
  email text NOT NULL,
  full_name text,
  status text NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ebn_join_requests TO service_role;
ALTER TABLE public.ebn_join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebn_join_requests ADD CONSTRAINT ebn_join_requests_status_chk CHECK (status IN ('pending','approved','declined'));

DROP POLICY IF EXISTS "Public reads published agendas" ON public.ebn_agendas;
CREATE POLICY "Members read published agendas" ON public.ebn_agendas FOR SELECT TO authenticated
  USING ((published AND public.ebn_level_rank(auth.uid()) >= 1) OR public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Public reads published events" ON public.ebn_events;
CREATE POLICY "Members read published events" ON public.ebn_events FOR SELECT TO authenticated
  USING ((published AND public.ebn_level_rank(auth.uid()) >= 1) OR public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Public reads published albums" ON public.ebn_albums;
CREATE POLICY "Members read published albums" ON public.ebn_albums FOR SELECT TO authenticated
  USING ((published AND public.ebn_level_rank(auth.uid()) >= 1) OR public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Public reads photos in published albums" ON public.ebn_photos;
CREATE POLICY "Members read photos in published albums" ON public.ebn_photos FOR SELECT TO authenticated
  USING ((public.ebn_level_rank(auth.uid()) >= 1 AND EXISTS (SELECT 1 FROM public.ebn_albums a WHERE a.id = ebn_photos.album_id AND a.published))
    OR public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Public reads published tbar updates" ON public.ebn_tbar_updates;
CREATE POLICY "Members read published tbar updates" ON public.ebn_tbar_updates FOR SELECT TO authenticated
  USING ((published AND public.ebn_level_rank(auth.uid()) >= 1) OR public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Published videos are public" ON public.ebn_videos;
CREATE POLICY "Members read published videos" ON public.ebn_videos FOR SELECT TO authenticated
  USING (published = true AND public.ebn_level_rank(auth.uid()) >= 1);

REVOKE SELECT ON public.ebn_agendas, public.ebn_events, public.ebn_albums, public.ebn_photos, public.ebn_tbar_updates, public.ebn_videos FROM anon;