CREATE TABLE public.ebn_tbar_filled_chairs (
  committee text PRIMARY KEY CHECK (char_length(committee) BETWEEN 2 AND 120),
  filled_by uuid DEFAULT auth.uid(),
  filled_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ebn_tbar_filled_chairs TO anon;
GRANT SELECT, INSERT, DELETE ON public.ebn_tbar_filled_chairs TO authenticated;
GRANT ALL ON public.ebn_tbar_filled_chairs TO service_role;

ALTER TABLE public.ebn_tbar_filled_chairs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can see which chair seats are filled"
  ON public.ebn_tbar_filled_chairs FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Approvers mark chair seats filled"
  ON public.ebn_tbar_filled_chairs FOR INSERT TO authenticated
  WITH CHECK (public.ebn_level_rank(auth.uid()) >= 4 AND filled_by = auth.uid());

CREATE POLICY "Approvers reopen chair seats"
  ON public.ebn_tbar_filled_chairs FOR DELETE TO authenticated
  USING (public.ebn_level_rank(auth.uid()) >= 4);