
-- Lead scoring table
CREATE TABLE public.lead_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  signals jsonb NOT NULL DEFAULT '{}'::jsonb,
  audience_segment text,
  last_activity_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(email)
);

ALTER TABLE public.lead_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage lead_scores" ON public.lead_scores
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Tracking pixels config table (stores pixel IDs)
CREATE TABLE public.tracking_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pixel_type text NOT NULL,
  pixel_id text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(pixel_type)
);

ALTER TABLE public.tracking_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage tracking_config" ON public.tracking_config
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone reads active tracking_config" ON public.tracking_config
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- Function to compute lead score
CREATE OR REPLACE FUNCTION public.compute_lead_score(p_email text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_score integer := 0;
  v_signals jsonb := '{}'::jsonb;
BEGIN
  -- Assessment completion (+25)
  IF EXISTS (SELECT 1 FROM compliance_scorecard_results WHERE email = p_email) THEN
    v_score := v_score + 25;
    v_signals := v_signals || '{"assessment": true}'::jsonb;
  END IF;

  -- Webinar registration (+20)
  IF EXISTS (SELECT 1 FROM webinar_registrations WHERE email = p_email) THEN
    v_score := v_score + 20;
    v_signals := v_signals || '{"webinar": true}'::jsonb;
  END IF;

  -- Consulting application (+30)
  IF EXISTS (SELECT 1 FROM consulting_applications WHERE email = p_email) THEN
    v_score := v_score + 30;
    v_signals := v_signals || '{"application": true}'::jsonb;
  END IF;

  -- Funnel lead (+10)
  IF EXISTS (SELECT 1 FROM funnel_leads WHERE email = p_email) THEN
    v_score := v_score + 10;
    v_signals := v_signals || '{"funnel_lead": true}'::jsonb;
  END IF;

  -- Funnel conversion (+15)
  IF EXISTS (SELECT 1 FROM funnel_leads WHERE email = p_email AND converted = true) THEN
    v_score := v_score + 15;
    v_signals := v_signals || '{"converted": true}'::jsonb;
  END IF;

  -- Email subscriber (+5)
  IF EXISTS (SELECT 1 FROM email_subscribers WHERE email = p_email) THEN
    v_score := v_score + 5;
    v_signals := v_signals || '{"subscriber": true}'::jsonb;
  END IF;

  -- Broadcast contact (+5)
  IF EXISTS (SELECT 1 FROM broadcast_contacts WHERE email = p_email) THEN
    v_score := v_score + 5;
    v_signals := v_signals || '{"broadcast_contact": true}'::jsonb;
  END IF;

  -- Upsert into lead_scores
  INSERT INTO lead_scores (email, score, signals, updated_at)
  VALUES (p_email, v_score, v_signals, now())
  ON CONFLICT (email) DO UPDATE SET
    score = v_score,
    signals = v_signals,
    updated_at = now();

  RETURN v_score;
END;
$$;
