
CREATE TABLE public.gift_claims (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  gift_name TEXT NOT NULL,
  gift_link TEXT NOT NULL,
  pillar TEXT NOT NULL DEFAULT 'all',
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source TEXT DEFAULT 'gift-vault'
);

-- Allow public inserts (no auth required for lead capture)
ALTER TABLE public.gift_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert gift claims"
  ON public.gift_claims FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view gift claims"
  ON public.gift_claims FOR SELECT
  TO authenticated
  USING (true);
