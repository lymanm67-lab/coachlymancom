CREATE TABLE public.ebn_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  event_date date,
  cover_path text,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.ebn_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid NOT NULL REFERENCES public.ebn_albums(id) ON DELETE CASCADE,
  path text NOT NULL,
  caption text,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ebn_photos_album_idx ON public.ebn_photos(album_id, sort);
CREATE TABLE public.ebn_agendas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  meeting_date date NOT NULL,
  start_time text NOT NULL DEFAULT '7:00 PM',
  end_time text NOT NULL DEFAULT '8:00 PM',
  theme text,
  zoom_url text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.ebn_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  location text,
  online_url text,
  description text,
  cover_path text,
  album_id uuid REFERENCES public.ebn_albums(id) ON DELETE SET NULL,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.ebn_tbar_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text,
  posted_at timestamptz NOT NULL DEFAULT now(),
  published boolean NOT NULL DEFAULT true
);

GRANT SELECT ON public.ebn_albums, public.ebn_photos, public.ebn_agendas, public.ebn_events, public.ebn_tbar_updates TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ebn_albums, public.ebn_photos, public.ebn_agendas, public.ebn_events, public.ebn_tbar_updates TO authenticated;
GRANT ALL ON public.ebn_albums, public.ebn_photos, public.ebn_agendas, public.ebn_events, public.ebn_tbar_updates TO service_role;

ALTER TABLE public.ebn_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebn_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebn_agendas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebn_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebn_tbar_updates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads published albums" ON public.ebn_albums FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins manage albums" ON public.ebn_albums FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Public reads photos in published albums" ON public.ebn_photos FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.ebn_albums a WHERE a.id = album_id AND a.published) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins manage photos" ON public.ebn_photos FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Public reads published agendas" ON public.ebn_agendas FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins manage agendas" ON public.ebn_agendas FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Public reads published events" ON public.ebn_events FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins manage events" ON public.ebn_events FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Public reads published tbar updates" ON public.ebn_tbar_updates FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins manage tbar updates" ON public.ebn_tbar_updates FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE POLICY "Public reads ebn media" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'ebn-media');
CREATE POLICY "Admins upload ebn media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'ebn-media' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update ebn media" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'ebn-media' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete ebn media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'ebn-media' AND public.has_role(auth.uid(),'admin'));