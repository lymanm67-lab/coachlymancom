CREATE TABLE public.ebn_tbar_sponsor_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  organization text NOT NULL CHECK (length(btrim(organization)) BETWEEN 1 AND 200),
  contact_name text NOT NULL CHECK (length(btrim(contact_name)) BETWEEN 1 AND 120),
  email text NOT NULL CHECK (length(email) <= 320 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text CHECK (phone IS NULL OR length(phone) <= 40),
  level text NOT NULL CHECK (level IN ('corporate','gold','platinum','diamond','undecided')),
  website text CHECK (website IS NULL OR length(website) <= 300),
  booth_interest text NOT NULL DEFAULT 'none' CHECK (booth_interest IN ('none','booth','activation','unsure')),
  guest_names text CHECK (guest_names IS NULL OR length(guest_names) <= 2000),
  guests_later boolean NOT NULL DEFAULT true,
  private_needs_followup boolean NOT NULL DEFAULT false,
  agreement_ack boolean NOT NULL CHECK (agreement_ack = true),
  notes text CHECK (notes IS NULL OR length(notes) <= 2000),
  stage text NOT NULL DEFAULT 'inquiry' CHECK (stage IN ('inquiry','committed','paid','declined')),
  agreement_signed_at date,
  amount_committed numeric(10,2),
  amount_collected numeric(10,2) NOT NULL DEFAULT 0,
  artwork_due date,
  artwork_received boolean NOT NULL DEFAULT false,
  program_placement text,
  recognition_items text,
  guests_assigned integer NOT NULL DEFAULT 0,
  fulfillment_notes text
);

GRANT INSERT ON public.ebn_tbar_sponsor_inquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ebn_tbar_sponsor_inquiries TO authenticated;
GRANT ALL ON public.ebn_tbar_sponsor_inquiries TO service_role;

ALTER TABLE public.ebn_tbar_sponsor_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can send a sponsor inquiry"
ON public.ebn_tbar_sponsor_inquiries FOR INSERT TO anon, authenticated
WITH CHECK (
  stage = 'inquiry' AND agreement_signed_at IS NULL AND amount_committed IS NULL
  AND amount_collected = 0 AND artwork_due IS NULL AND artwork_received = false
  AND program_placement IS NULL AND recognition_items IS NULL AND guests_assigned = 0 AND fulfillment_notes IS NULL
);

CREATE POLICY "Hub editors read sponsor inquiries"
ON public.ebn_tbar_sponsor_inquiries FOR SELECT TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "Hub editors update sponsor inquiries"
ON public.ebn_tbar_sponsor_inquiries FOR UPDATE TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 3)
WITH CHECK (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "Hub approvers delete sponsor inquiries"
ON public.ebn_tbar_sponsor_inquiries FOR DELETE TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 4);

CREATE TRIGGER ebn_tbar_sponsor_inquiries_touch
BEFORE UPDATE ON public.ebn_tbar_sponsor_inquiries
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();