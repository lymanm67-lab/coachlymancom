-- T-BAR committee cash planning: funding pipeline, spending commitments and committee policy.
-- Committee access = Bobcat Hub editor level or higher (ebn_level_rank >= 3), checked on the server.

CREATE TABLE public.ebn_tbar_funding (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  kind text NOT NULL DEFAULT 'corporate' CHECK (kind IN ('corporate','diamond','vendor','affiliate','university','ebn','registration','other')),
  amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  status text NOT NULL DEFAULT 'targeted' CHECK (status IN ('targeted','signed','received')),
  restricted boolean NOT NULL DEFAULT false,
  expected_date date,
  received_date date,
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.ebn_tbar_commitments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item text NOT NULL,
  total_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  deposit_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (deposit_amount >= 0),
  deposit_due date,
  balance_due date,
  paid_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
  cancellation_deadline date,
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','committed','paid')),
  smaller_plan_amount numeric(12,2),
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.ebn_tbar_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  reserve_required numeric(12,2) NOT NULL DEFAULT 10000,
  refund_exposure numeric(12,2) NOT NULL DEFAULT 0,
  hold_days integer NOT NULL DEFAULT 14,
  count_signed_in_projection boolean NOT NULL DEFAULT true,
  late_payment_days integer NOT NULL DEFAULT 60,
  history_verified boolean NOT NULL DEFAULT false,
  history_source text,
  history_years text,
  history_basis text,
  history_average_loss numeric(12,2) NOT NULL DEFAULT 123000,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ebn_tbar_funding TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ebn_tbar_commitments TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.ebn_tbar_settings TO authenticated;
GRANT ALL ON public.ebn_tbar_funding TO service_role;
GRANT ALL ON public.ebn_tbar_commitments TO service_role;
GRANT ALL ON public.ebn_tbar_settings TO service_role;

ALTER TABLE public.ebn_tbar_funding ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebn_tbar_commitments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebn_tbar_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "T-BAR committee manages funding" ON public.ebn_tbar_funding
  FOR ALL TO authenticated
  USING (public.ebn_level_rank(auth.uid()) >= 3)
  WITH CHECK (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "T-BAR committee manages commitments" ON public.ebn_tbar_commitments
  FOR ALL TO authenticated
  USING (public.ebn_level_rank(auth.uid()) >= 3)
  WITH CHECK (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "T-BAR committee reads settings" ON public.ebn_tbar_settings
  FOR SELECT TO authenticated
  USING (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "T-BAR committee updates settings" ON public.ebn_tbar_settings
  FOR UPDATE TO authenticated
  USING (public.ebn_level_rank(auth.uid()) >= 3)
  WITH CHECK (public.ebn_level_rank(auth.uid()) >= 3 AND id = 1);

CREATE POLICY "T-BAR committee creates settings" ON public.ebn_tbar_settings
  FOR INSERT TO authenticated
  WITH CHECK (public.ebn_level_rank(auth.uid()) >= 3 AND id = 1);

CREATE TRIGGER ebn_tbar_funding_touch BEFORE UPDATE ON public.ebn_tbar_funding
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER ebn_tbar_commitments_touch BEFORE UPDATE ON public.ebn_tbar_commitments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER ebn_tbar_settings_touch BEFORE UPDATE ON public.ebn_tbar_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.ebn_tbar_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Public view of the historical comparison: only returned once an editor has
-- recorded a source, the years included and the accounting basis.
CREATE OR REPLACE FUNCTION public.ebn_tbar_public_history()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'source', history_source,
    'years', history_years,
    'basis', history_basis,
    'average_loss', history_average_loss
  )
  FROM public.ebn_tbar_settings
  WHERE id = 1
    AND history_verified
    AND coalesce(trim(history_source), '') <> ''
    AND coalesce(trim(history_years), '') <> ''
    AND coalesce(trim(history_basis), '') <> ''
$$;

REVOKE ALL ON FUNCTION public.ebn_tbar_public_history() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ebn_tbar_public_history() TO anon, authenticated;
