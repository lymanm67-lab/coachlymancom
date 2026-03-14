
-- Content engagement tracking for retargeting
CREATE TABLE public.content_engagements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id text NOT NULL,
  email text,
  content_type text NOT NULL DEFAULT 'blog',
  content_id text NOT NULL,
  content_title text,
  content_category text,
  engagement_type text NOT NULL DEFAULT 'view',
  duration_seconds integer DEFAULT 0,
  metadata_json jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Retargeting segments derived from content engagement
CREATE TABLE public.retargeting_segments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  rules jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Lifecycle campaign definitions
CREATE TABLE public.lifecycle_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  trigger_event text NOT NULL DEFAULT 'assessment_completed',
  delay_hours integer NOT NULL DEFAULT 0,
  subject text NOT NULL,
  html_body text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  audience_segment text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Lifecycle send log
CREATE TABLE public.lifecycle_sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES public.lifecycle_campaigns(id) ON DELETE CASCADE NOT NULL,
  email text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  sent_at timestamptz,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.content_engagements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retargeting_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lifecycle_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lifecycle_sends ENABLE ROW LEVEL SECURITY;

-- Content engagements: anyone can insert (anonymous tracking), admins can read
CREATE POLICY "Anyone inserts engagements" ON public.content_engagements
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins read engagements" ON public.content_engagements
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- Retargeting segments: admin only
CREATE POLICY "Admins manage retargeting_segments" ON public.retargeting_segments
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Lifecycle campaigns: admin only
CREATE POLICY "Admins manage lifecycle_campaigns" ON public.lifecycle_campaigns
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Lifecycle sends: admin read, service insert
CREATE POLICY "Admins read lifecycle_sends" ON public.lifecycle_sends
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Service inserts lifecycle_sends" ON public.lifecycle_sends
  FOR INSERT TO public WITH CHECK (true);

-- Index for fast lookups
CREATE INDEX idx_content_engagements_visitor ON public.content_engagements(visitor_id);
CREATE INDEX idx_content_engagements_email ON public.content_engagements(email);
CREATE INDEX idx_content_engagements_type ON public.content_engagements(content_type, content_category);
CREATE INDEX idx_lifecycle_sends_email ON public.lifecycle_sends(email, campaign_id);
