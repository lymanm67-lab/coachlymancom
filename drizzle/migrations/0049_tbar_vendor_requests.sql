CREATE TABLE public.ebn_tbar_vendor_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  business_name text NOT NULL CHECK (length(btrim(business_name)) BETWEEN 1 AND 200),
  contact_name text NOT NULL CHECK (length(btrim(contact_name)) BETWEEN 1 AND 120),
  email text NOT NULL CHECK (length(email) <= 320 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text CHECK (phone IS NULL OR length(phone) <= 40),
  website text CHECK (website IS NULL OR length(website) <= 300),
  vendor_type text NOT NULL DEFAULT 'other' CHECK (vendor_type IN ('food','merchandise','service','other')),
  offering text NOT NULL CHECK (length(btrim(offering)) BETWEEN 1 AND 2000),
  alumni_owned boolean NOT NULL DEFAULT false,
  ou_connection text CHECK (ou_connection IS NULL OR length(ou_connection) <= 300),
  us_based boolean NOT NULL DEFAULT true,
  ou_supplier text NOT NULL DEFAULT 'unsure' CHECK (ou_supplier IN ('yes','no','unsure')),
  ack boolean NOT NULL CHECK (ack = true),
  stage text NOT NULL DEFAULT 'requested' CHECK (stage IN ('requested','reviewing','sent_to_ouaa','invited','registered','contracted','declined')),
  invited_on date,
  committee_notes text CHECK (committee_notes IS NULL OR length(committee_notes) <= 4000)
);

GRANT INSERT ON public.ebn_tbar_vendor_requests TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ebn_tbar_vendor_requests TO authenticated;
GRANT ALL ON public.ebn_tbar_vendor_requests TO service_role;

ALTER TABLE public.ebn_tbar_vendor_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can request a vendor invitation" ON public.ebn_tbar_vendor_requests
  FOR INSERT TO anon, authenticated
  WITH CHECK (stage = 'requested' AND invited_on IS NULL AND committee_notes IS NULL);

CREATE POLICY "Hub editors read vendor requests" ON public.ebn_tbar_vendor_requests
  FOR SELECT TO authenticated USING (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "Hub editors update vendor requests" ON public.ebn_tbar_vendor_requests
  FOR UPDATE TO authenticated USING (public.ebn_level_rank(auth.uid()) >= 3) WITH CHECK (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "Hub approvers delete vendor requests" ON public.ebn_tbar_vendor_requests
  FOR DELETE TO authenticated USING (public.ebn_level_rank(auth.uid()) >= 4);

CREATE TRIGGER ebn_tbar_vendor_requests_updated_at BEFORE UPDATE ON public.ebn_tbar_vendor_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();