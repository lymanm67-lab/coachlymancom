
-- =========================================================================
-- COD Sales Tools migration
-- =========================================================================

-- 1) sales_call_reviews
CREATE TABLE public.sales_call_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  closer_name text,
  call_date date,
  transcript text,
  audio_url text,
  rubric_scores jsonb DEFAULT '{}'::jsonb,
  overall_score numeric,
  feedback text,
  next_drill text,
  close_outcome text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.sales_call_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their sales call reviews"
ON public.sales_call_reviews
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all sales call reviews"
ON public.sales_call_reviews
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER sales_call_reviews_updated_at
BEFORE UPDATE ON public.sales_call_reviews
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_sales_call_reviews_user ON public.sales_call_reviews(user_id, call_date DESC);

-- 2) auction_campaigns
CREATE TABLE public.auction_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  offer text,
  list_size integer,
  target_revenue numeric,
  start_at timestamptz,
  end_at timestamptz,
  generated_assets jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  revenue_actual numeric,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.auction_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their auction campaigns"
ON public.auction_campaigns
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all auction campaigns"
ON public.auction_campaigns
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER auction_campaigns_updated_at
BEFORE UPDATE ON public.auction_campaigns
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3) generated_decks
CREATE TABLE public.generated_decks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  outline_input text,
  audience text,
  goal text,
  deck_json jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.generated_decks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their generated decks"
ON public.generated_decks
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all generated decks"
ON public.generated_decks
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER generated_decks_updated_at
BEFORE UPDATE ON public.generated_decks
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4) failed_charge_recoveries
CREATE TABLE public.failed_charge_recoveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  stripe_payment_intent_id text NOT NULL,
  amount numeric,
  currency text DEFAULT 'usd',
  customer_email text,
  customer_name text,
  failure_reason text,
  status text NOT NULL DEFAULT 'pending',
  last_attempt_at timestamptz,
  recovery_email_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, stripe_payment_intent_id)
);
ALTER TABLE public.failed_charge_recoveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their failed charge recoveries"
ON public.failed_charge_recoveries
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all failed charge recoveries"
ON public.failed_charge_recoveries
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER failed_charge_recoveries_updated_at
BEFORE UPDATE ON public.failed_charge_recoveries
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5) Storage bucket for call audio
INSERT INTO storage.buckets (id, name, public)
VALUES ('sales-call-audio', 'sales-call-audio', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Admins upload sales call audio"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'sales-call-audio'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins read their sales call audio"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'sales-call-audio'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins delete their sales call audio"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'sales-call-audio'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
