
-- Rate limiting table for contact form submissions
CREATE TABLE public.contact_rate_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contact_rate_limits ENABLE ROW LEVEL SECURITY;

-- Allow inserts from edge function (uses service role, bypasses RLS)
-- No public access needed
CREATE POLICY "No public access"
  ON public.contact_rate_limits
  FOR ALL
  USING (false);

-- Index for fast lookups by IP and time
CREATE INDEX idx_rate_limits_ip_time ON public.contact_rate_limits (ip_address, created_at DESC);

-- Auto-cleanup: delete entries older than 1 hour
CREATE OR REPLACE FUNCTION public.cleanup_old_rate_limits()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM public.contact_rate_limits WHERE created_at < now() - interval '1 hour';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER trigger_cleanup_rate_limits
  AFTER INSERT ON public.contact_rate_limits
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.cleanup_old_rate_limits();
