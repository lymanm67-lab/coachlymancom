-- AI response cache (shared across users — keyed by prompt hash)
CREATE TABLE public.ai_response_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_key text NOT NULL UNIQUE,
  function_name text NOT NULL,
  model text,
  response jsonb NOT NULL,
  hit_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours')
);

CREATE INDEX idx_ai_cache_key ON public.ai_response_cache(cache_key);
CREATE INDEX idx_ai_cache_expires ON public.ai_response_cache(expires_at);

ALTER TABLE public.ai_response_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view cache"
  ON public.ai_response_cache FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- AI usage log per user per day
CREATE TABLE public.ai_usage_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  function_name text NOT NULL,
  model text,
  usage_date date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  call_count integer NOT NULL DEFAULT 1,
  cache_hit boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_ai_usage_user_date ON public.ai_usage_log(user_id, usage_date);
CREATE INDEX idx_ai_usage_date ON public.ai_usage_log(usage_date);

ALTER TABLE public.ai_usage_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own usage"
  ON public.ai_usage_log FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all usage"
  ON public.ai_usage_log FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Helper: check daily usage for a user
CREATE OR REPLACE FUNCTION public.get_daily_ai_usage(_user_id uuid)
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(SUM(call_count), 0)::integer
  FROM public.ai_usage_log
  WHERE user_id = _user_id
    AND usage_date = (now() AT TIME ZONE 'UTC')::date
    AND cache_hit = false
$$;

-- Helper: cleanup expired cache (call from cron or manually)
CREATE OR REPLACE FUNCTION public.cleanup_ai_cache()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM public.ai_response_cache WHERE expires_at < now();
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;