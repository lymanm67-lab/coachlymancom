
-- Email open tracking
CREATE TABLE public.email_opens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  send_id uuid REFERENCES public.broadcast_sends(id) ON DELETE CASCADE,
  campaign_id uuid REFERENCES public.broadcast_campaigns(id) ON DELETE SET NULL,
  contact_id uuid REFERENCES public.broadcast_contacts(id) ON DELETE SET NULL,
  email text NOT NULL,
  opened_at timestamptz NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text
);

-- Email click tracking
CREATE TABLE public.email_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  send_id uuid REFERENCES public.broadcast_sends(id) ON DELETE CASCADE,
  campaign_id uuid REFERENCES public.broadcast_campaigns(id) ON DELETE SET NULL,
  contact_id uuid REFERENCES public.broadcast_contacts(id) ON DELETE SET NULL,
  email text NOT NULL,
  url text NOT NULL,
  clicked_at timestamptz NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text
);

-- Unsubscribe management
CREATE TABLE public.email_unsubscribes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  reason text,
  unsubscribed_at timestamptz NOT NULL DEFAULT now(),
  source text DEFAULT 'preference_center',
  resubscribed_at timestamptz,
  CONSTRAINT email_unsubscribes_email_unique UNIQUE(email)
);

-- Email preferences (granular opt-in/out)
CREATE TABLE public.email_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  category text NOT NULL DEFAULT 'all',
  opted_in boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT email_preferences_email_category_unique UNIQUE(email, category)
);

-- A/B test for email campaigns
CREATE TABLE public.email_ab_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES public.broadcast_campaigns(id) ON DELETE CASCADE,
  variable text NOT NULL DEFAULT 'subject',
  variant_a text NOT NULL,
  variant_b text NOT NULL,
  variant_a_sends integer DEFAULT 0,
  variant_b_sends integer DEFAULT 0,
  variant_a_opens integer DEFAULT 0,
  variant_b_opens integer DEFAULT 0,
  variant_a_clicks integer DEFAULT 0,
  variant_b_clicks integer DEFAULT 0,
  winner text,
  split_percentage integer DEFAULT 50,
  status text DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

-- Signup forms
CREATE TABLE public.email_signup_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  tags text[] DEFAULT '{}',
  sequence_id uuid REFERENCES public.broadcast_sequences(id) ON DELETE SET NULL,
  redirect_url text,
  success_message text DEFAULT 'Thanks for subscribing!',
  fields jsonb DEFAULT '[{"name":"email","label":"Email","type":"email","required":true}]'::jsonb,
  style jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  submissions_count integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Add tracking token to broadcast_sends
ALTER TABLE public.broadcast_sends ADD COLUMN IF NOT EXISTS tracking_id uuid DEFAULT gen_random_uuid();
ALTER TABLE public.broadcast_sends ADD COLUMN IF NOT EXISTS opens_count integer DEFAULT 0;
ALTER TABLE public.broadcast_sends ADD COLUMN IF NOT EXISTS clicks_count integer DEFAULT 0;
ALTER TABLE public.broadcast_sends ADD COLUMN IF NOT EXISTS variant text;

-- Add engagement metrics to broadcast_contacts  
ALTER TABLE public.broadcast_contacts ADD COLUMN IF NOT EXISTS total_opens integer DEFAULT 0;
ALTER TABLE public.broadcast_contacts ADD COLUMN IF NOT EXISTS total_clicks integer DEFAULT 0;
ALTER TABLE public.broadcast_contacts ADD COLUMN IF NOT EXISTS last_opened_at timestamptz;
ALTER TABLE public.broadcast_contacts ADD COLUMN IF NOT EXISTS last_clicked_at timestamptz;
ALTER TABLE public.broadcast_contacts ADD COLUMN IF NOT EXISTS engagement_score integer DEFAULT 0;
ALTER TABLE public.broadcast_contacts ADD COLUMN IF NOT EXISTS is_unsubscribed boolean DEFAULT false;

-- Add open/click totals to campaigns
ALTER TABLE public.broadcast_campaigns ADD COLUMN IF NOT EXISTS total_opens integer DEFAULT 0;
ALTER TABLE public.broadcast_campaigns ADD COLUMN IF NOT EXISTS total_clicks integer DEFAULT 0;
ALTER TABLE public.broadcast_campaigns ADD COLUMN IF NOT EXISTS total_sent integer DEFAULT 0;
ALTER TABLE public.broadcast_campaigns ADD COLUMN IF NOT EXISTS total_failed integer DEFAULT 0;

-- RLS policies
ALTER TABLE public.email_opens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_unsubscribes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_ab_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_signup_forms ENABLE ROW LEVEL SECURITY;

-- Public insert for tracking (no auth needed)
CREATE POLICY "Allow public insert on email_opens" ON public.email_opens FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on email_clicks" ON public.email_clicks FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert on email_unsubscribes" ON public.email_unsubscribes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public upsert on email_preferences" ON public.email_preferences FOR ALL USING (true) WITH CHECK (true);

-- Admin read for analytics
CREATE POLICY "Admin read email_opens" ON public.email_opens FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin read email_clicks" ON public.email_clicks FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin read email_unsubscribes" ON public.email_unsubscribes FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage email_ab_tests" ON public.email_ab_tests FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin manage email_signup_forms" ON public.email_signup_forms FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Public read for signup forms
CREATE POLICY "Public read active signup forms" ON public.email_signup_forms FOR SELECT USING (is_active = true);

-- Indexes for performance
CREATE INDEX idx_email_opens_send_id ON public.email_opens(send_id);
CREATE INDEX idx_email_opens_campaign_id ON public.email_opens(campaign_id);
CREATE INDEX idx_email_clicks_send_id ON public.email_clicks(send_id);
CREATE INDEX idx_email_clicks_campaign_id ON public.email_clicks(campaign_id);
CREATE INDEX idx_email_unsubscribes_email ON public.email_unsubscribes(email);
CREATE INDEX idx_broadcast_sends_tracking_id ON public.broadcast_sends(tracking_id);
