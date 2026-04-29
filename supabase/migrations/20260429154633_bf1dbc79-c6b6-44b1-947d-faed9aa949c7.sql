INSERT INTO storage.buckets (id, name, public) VALUES ('lead-magnets', 'lead-magnets', true) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read lead-magnets" ON storage.objects FOR SELECT USING (bucket_id = 'lead-magnets');
CREATE POLICY "Admin upload lead-magnets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'lead-magnets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin update lead-magnets" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'lead-magnets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin delete lead-magnets" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'lead-magnets' AND public.has_role(auth.uid(), 'admin'));