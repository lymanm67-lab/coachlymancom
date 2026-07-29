CREATE TABLE public.growth_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_name text NOT NULL,
  company text,
  email text,
  website text,
  offer text,
  offer_url text,
  pitch text,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  fit_score integer NOT NULL DEFAULT 0,
  routing text NOT NULL DEFAULT 'review',
  approved_audience text NOT NULL DEFAULT 'none',
  dodd_angle text,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.growth_partners TO authenticated;
GRANT ALL ON public.growth_partners TO service_role;

ALTER TABLE public.growth_partners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage growth partners"
ON public.growth_partners FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TRIGGER growth_partners_updated_at
BEFORE UPDATE ON public.growth_partners
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();