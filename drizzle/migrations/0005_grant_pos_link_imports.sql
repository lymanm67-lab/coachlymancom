GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_link_imports TO authenticated;
GRANT ALL ON public.pos_link_imports TO service_role;
NOTIFY pgrst, 'reload schema';