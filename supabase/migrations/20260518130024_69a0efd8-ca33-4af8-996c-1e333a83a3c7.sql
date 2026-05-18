
-- SEO Keywords
CREATE TABLE public.seo_keywords (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  keyword TEXT NOT NULL,
  search_intent TEXT,
  business_lane TEXT NOT NULL DEFAULT 'shared',
  priority TEXT NOT NULL DEFAULT 'medium',
  competition_level TEXT,
  difficulty INTEGER,
  search_volume INTEGER,
  cpc NUMERIC,
  target_page_url TEXT,
  content_type TEXT,
  cta_id UUID,
  status TEXT NOT NULL DEFAULT 'planned',
  notes TEXT,
  semrush_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_seo_keywords_lane ON public.seo_keywords(business_lane);
CREATE INDEX idx_seo_keywords_status ON public.seo_keywords(status);
ALTER TABLE public.seo_keywords ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage seo_keywords" ON public.seo_keywords
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_seo_keywords_updated BEFORE UPDATE ON public.seo_keywords
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- SEO Page Audits
CREATE TABLE public.seo_page_audits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_url TEXT NOT NULL UNIQUE,
  page_title TEXT,
  business_lane TEXT DEFAULT 'shared',
  seo_score INTEGER,
  ai_score INTEGER,
  trust_score INTEGER,
  conversion_score INTEGER,
  overall_score INTEGER,
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  raw_analysis JSONB,
  last_audited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.seo_page_audits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage seo_page_audits" ON public.seo_page_audits
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_seo_page_audits_updated BEFORE UPDATE ON public.seo_page_audits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- SEO Schema Templates
CREATE TABLE public.seo_schema_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  schema_type TEXT NOT NULL,
  jsonld JSONB NOT NULL DEFAULT '{}'::jsonb,
  attached_pages TEXT[] DEFAULT ARRAY[]::TEXT[],
  business_lane TEXT DEFAULT 'shared',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.seo_schema_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage seo_schema_templates" ON public.seo_schema_templates
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_seo_schema_templates_updated BEFORE UPDATE ON public.seo_schema_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trust Profile (singleton)
CREATE TABLE public.trust_profile (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bio_short TEXT,
  bio_coaching TEXT,
  bio_compliance TEXT,
  bio_sacred_greeks TEXT,
  bio_long TEXT,
  certifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  degrees JSONB NOT NULL DEFAULT '[]'::jsonb,
  books JSONB NOT NULL DEFAULT '[]'::jsonb,
  speaking_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  podcast_appearances JSONB NOT NULL DEFAULT '[]'::jsonb,
  media_mentions JSONB NOT NULL DEFAULT '[]'::jsonb,
  signature_methods JSONB NOT NULL DEFAULT '[]'::jsonb,
  industries_served JSONB NOT NULL DEFAULT '[]'::jsonb,
  organizations_served JSONB NOT NULL DEFAULT '[]'::jsonb,
  years_experience INTEGER,
  people_trained INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.trust_profile ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage trust_profile" ON public.trust_profile
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_trust_profile_updated BEFORE UPDATE ON public.trust_profile
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed singleton row
INSERT INTO public.trust_profile (bio_short) VALUES ('Dr. Lyman Montgomery is an Executive Coach, Compliance Advisor, and Six Sigma Black Belt.');

-- Proof Vault
CREATE TABLE public.proof_vault (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  proof_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  asset_url TEXT,
  external_url TEXT,
  lanes TEXT[] NOT NULL DEFAULT ARRAY['shared']::TEXT[],
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  usage_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_proof_vault_lanes ON public.proof_vault USING GIN(lanes);
CREATE INDEX idx_proof_vault_type ON public.proof_vault(proof_type);
ALTER TABLE public.proof_vault ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage proof_vault" ON public.proof_vault
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_proof_vault_updated BEFORE UPDATE ON public.proof_vault
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
