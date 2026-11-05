DROP POLICY IF EXISTS "Public reads ebn media" ON storage.objects;
CREATE POLICY "Public reads published ebn media" ON storage.objects FOR SELECT TO anon, authenticated USING (
  bucket_id = 'ebn-media' AND (
    public.has_role(auth.uid(),'admin')
    OR EXISTS (SELECT 1 FROM public.ebn_photos p JOIN public.ebn_albums a ON a.id = p.album_id WHERE p.path = storage.objects.name AND a.published)
    OR EXISTS (SELECT 1 FROM public.ebn_albums a WHERE a.cover_path = storage.objects.name AND a.published)
    OR EXISTS (SELECT 1 FROM public.ebn_events e WHERE e.cover_path = storage.objects.name AND e.published)
  )
);