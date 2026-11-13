-- Role checks: only answer for yourself, unless called by the server itself.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
  AND (
    _user_id = auth.uid()
    OR coalesce(auth.role(), '') = 'service_role'
    OR session_user <> 'authenticator'
  )
$function$;

CREATE OR REPLACE FUNCTION public.ebn_level_rank(_uid uuid)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN NOT (_uid = auth.uid() OR coalesce(auth.role(), '') = 'service_role' OR session_user <> 'authenticator') THEN 0
    WHEN public.has_role(_uid, 'admin') THEN 5
    ELSE COALESCE((SELECT CASE level WHEN 'viewer' THEN 1 WHEN 'contributor' THEN 2 WHEN 'editor' THEN 3 WHEN 'approver' THEN 4 WHEN 'webmaster' THEN 5 END
                   FROM public.ebn_member_roles WHERE user_id = _uid), 0)
  END
$function$;

CREATE OR REPLACE FUNCTION public.get_daily_ai_usage(_user_id uuid)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN NOT (_user_id = auth.uid() OR coalesce(auth.role(), '') = 'service_role' OR session_user <> 'authenticator') THEN 0
    ELSE (SELECT COALESCE(SUM(call_count), 0)::integer
          FROM public.ai_usage_log
          WHERE user_id = _user_id
            AND usage_date = (now() AT TIME ZONE 'UTC')::date
            AND cache_hit = false)
  END
$function$;

REVOKE EXECUTE ON FUNCTION public.get_daily_ai_usage(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_daily_ai_usage(uuid) TO authenticated, service_role;

-- Lead score: admins and server jobs only.
CREATE OR REPLACE FUNCTION public.compute_lead_score(p_email text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_score integer := 0;
  v_signals jsonb := '{}'::jsonb;
BEGIN
  IF NOT (coalesce(auth.role(), '') = 'service_role'
          OR session_user <> 'authenticator'
          OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF EXISTS (SELECT 1 FROM compliance_scorecard_results WHERE email = p_email) THEN
    v_score := v_score + 25;
    v_signals := v_signals || '{"assessment": true}'::jsonb;
  END IF;
  IF EXISTS (SELECT 1 FROM webinar_registrations WHERE email = p_email) THEN
    v_score := v_score + 20;
    v_signals := v_signals || '{"webinar": true}'::jsonb;
  END IF;
  IF EXISTS (SELECT 1 FROM consulting_applications WHERE email = p_email) THEN
    v_score := v_score + 30;
    v_signals := v_signals || '{"application": true}'::jsonb;
  END IF;
  IF EXISTS (SELECT 1 FROM funnel_leads WHERE email = p_email) THEN
    v_score := v_score + 10;
    v_signals := v_signals || '{"funnel_lead": true}'::jsonb;
  END IF;
  IF EXISTS (SELECT 1 FROM funnel_leads WHERE email = p_email AND converted = true) THEN
    v_score := v_score + 15;
    v_signals := v_signals || '{"converted": true}'::jsonb;
  END IF;
  IF EXISTS (SELECT 1 FROM email_subscribers WHERE email = p_email) THEN
    v_score := v_score + 5;
    v_signals := v_signals || '{"subscriber": true}'::jsonb;
  END IF;
  IF EXISTS (SELECT 1 FROM broadcast_contacts WHERE email = p_email) THEN
    v_score := v_score + 5;
    v_signals := v_signals || '{"broadcast_contact": true}'::jsonb;
  END IF;

  INSERT INTO lead_scores (email, score, signals, updated_at)
  VALUES (p_email, v_score, v_signals, now())
  ON CONFLICT (email) DO UPDATE SET score = v_score, signals = v_signals, updated_at = now();

  RETURN v_score;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.compute_lead_score(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.compute_lead_score(text) TO authenticated, service_role;

-- Intake answers are now saved by the booking step itself.
REVOKE EXECUTE ON FUNCTION public.submit_intake(uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_intake(uuid, jsonb) TO service_role;

-- Newsletter reactions: hide each reader's private fingerprint.
REVOKE SELECT ON public.newsletter_reactions FROM anon, authenticated;
GRANT SELECT (id, slug, kind, created_at) ON public.newsletter_reactions TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.my_newsletter_reactions(_slug text, _fingerprint text)
 RETURNS SETOF text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT DISTINCT kind FROM public.newsletter_reactions
  WHERE slug = _slug AND fingerprint = _fingerprint AND length(coalesce(_fingerprint, '')) >= 16;
$function$;

REVOKE EXECUTE ON FUNCTION public.my_newsletter_reactions(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_newsletter_reactions(text, text) TO anon, authenticated, service_role;