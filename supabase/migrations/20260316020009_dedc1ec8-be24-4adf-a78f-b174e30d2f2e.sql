
-- Gift Shop subscribers
CREATE TABLE public.gift_shop_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  email text NOT NULL UNIQUE,
  category_interests text[] DEFAULT '{}',
  tags text[] DEFAULT ARRAY['giftshop_subscriber'],
  source text DEFAULT 'gift_shop',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.gift_shop_subscribers ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (public sign-up)
CREATE POLICY "Anyone can subscribe to gift shop"
  ON public.gift_shop_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow reading own record by email (for unlock check)
CREATE POLICY "Anyone can read gift shop subscribers"
  ON public.gift_shop_subscribers FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow updates (add tags/interests)
CREATE POLICY "Anyone can update gift shop subscribers"
  ON public.gift_shop_subscribers FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Gift claims tracking
CREATE TABLE public.gift_shop_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id uuid REFERENCES public.gift_shop_subscribers(id) ON DELETE CASCADE NOT NULL,
  gift_id text NOT NULL,
  gift_title text,
  category text,
  claimed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.gift_shop_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert gift claims"
  ON public.gift_shop_claims FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read gift claims"
  ON public.gift_shop_claims FOR SELECT
  TO anon, authenticated
  USING (true);

-- Trigger to update updated_at
CREATE TRIGGER update_gift_shop_subscribers_updated_at
  BEFORE UPDATE ON public.gift_shop_subscribers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
