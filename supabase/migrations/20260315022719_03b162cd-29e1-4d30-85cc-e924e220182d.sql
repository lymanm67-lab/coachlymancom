
-- Campaign Approvals table
CREATE TABLE public.campaign_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id text NOT NULL,
  user_id uuid NOT NULL,
  checkpoint text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  approved_by uuid,
  approved_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.campaign_approvals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own approvals" ON public.campaign_approvals
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all approvals" ON public.campaign_approvals
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Campaign Naming Templates
CREATE TABLE public.campaign_naming_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  template_name text NOT NULL,
  brand text NOT NULL DEFAULT '',
  platform text NOT NULL DEFAULT '',
  objective text NOT NULL DEFAULT '',
  audience text NOT NULL DEFAULT '',
  offer text NOT NULL DEFAULT '',
  date_format text NOT NULL DEFAULT 'YYYY-MM',
  separator text NOT NULL DEFAULT '_',
  generated_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.campaign_naming_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own naming templates" ON public.campaign_naming_templates
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Ad Compliance Reviews
CREATE TABLE public.ad_compliance_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id text NOT NULL,
  user_id uuid NOT NULL,
  platform text NOT NULL DEFAULT '',
  ad_copy text,
  cta_text text,
  landing_page_url text,
  flags jsonb NOT NULL DEFAULT '[]'::jsonb,
  risk_level text NOT NULL DEFAULT 'low',
  ai_recommendations text,
  reviewed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ad_compliance_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own compliance reviews" ON public.ad_compliance_reviews
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Campaign Hypotheses (Testing Framework)
CREATE TABLE public.campaign_hypotheses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id text NOT NULL,
  user_id uuid NOT NULL,
  hypothesis text NOT NULL,
  variable_tested text NOT NULL,
  control_version text NOT NULL DEFAULT '',
  challenger_version text NOT NULL DEFAULT '',
  success_metric text NOT NULL DEFAULT '',
  success_threshold text NOT NULL DEFAULT '',
  test_duration_days integer NOT NULL DEFAULT 7,
  status text NOT NULL DEFAULT 'draft',
  result text,
  winner text,
  next_test_recommendation text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.campaign_hypotheses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own hypotheses" ON public.campaign_hypotheses
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Lead Quality Feedback
CREATE TABLE public.lead_quality_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id text,
  user_id uuid NOT NULL,
  lead_source text NOT NULL DEFAULT '',
  lead_email text,
  lead_name text,
  qualification_status text NOT NULL DEFAULT 'unqualified',
  booked_call boolean NOT NULL DEFAULT false,
  no_show boolean NOT NULL DEFAULT false,
  application_submitted boolean NOT NULL DEFAULT false,
  outcome text NOT NULL DEFAULT 'open',
  revenue_value_cents integer DEFAULT 0,
  notes text,
  objections text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_quality_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own lead feedback" ON public.lead_quality_feedback
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins read all lead feedback" ON public.lead_quality_feedback
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Retargeting Journeys
CREATE TABLE public.retargeting_journeys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id text,
  user_id uuid NOT NULL,
  stage_name text NOT NULL,
  trigger_behavior text NOT NULL,
  recommended_ad_type text,
  recommended_message_angle text,
  recommended_cta text,
  recommended_timing text,
  recommended_creative_format text,
  audience_size_estimate text,
  priority integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'planned',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.retargeting_journeys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own retargeting journeys" ON public.retargeting_journeys
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Campaign Alerts
CREATE TABLE public.campaign_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id text,
  user_id uuid NOT NULL,
  alert_type text NOT NULL DEFAULT 'info',
  title text NOT NULL,
  message text NOT NULL,
  threshold_metric text,
  threshold_value numeric,
  current_value numeric,
  is_read boolean NOT NULL DEFAULT false,
  is_dismissed boolean NOT NULL DEFAULT false,
  triggered_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.campaign_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own alerts" ON public.campaign_alerts
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
