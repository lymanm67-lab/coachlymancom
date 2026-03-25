
-- Promissory notes table
CREATE TABLE public.promissory_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  title text NOT NULL,
  share_token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  status text NOT NULL DEFAULT 'draft',
  principal_cents integer NOT NULL DEFAULT 0,
  interest_rate numeric(5,2) NOT NULL DEFAULT 0,
  interest_type text NOT NULL DEFAULT 'simple',
  term_months integer NOT NULL DEFAULT 12,
  payment_frequency text NOT NULL DEFAULT 'monthly',
  start_date date,
  late_fee_cents integer DEFAULT 0,
  late_fee_type text DEFAULT 'flat',
  grace_period_days integer DEFAULT 15,
  default_after_days integer DEFAULT 30,
  default_interest_rate numeric(5,2) DEFAULT 0,
  additional_terms text,
  notes text,
  signer_name text,
  signed_at timestamptz,
  signature_data_url text,
  lender_signature_data_url text,
  sent_at timestamptz,
  viewed_at timestamptz,
  valid_until date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.promissory_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id uuid NOT NULL REFERENCES public.promissory_notes(id) ON DELETE CASCADE,
  payment_number integer NOT NULL,
  due_date date NOT NULL,
  principal_cents integer NOT NULL DEFAULT 0,
  interest_cents integer NOT NULL DEFAULT 0,
  total_cents integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  paid_at timestamptz,
  paid_amount_cents integer,
  late_fee_applied_cents integer DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.promissory_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promissory_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage promissory notes" ON public.promissory_notes
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public can view promissory notes" ON public.promissory_notes
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage payments" ON public.promissory_payments
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public can view payments" ON public.promissory_payments
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE TRIGGER update_promissory_notes_updated_at
  BEFORE UPDATE ON public.promissory_notes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
