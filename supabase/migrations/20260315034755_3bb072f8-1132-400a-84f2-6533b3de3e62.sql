
-- Affiliates table
CREATE TABLE public.affiliates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  company_name text,
  affiliate_code text NOT NULL UNIQUE DEFAULT ('CL-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  status text NOT NULL DEFAULT 'active',
  stripe_connect_id text,
  stripe_onboarding_complete boolean DEFAULT false,
  commission_tier text DEFAULT 'standard',
  custom_commission_pct numeric(5,2),
  total_clicks integer DEFAULT 0,
  total_conversions integer DEFAULT 0,
  total_earned_cents bigint DEFAULT 0,
  total_paid_cents bigint DEFAULT 0,
  bio text,
  website_url text,
  social_links jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Affiliate referral clicks
CREATE TABLE public.affiliate_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  funnel_id uuid REFERENCES public.funnels(id) ON DELETE SET NULL,
  landing_page text,
  ip_address text,
  user_agent text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer_url text,
  clicked_at timestamptz NOT NULL DEFAULT now()
);

-- Affiliate conversions (linked to funnel_leads or stripe payments)
CREATE TABLE public.affiliate_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  click_id uuid REFERENCES public.affiliate_clicks(id) ON DELETE SET NULL,
  funnel_id uuid REFERENCES public.funnels(id) ON DELETE SET NULL,
  customer_email text NOT NULL,
  product_name text NOT NULL,
  product_type text NOT NULL DEFAULT 'book',
  sale_amount_cents integer NOT NULL DEFAULT 0,
  commission_pct numeric(5,2) NOT NULL,
  commission_cents integer NOT NULL DEFAULT 0,
  stripe_payment_id text,
  status text NOT NULL DEFAULT 'pending',
  approved_at timestamptz,
  approved_by uuid,
  converted_at timestamptz NOT NULL DEFAULT now()
);

-- Affiliate payouts
CREATE TABLE public.affiliate_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  amount_cents integer NOT NULL,
  stripe_transfer_id text,
  status text NOT NULL DEFAULT 'pending',
  paid_at timestamptz,
  period_start timestamptz,
  period_end timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Commission rate config per product type
CREATE TABLE public.affiliate_commission_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_type text NOT NULL UNIQUE,
  product_name text NOT NULL,
  commission_pct numeric(5,2) NOT NULL,
  is_recurring boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Affiliate promotional assets
CREATE TABLE public.affiliate_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  asset_type text NOT NULL DEFAULT 'banner',
  description text,
  file_url text,
  dimensions text,
  funnel_id uuid REFERENCES public.funnels(id) ON DELETE SET NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Insert default commission rates
INSERT INTO public.affiliate_commission_rates (product_type, product_name, commission_pct, is_recurring) VALUES
  ('book', 'Books & Low-Ticket Products', 30.00, false),
  ('course', 'Courses & Digital Products', 25.00, false),
  ('consulting', 'High-Ticket Consulting', 10.00, false),
  ('membership', 'Recurring Memberships', 20.00, true),
  ('funnel_product', 'Funnel Products (OTM/Downsell)', 25.00, false);

-- RLS
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commission_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_assets ENABLE ROW LEVEL SECURITY;

-- Affiliates: users see own, admins see all
CREATE POLICY "Users read own affiliate" ON public.affiliates FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR has_role(auth.uid(), 'admin'));
CREATE POLICY "Users update own affiliate" ON public.affiliates FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Public signup" ON public.affiliates FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin manage affiliates" ON public.affiliates FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

-- Clicks: public insert, admin read
CREATE POLICY "Public insert clicks" ON public.affiliate_clicks FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin read clicks" ON public.affiliate_clicks FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Affiliate read own clicks" ON public.affiliate_clicks FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM affiliates a WHERE a.id = affiliate_clicks.affiliate_id AND a.user_id = auth.uid()));

-- Conversions: admin manage, affiliates read own
CREATE POLICY "Admin manage conversions" ON public.affiliate_conversions FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Affiliate read own conversions" ON public.affiliate_conversions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM affiliates a WHERE a.id = affiliate_conversions.affiliate_id AND a.user_id = auth.uid()));
CREATE POLICY "Service insert conversions" ON public.affiliate_conversions FOR INSERT WITH CHECK (true);

-- Payouts: admin manage, affiliates read own
CREATE POLICY "Admin manage payouts" ON public.affiliate_payouts FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Affiliate read own payouts" ON public.affiliate_payouts FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM affiliates a WHERE a.id = affiliate_payouts.affiliate_id AND a.user_id = auth.uid()));

-- Commission rates: public read, admin manage
CREATE POLICY "Public read commission rates" ON public.affiliate_commission_rates FOR SELECT USING (true);
CREATE POLICY "Admin manage rates" ON public.affiliate_commission_rates FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

-- Assets: public read, admin manage
CREATE POLICY "Public read assets" ON public.affiliate_assets FOR SELECT USING (is_active = true);
CREATE POLICY "Admin manage assets" ON public.affiliate_assets FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

-- Indexes
CREATE INDEX idx_affiliate_clicks_affiliate ON public.affiliate_clicks(affiliate_id);
CREATE INDEX idx_affiliate_clicks_funnel ON public.affiliate_clicks(funnel_id);
CREATE INDEX idx_affiliate_conversions_affiliate ON public.affiliate_conversions(affiliate_id);
CREATE INDEX idx_affiliate_code ON public.affiliates(affiliate_code);
CREATE INDEX idx_affiliate_user ON public.affiliates(user_id);
