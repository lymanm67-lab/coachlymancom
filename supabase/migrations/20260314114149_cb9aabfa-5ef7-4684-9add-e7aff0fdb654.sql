
-- Compliance scorecard results table
CREATE TABLE public.compliance_scorecard_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  agency_name TEXT,
  role_title TEXT,
  answers JSONB NOT NULL DEFAULT '{}',
  total_score INTEGER NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 60,
  risk_level TEXT NOT NULL DEFAULT 'unknown',
  category_scores JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.compliance_scorecard_results ENABLE ROW LEVEL SECURITY;

-- Public insert (lead gen - anyone can submit)
CREATE POLICY "Anyone can submit scorecard" ON public.compliance_scorecard_results
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(email) > 5 AND length(email) < 255 AND email ~ '^[^@]+@[^@]+\.[^@]+$'
  );

-- Admin read
CREATE POLICY "Admins read scorecard results" ON public.compliance_scorecard_results
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Consulting applications table
CREATE TABLE public.consulting_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  agency_name TEXT NOT NULL,
  years_operating TEXT,
  employee_count TEXT,
  service_types TEXT[],
  current_challenges TEXT,
  monthly_revenue_range TEXT,
  investment_readiness TEXT,
  scorecard_result_id UUID REFERENCES public.compliance_scorecard_results(id),
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.consulting_applications ENABLE ROW LEVEL SECURITY;

-- Public insert
CREATE POLICY "Anyone can submit application" ON public.consulting_applications
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(email) > 5 AND length(email) < 255 AND email ~ '^[^@]+@[^@]+\.[^@]+$'
  );

-- Admin manage
CREATE POLICY "Admins manage applications" ON public.consulting_applications
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
