GRANT INSERT ON public.iwill_guest_applications TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.iwill_guest_applications TO authenticated;
GRANT ALL ON public.iwill_guest_applications TO service_role;