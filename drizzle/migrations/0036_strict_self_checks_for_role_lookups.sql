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
    coalesce(_user_id = auth.uid(), false)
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
    WHEN NOT (coalesce(_uid = auth.uid(), false) OR coalesce(auth.role(), '') = 'service_role' OR session_user <> 'authenticator') THEN 0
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
    WHEN NOT (coalesce(_user_id = auth.uid(), false) OR coalesce(auth.role(), '') = 'service_role' OR session_user <> 'authenticator') THEN 0
    ELSE (SELECT COALESCE(SUM(call_count), 0)::integer
          FROM public.ai_usage_log
          WHERE user_id = _user_id
            AND usage_date = (now() AT TIME ZONE 'UTC')::date
            AND cache_hit = false)
  END
$function$;