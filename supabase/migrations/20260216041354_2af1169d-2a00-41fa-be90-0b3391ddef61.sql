
-- Create email subscribers table for lead magnet
CREATE TABLE public.email_subscribers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  source TEXT DEFAULT 'lead_magnet',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.email_subscribers ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (public form)
CREATE POLICY "Anyone can subscribe"
  ON public.email_subscribers
  FOR INSERT
  WITH CHECK (true);

-- No select/update/delete for anonymous users
CREATE POLICY "No public read access"
  ON public.email_subscribers
  FOR SELECT
  USING (false);
