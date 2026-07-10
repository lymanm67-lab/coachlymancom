
CREATE TABLE public.sigma_nashville_claims (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  chapter TEXT NOT NULL,
  line_name TEXT,
  crossing_year TEXT,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'US',
  post_url TEXT NOT NULL,
  post_platform TEXT NOT NULL,
  slot_number INTEGER,
  status TEXT NOT NULL DEFAULT 'pending_verification',
  admin_notes TEXT,
  rejection_reason TEXT,
  ip_address TEXT,
  user_agent TEXT,
  verified_at TIMESTAMP WITH TIME ZONE,
  shipped_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX sigma_claims_slot_unique ON public.sigma_nashville_claims (slot_number) WHERE slot_number IS NOT NULL;
CREATE INDEX sigma_claims_email_idx ON public.sigma_nashville_claims (email);
CREATE INDEX sigma_claims_status_idx ON public.sigma_nashville_claims (status);

GRANT INSERT ON public.sigma_nashville_claims TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sigma_nashville_claims TO authenticated;
GRANT ALL ON public.sigma_nashville_claims TO service_role;

ALTER TABLE public.sigma_nashville_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a claim"
  ON public.sigma_nashville_claims
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can view all claims"
  ON public.sigma_nashville_claims
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update claims"
  ON public.sigma_nashville_claims
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete claims"
  ON public.sigma_nashville_claims
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_sigma_claims_updated_at
  BEFORE UPDATE ON public.sigma_nashville_claims
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.claim_sigma_slot(
  _first_name TEXT,
  _last_name TEXT,
  _email TEXT,
  _phone TEXT,
  _chapter TEXT,
  _line_name TEXT,
  _crossing_year TEXT,
  _address_line1 TEXT,
  _address_line2 TEXT,
  _city TEXT,
  _state TEXT,
  _postal_code TEXT,
  _country TEXT,
  _post_url TEXT,
  _post_platform TEXT,
  _ip_address TEXT,
  _user_agent TEXT
)
RETURNS TABLE(claim_id UUID, slot_number INTEGER, status TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
  v_slot INTEGER;
  v_status TEXT;
  v_id UUID;
  v_existing UUID;
BEGIN
  SELECT c.id INTO v_existing FROM public.sigma_nashville_claims c WHERE lower(c.email) = lower(_email) LIMIT 1;
  IF v_existing IS NOT NULL THEN
    RAISE EXCEPTION 'duplicate_email';
  END IF;

  LOCK TABLE public.sigma_nashville_claims IN SHARE ROW EXCLUSIVE MODE;

  SELECT count(*) INTO v_count FROM public.sigma_nashville_claims WHERE slot_number IS NOT NULL;

  IF v_count < 20 THEN
    v_slot := v_count + 1;
    v_status := 'pending_verification';
  ELSE
    v_slot := NULL;
    v_status := 'waitlisted';
  END IF;

  INSERT INTO public.sigma_nashville_claims (
    first_name, last_name, email, phone, chapter, line_name, crossing_year,
    address_line1, address_line2, city, state, postal_code, country,
    post_url, post_platform, slot_number, status, ip_address, user_agent
  ) VALUES (
    _first_name, _last_name, _email, _phone, _chapter, _line_name, _crossing_year,
    _address_line1, _address_line2, _city, _state, _postal_code, COALESCE(_country, 'US'),
    _post_url, _post_platform, v_slot, v_status, _ip_address, _user_agent
  ) RETURNING id INTO v_id;

  RETURN QUERY SELECT v_id, v_slot, v_status;
END;
$$;

GRANT EXECUTE ON FUNCTION public.claim_sigma_slot(TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_sigma_claim_count()
RETURNS INTEGER
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::integer FROM public.sigma_nashville_claims WHERE slot_number IS NOT NULL;
$$;

GRANT EXECUTE ON FUNCTION public.get_sigma_claim_count() TO anon, authenticated;
