-- BOPA Finder schema
CREATE TABLE public.bopa_brand_lanes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  slug text NOT NULL,
  color text NOT NULL DEFAULT 'amber',
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, slug)
);

CREATE TABLE public.bopa_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  platform_type text NOT NULL DEFAULT 'podcast',
  niche text,
  audience_description text,
  audience_size integer,
  website text,
  contact_name text,
  contact_email text,
  contact_phone text,
  location text,
  is_warm boolean DEFAULT false,
  brand_lane_ids uuid[] DEFAULT ARRAY[]::uuid[],
  stage text NOT NULL DEFAULT 'to_research',
  notes text,
  external_ids jsonb DEFAULT '{}'::jsonb,
  date_contacted date,
  follow_up_date date,
  booked_date date,
  outcome text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bopa_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid NOT NULL UNIQUE REFERENCES public.bopa_opportunities(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  relevance smallint NOT NULL DEFAULT 5 CHECK (relevance BETWEEN 1 AND 10),
  trust_transfer smallint NOT NULL DEFAULT 5 CHECK (trust_transfer BETWEEN 1 AND 10),
  visibility smallint NOT NULL DEFAULT 5 CHECK (visibility BETWEEN 1 AND 10),
  accessibility smallint NOT NULL DEFAULT 5 CHECK (accessibility BETWEEN 1 AND 10),
  monetization smallint NOT NULL DEFAULT 5 CHECK (monetization BETWEEN 1 AND 10),
  total smallint GENERATED ALWAYS AS (relevance + trust_transfer + visibility + accessibility + monetization) STORED,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bopa_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  brand_lane_id uuid REFERENCES public.bopa_brand_lanes(id) ON DELETE SET NULL,
  name text NOT NULL,
  offer_type text NOT NULL DEFAULT 'lead_magnet',
  description text,
  link text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bopa_pitches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  opportunity_id uuid NOT NULL REFERENCES public.bopa_opportunities(id) ON DELETE CASCADE,
  channel text NOT NULL DEFAULT 'email',
  subject text,
  message text,
  sent_at timestamptz,
  response text,
  responded_at timestamptz,
  outcome text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bopa_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  opportunity_id uuid NOT NULL REFERENCES public.bopa_opportunities(id) ON DELETE CASCADE,
  appearance_date date,
  appearance_url text,
  leads_generated integer DEFAULT 0,
  clients_generated integer DEFAULT 0,
  revenue_cents integer DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bopa_saved_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_seeded boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bopa_outreach_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  opportunity_id uuid REFERENCES public.bopa_opportunities(id) ON DELETE CASCADE,
  draft_type text NOT NULL,
  content text NOT NULL,
  brand_lane_id uuid REFERENCES public.bopa_brand_lanes(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_bopa_opp_user ON public.bopa_opportunities(user_id);
CREATE INDEX idx_bopa_opp_stage ON public.bopa_opportunities(stage);
CREATE INDEX idx_bopa_pitch_opp ON public.bopa_pitches(opportunity_id);
CREATE INDEX idx_bopa_results_opp ON public.bopa_results(opportunity_id);

-- RLS
ALTER TABLE public.bopa_brand_lanes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bopa_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bopa_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bopa_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bopa_pitches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bopa_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bopa_saved_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bopa_outreach_drafts ENABLE ROW LEVEL SECURITY;

-- Generic owner policies
DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'bopa_brand_lanes','bopa_opportunities','bopa_scores','bopa_offers',
    'bopa_pitches','bopa_results','bopa_saved_views','bopa_outreach_drafts'
  ]) LOOP
    EXECUTE format('CREATE POLICY "own_select" ON public.%I FOR SELECT USING (auth.uid() = user_id)', t);
    EXECUTE format('CREATE POLICY "own_insert" ON public.%I FOR INSERT WITH CHECK (auth.uid() = user_id)', t);
    EXECUTE format('CREATE POLICY "own_update" ON public.%I FOR UPDATE USING (auth.uid() = user_id)', t);
    EXECUTE format('CREATE POLICY "own_delete" ON public.%I FOR DELETE USING (auth.uid() = user_id)', t);
  END LOOP;
END $$;

-- updated_at triggers
CREATE TRIGGER trg_bopa_opp_updated BEFORE UPDATE ON public.bopa_opportunities
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_bopa_scores_updated BEFORE UPDATE ON public.bopa_scores
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();