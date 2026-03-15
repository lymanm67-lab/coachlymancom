
-- ============================================================
-- AFFILIATE GROWTH SYSTEM — FULL DATA MODEL
-- ============================================================

-- 1. ENUMS
-- ============================================================
CREATE TYPE public.partner_lane AS ENUM ('affiliate', 'referral_partner', 'ambassador', 'strategic');
CREATE TYPE public.partner_tier AS ENUM ('starter', 'growth', 'elite', 'strategic');
CREATE TYPE public.affiliate_application_status AS ENUM ('draft', 'submitted', 'under_review', 'approved', 'waitlisted', 'rejected', 'suspended', 'terminated');
CREATE TYPE public.payout_frequency AS ENUM ('monthly', 'twice_monthly', 'net_15', 'net_30', 'net_45', 'after_refund_window');
CREATE TYPE public.attribution_model AS ENUM ('last_click', 'first_click', 'coupon_code', 'partner_code', 'manual', 'hybrid');
CREATE TYPE public.commission_type AS ENUM ('one_time_percentage', 'recurring_percentage', 'flat_bounty_sale', 'flat_bounty_appointment', 'revenue_share', 'custom_rev_share', 'tiered');
CREATE TYPE public.qualifying_action AS ENUM ('purchase_completed', 'payment_collected', 'appointment_attended', 'lead_approved', 'subscription_retained');

-- 2. EXTEND AFFILIATES TABLE (add new columns, preserve existing)
-- ============================================================
ALTER TABLE public.affiliates
  ADD COLUMN IF NOT EXISTS lane partner_lane DEFAULT 'affiliate',
  ADD COLUMN IF NOT EXISTS tier partner_tier DEFAULT 'starter',
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS timezone text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS tax_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS payment_method_preference text DEFAULT 'stripe_connect',
  ADD COLUMN IF NOT EXISTS agreed_to_terms boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS agreed_to_disclosure boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS agreed_to_prohibited_methods boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS agreed_to_claims_policy boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS terms_agreed_at timestamptz,
  ADD COLUMN IF NOT EXISTS application_id uuid,
  ADD COLUMN IF NOT EXISTS tier_promoted_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_active_at timestamptz,
  ADD COLUMN IF NOT EXISTS dormant_since timestamptz,
  ADD COLUMN IF NOT EXISTS is_dormant boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS payout_hold boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS payout_hold_reason text,
  ADD COLUMN IF NOT EXISTS fraud_flag boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS fraud_notes text,
  ADD COLUMN IF NOT EXISTS internal_notes text,
  ADD COLUMN IF NOT EXISTS internal_tags text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS admin_score integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_qualified_appointments integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS trailing_30d_revenue_cents integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS trailing_60d_revenue_cents integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS trailing_90d_revenue_cents integer DEFAULT 0;

-- 3. AFFILIATE APPLICATIONS TABLE
-- ============================================================
CREATE TABLE public.affiliate_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Basic info
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  business_name text,
  website_url text,
  social_profiles jsonb DEFAULT '{}',
  country text,
  timezone text,
  phone text,
  -- Audience info
  audience_description text,
  niche_or_market text,
  estimated_email_list_size text,
  estimated_website_traffic text,
  estimated_social_reach text,
  main_channels_used text[],
  communities_managed text,
  -- Promotion plan
  promotion_plan text,
  offers_to_promote text[],
  has_affiliate_experience boolean DEFAULT false,
  past_campaign_examples text,
  preferred_lane partner_lane DEFAULT 'affiliate',
  -- Compliance & setup
  tax_status text,
  payment_method_preference text DEFAULT 'stripe_connect',
  agreed_to_terms boolean DEFAULT false,
  agreed_to_disclosure boolean DEFAULT false,
  agreed_to_prohibited_methods boolean DEFAULT false,
  agreed_to_claims_policy boolean DEFAULT false,
  -- Admin review
  status affiliate_application_status DEFAULT 'draft',
  admin_notes text,
  admin_tags text[] DEFAULT '{}',
  admin_score integer DEFAULT 0,
  audience_fit_score integer DEFAULT 0,
  brand_fit_score integer DEFAULT 0,
  traffic_quality_score integer DEFAULT 0,
  promo_experience_score integer DEFAULT 0,
  compliance_risk_score integer DEFAULT 0,
  reviewed_by uuid,
  reviewed_at timestamptz,
  approved_at timestamptz,
  rejected_at timestamptz,
  rejection_reason text,
  -- Meta
  affiliate_id uuid REFERENCES public.affiliates(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.affiliate_applications ENABLE ROW LEVEL SECURITY;

-- Admin-only policies for applications
CREATE POLICY "Admins can manage applications"
  ON public.affiliate_applications FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Allow public inserts for application submissions
CREATE POLICY "Anyone can submit application"
  ON public.affiliate_applications FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Applicants can view their own application
CREATE POLICY "Applicants can view own application"
  ON public.affiliate_applications FOR SELECT TO authenticated
  USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- 4. TIER RULES TABLE (configurable tier requirements)
-- ============================================================
CREATE TABLE public.affiliate_tier_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tier partner_tier NOT NULL,
  lane partner_lane,
  min_sales integer DEFAULT 0,
  min_revenue_cents integer DEFAULT 0,
  min_qualified_appointments integer DEFAULT 0,
  min_recurring_retention_months integer DEFAULT 0,
  performance_window_days integer DEFAULT 90,
  commission_bonus_pct numeric(5,2) DEFAULT 0,
  bonus_eligible boolean DEFAULT false,
  payout_frequency payout_frequency DEFAULT 'monthly',
  training_access_level text DEFAULT 'basic',
  support_priority text DEFAULT 'standard',
  exclusive_campaigns boolean DEFAULT false,
  description text,
  is_manual_only boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(tier, lane)
);

ALTER TABLE public.affiliate_tier_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage tier rules"
  ON public.affiliate_tier_rules FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Affiliates can view tier rules"
  ON public.affiliate_tier_rules FOR SELECT TO authenticated
  USING (true);

-- Seed default tier rules
INSERT INTO public.affiliate_tier_rules (tier, lane, min_sales, min_revenue_cents, description, is_manual_only) VALUES
  ('starter', NULL, 0, 0, 'Default entry tier after approval', false),
  ('growth', NULL, 10, 100000, 'Unlocked at 10+ sales or $1,000+ revenue in trailing window', false),
  ('elite', NULL, 50, 500000, 'Unlocked at 50+ sales or $5,000+ revenue with strong quality', false),
  ('strategic', NULL, 0, 0, 'Manual or invitation only', true);

-- 5. COMMISSION RULES TABLE (flexible commission engine)
-- ============================================================
CREATE TABLE public.affiliate_commission_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  lane partner_lane,
  tier partner_tier,
  offer_type text NOT NULL DEFAULT 'digital_product',
  commission_type commission_type NOT NULL DEFAULT 'one_time_percentage',
  commission_value numeric(10,2) NOT NULL DEFAULT 0,
  recurring_duration_months integer,
  qualifying_action qualifying_action DEFAULT 'purchase_completed',
  min_order_cents integer DEFAULT 0,
  max_commission_cents integer,
  cookie_duration_days integer DEFAULT 30,
  attribution attribution_model DEFAULT 'last_click',
  refund_hold_days integer DEFAULT 30,
  clawback_on_refund boolean DEFAULT true,
  clawback_on_chargeback boolean DEFAULT true,
  min_subscription_months integer DEFAULT 0,
  is_active boolean DEFAULT true,
  priority integer DEFAULT 0,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.affiliate_commission_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage commission rules"
  ON public.affiliate_commission_rules FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Affiliates can view active commission rules"
  ON public.affiliate_commission_rules FOR SELECT TO authenticated
  USING (is_active = true);

-- Seed default commission rules
INSERT INTO public.affiliate_commission_rules (name, offer_type, commission_type, commission_value, cookie_duration_days, description) VALUES
  ('Digital Products Default', 'digital_product', 'one_time_percentage', 30, 30, '30% one-time on digital products'),
  ('Subscription/App Default', 'subscription', 'recurring_percentage', 25, 30, '25% recurring on subscriptions'),
  ('Coaching/Consulting Default', 'consulting', 'revenue_share', 15, 60, '15% of collected revenue on coaching'),
  ('Book Default', 'book', 'one_time_percentage', 15, 30, '15% one-time on books'),
  ('Course Default', 'course', 'one_time_percentage', 35, 30, '35% one-time on courses'),
  ('Appointment Bounty', 'appointment', 'flat_bounty_appointment', 5000, 30, '$50 flat per qualified attended appointment'),
  ('High Ticket Default', 'high_ticket', 'revenue_share', 10, 90, '10% rev share on high ticket');

-- 6. PAYOUT CONFIGURATION TABLE (global payout rules)
-- ============================================================
CREATE TABLE public.affiliate_payout_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  min_payout_threshold_cents integer DEFAULT 5000,
  default_payout_frequency payout_frequency DEFAULT 'monthly',
  default_cookie_duration_days integer DEFAULT 30,
  default_refund_hold_days integer DEFAULT 30,
  default_attribution attribution_model DEFAULT 'last_click',
  dormancy_threshold_days integer DEFAULT 90,
  auto_dormancy_enabled boolean DEFAULT true,
  payout_currency text DEFAULT 'usd',
  require_payout_approval boolean DEFAULT true,
  require_w9_before_payout boolean DEFAULT false,
  max_clawback_window_days integer DEFAULT 60,
  chargeback_clawback_enabled boolean DEFAULT true,
  fraud_auto_hold_enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.affiliate_payout_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage payout config"
  ON public.affiliate_payout_config FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Seed default config
INSERT INTO public.affiliate_payout_config (min_payout_threshold_cents, default_payout_frequency, default_cookie_duration_days) VALUES
  (5000, 'monthly', 30);

-- 7. CLAWBACK / FRAUD TRACKING TABLE
-- ============================================================
CREATE TABLE public.affiliate_clawbacks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  conversion_id uuid REFERENCES public.affiliate_conversions(id) ON DELETE SET NULL,
  reason text NOT NULL,
  type text NOT NULL DEFAULT 'refund',
  amount_cents integer NOT NULL DEFAULT 0,
  original_commission_cents integer DEFAULT 0,
  status text DEFAULT 'pending',
  processed_at timestamptz,
  processed_by uuid,
  notes text,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.affiliate_clawbacks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage clawbacks"
  ON public.affiliate_clawbacks FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Affiliates can view own clawbacks"
  ON public.affiliate_clawbacks FOR SELECT TO authenticated
  USING (affiliate_id IN (SELECT id FROM public.affiliates WHERE user_id = auth.uid()));

-- 8. ENHANCE AFFILIATE CONVERSIONS TABLE
-- ============================================================
ALTER TABLE public.affiliate_conversions
  ADD COLUMN IF NOT EXISTS commission_rule_id uuid REFERENCES public.affiliate_commission_rules(id),
  ADD COLUMN IF NOT EXISTS qualifying_action qualifying_action DEFAULT 'purchase_completed',
  ADD COLUMN IF NOT EXISTS attribution_model attribution_model DEFAULT 'last_click',
  ADD COLUMN IF NOT EXISTS refund_hold_until timestamptz,
  ADD COLUMN IF NOT EXISTS is_clawed_back boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS clawback_reason text,
  ADD COLUMN IF NOT EXISTS coupon_code text,
  ADD COLUMN IF NOT EXISTS partner_code text,
  ADD COLUMN IF NOT EXISTS is_recurring boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS recurring_month integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS customer_retained boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS fraud_flagged boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS fraud_review_notes text;

-- 9. AFFILIATE PERFORMANCE LOG (for trailing window calculations)
-- ============================================================
CREATE TABLE public.affiliate_performance_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  snapshot_date date NOT NULL DEFAULT CURRENT_DATE,
  total_sales integer DEFAULT 0,
  total_revenue_cents integer DEFAULT 0,
  total_clicks integer DEFAULT 0,
  total_qualified_appointments integer DEFAULT 0,
  conversion_rate numeric(5,4) DEFAULT 0,
  trailing_30d_sales integer DEFAULT 0,
  trailing_30d_revenue_cents integer DEFAULT 0,
  trailing_60d_sales integer DEFAULT 0,
  trailing_60d_revenue_cents integer DEFAULT 0,
  trailing_90d_sales integer DEFAULT 0,
  trailing_90d_revenue_cents integer DEFAULT 0,
  current_tier partner_tier DEFAULT 'starter',
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(affiliate_id, snapshot_date)
);

ALTER TABLE public.affiliate_performance_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage performance snapshots"
  ON public.affiliate_performance_snapshots FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Affiliates can view own snapshots"
  ON public.affiliate_performance_snapshots FOR SELECT TO authenticated
  USING (affiliate_id IN (SELECT id FROM public.affiliates WHERE user_id = auth.uid()));

-- 10. ADD updated_at TRIGGERS
-- ============================================================
CREATE TRIGGER update_affiliate_applications_updated_at
  BEFORE UPDATE ON public.affiliate_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_tier_rules_updated_at
  BEFORE UPDATE ON public.affiliate_tier_rules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_commission_rules_updated_at
  BEFORE UPDATE ON public.affiliate_commission_rules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_payout_config_updated_at
  BEFORE UPDATE ON public.affiliate_payout_config
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 11. ADD INDEXES for performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_affiliate_applications_status ON public.affiliate_applications(status);
CREATE INDEX IF NOT EXISTS idx_affiliate_applications_email ON public.affiliate_applications(email);
CREATE INDEX IF NOT EXISTS idx_affiliate_applications_lane ON public.affiliate_applications(preferred_lane);
CREATE INDEX IF NOT EXISTS idx_affiliates_lane ON public.affiliates(lane);
CREATE INDEX IF NOT EXISTS idx_affiliates_tier ON public.affiliates(tier);
CREATE INDEX IF NOT EXISTS idx_affiliates_status ON public.affiliates(status);
CREATE INDEX IF NOT EXISTS idx_affiliate_commission_rules_offer ON public.affiliate_commission_rules(offer_type);
CREATE INDEX IF NOT EXISTS idx_affiliate_clawbacks_affiliate ON public.affiliate_clawbacks(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_performance_affiliate_date ON public.affiliate_performance_snapshots(affiliate_id, snapshot_date);
