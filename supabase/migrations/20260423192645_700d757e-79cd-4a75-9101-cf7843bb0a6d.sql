-- Suppression list (do-not-contact)
CREATE TABLE public.prospect_suppressions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text,
  domain text,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_prospect_suppressions_user ON public.prospect_suppressions(user_id);
CREATE INDEX idx_prospect_suppressions_email ON public.prospect_suppressions(lower(email));
CREATE INDEX idx_prospect_suppressions_domain ON public.prospect_suppressions(lower(domain));

ALTER TABLE public.prospect_suppressions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users view own suppressions" ON public.prospect_suppressions
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "users insert own suppressions" ON public.prospect_suppressions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users delete own suppressions" ON public.prospect_suppressions
  FOR DELETE USING (auth.uid() = user_id);

-- ICP templates
CREATE TABLE public.prospect_icp_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid,
  is_seed boolean NOT NULL DEFAULT false,
  name text NOT NULL,
  description text,
  filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_prospect_icp_templates_owner ON public.prospect_icp_templates(owner_user_id);

ALTER TABLE public.prospect_icp_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone reads seeded or own templates" ON public.prospect_icp_templates
  FOR SELECT USING (is_seed = true OR auth.uid() = owner_user_id);
CREATE POLICY "users insert own templates" ON public.prospect_icp_templates
  FOR INSERT WITH CHECK (auth.uid() = owner_user_id AND is_seed = false);
CREATE POLICY "users update own templates" ON public.prospect_icp_templates
  FOR UPDATE USING (auth.uid() = owner_user_id AND is_seed = false);
CREATE POLICY "users delete own templates" ON public.prospect_icp_templates
  FOR DELETE USING (auth.uid() = owner_user_id AND is_seed = false);
CREATE POLICY "admins manage seeded templates" ON public.prospect_icp_templates
  FOR ALL USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_prospect_icp_templates_updated_at
  BEFORE UPDATE ON public.prospect_icp_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed starter ICP templates
INSERT INTO public.prospect_icp_templates (owner_user_id, is_seed, name, description, filters) VALUES
  (NULL, true, 'Coaches & Consultants', 'Solo executive/leadership coaches and small consultancies in the US.',
   '{"job_titles":"Coach, Consultant, Founder","seniorities":"owner, founder","company_size":"1,10","industries":"Professional Training and Coaching","locations":"United States","keywords":"executive leadership coach"}'::jsonb),
  (NULL, true, 'Agency Owners (DODD/Disability)', 'Owners and EDs of disability/mental-health agencies in Ohio and the Midwest.',
   '{"job_titles":"Owner, Executive Director, CEO","seniorities":"owner, c_suite","company_size":"11,50","industries":"Mental Health Care, Disability Services","locations":"Ohio, US, Indiana, US","keywords":"DODD agency provider"}'::jsonb),
  (NULL, true, 'Faith Leaders (Pastors)', 'Senior pastors, youth pastors, and ministry leaders.',
   '{"job_titles":"Senior Pastor, Youth Pastor, Lead Pastor","seniorities":"owner, director","industries":"Religious Institutions","locations":"United States","keywords":"church ministry leader"}'::jsonb),
  (NULL, true, 'Course Creators & Info-Marketers', 'Solo course creators and digital info-product founders.',
   '{"job_titles":"Founder, Course Creator, Owner","seniorities":"owner, founder","company_size":"1,10","industries":"E-Learning, Online Media","locations":"United States","keywords":"online course creator"}'::jsonb);