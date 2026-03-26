CREATE TABLE public.enterprise_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  team_size TEXT,
  plan_interest TEXT DEFAULT 'starter',
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.enterprise_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit enterprise leads"
  ON public.enterprise_leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can view enterprise leads"
  ON public.enterprise_leads
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));