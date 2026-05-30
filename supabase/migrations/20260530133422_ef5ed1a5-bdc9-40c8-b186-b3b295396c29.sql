INSERT INTO storage.buckets (id, name, public) VALUES ('marketing-videos', 'marketing-videos', true) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read marketing-videos" ON storage.objects FOR SELECT USING (bucket_id = 'marketing-videos');
CREATE POLICY "Admins manage marketing-videos" ON storage.objects FOR ALL USING (bucket_id = 'marketing-videos' AND public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (bucket_id = 'marketing-videos' AND public.has_role(auth.uid(), 'admin'::app_role));