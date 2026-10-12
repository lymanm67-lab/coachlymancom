ALTER TABLE public.dashboard_cta_settings ADD COLUMN assigned_user_ids uuid[] NOT NULL DEFAULT '{}';
DROP POLICY "Anyone authenticated can view CTA settings" ON public.dashboard_cta_settings;
CREATE POLICY "Assigned users and admins can view CTA settings" ON public.dashboard_cta_settings FOR SELECT TO authenticated USING (auth.uid() = ANY(assigned_user_ids) OR public.has_role(auth.uid(), 'admin'::public.app_role));
DROP POLICY "Published flipbook files are readable" ON storage.objects;
CREATE POLICY "Owners and admins can read flipbook files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'flipbooks' AND (owner_id = (SELECT auth.uid()::text) OR public.has_role(auth.uid(), 'admin'::public.app_role)));