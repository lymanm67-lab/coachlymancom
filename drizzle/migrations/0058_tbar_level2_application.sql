CREATE TABLE public.ebn_tbar_level2_application (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid,
  updated_by_email text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.ebn_tbar_level2_application TO authenticated;
GRANT ALL ON public.ebn_tbar_level2_application TO service_role;
ALTER TABLE public.ebn_tbar_level2_application ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Editors read level2" ON public.ebn_tbar_level2_application FOR SELECT TO authenticated USING (public.ebn_level_rank(auth.uid()) >= 3);
CREATE POLICY "Editors insert level2" ON public.ebn_tbar_level2_application FOR INSERT TO authenticated WITH CHECK (public.ebn_level_rank(auth.uid()) >= 3);
CREATE POLICY "Editors update level2" ON public.ebn_tbar_level2_application FOR UPDATE TO authenticated USING (public.ebn_level_rank(auth.uid()) >= 3) WITH CHECK (public.ebn_level_rank(auth.uid()) >= 3);