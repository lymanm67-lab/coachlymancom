
-- Medicaid claims table
CREATE TABLE public.medicaid_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  client_name text NOT NULL,
  service_type text NOT NULL DEFAULT 'Residential Hab',
  service_date date NOT NULL,
  amount_cents integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'submitted',
  expected_pay_date date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.medicaid_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own claims"
  ON public.medicaid_claims FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_medicaid_claims_updated_at
  BEFORE UPDATE ON public.medicaid_claims
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
