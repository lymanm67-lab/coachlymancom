CREATE TABLE public.ebn_tbar_past_reunions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  sort_order integer NOT NULL DEFAULT 0,
  label text NOT NULL CHECK (length(btrim(label)) BETWEEN 1 AND 80),
  kind text NOT NULL CHECK (kind IN ('actual','budget')),
  revenue numeric(12,2) NOT NULL CHECK (revenue >= 0),
  expenses numeric(12,2) NOT NULL CHECK (expenses >= 0),
  funding_transfer numeric(12,2),
  reported_total numeric(12,2),
  attendance integer CHECK (attendance IS NULL OR attendance >= 0),
  source text CHECK (source IS NULL OR length(source) <= 300),
  notes text CHECK (notes IS NULL OR length(notes) <= 2000)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ebn_tbar_past_reunions TO authenticated;
GRANT ALL ON public.ebn_tbar_past_reunions TO service_role;

ALTER TABLE public.ebn_tbar_past_reunions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hub editors read past reunion budgets"
ON public.ebn_tbar_past_reunions FOR SELECT TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "Hub approvers add past reunion budgets"
ON public.ebn_tbar_past_reunions FOR INSERT TO authenticated
WITH CHECK (public.ebn_level_rank(auth.uid()) >= 4);

CREATE POLICY "Hub approvers update past reunion budgets"
ON public.ebn_tbar_past_reunions FOR UPDATE TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 4)
WITH CHECK (public.ebn_level_rank(auth.uid()) >= 4);

CREATE POLICY "Hub approvers delete past reunion budgets"
ON public.ebn_tbar_past_reunions FOR DELETE TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 4);

CREATE TRIGGER ebn_tbar_past_reunions_touch
BEFORE UPDATE ON public.ebn_tbar_past_reunions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();