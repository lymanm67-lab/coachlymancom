-- Survey rows: owner only (was Hub editors and above).
DROP POLICY IF EXISTS "Hub editors can read T-BAR surveys" ON public.ebn_tbar_surveys;
CREATE POLICY "Private Bulletin owner reads T-BAR surveys"
  ON public.ebn_tbar_surveys FOR SELECT TO authenticated
  USING (auth.uid() = 'd258f5c1-4913-4a8f-a4d9-67eec80b9c14'::uuid AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- Cleaned comments: owner only (was public).
DROP POLICY IF EXISTS "Visitors read only redacted survey comments" ON public.ebn_tbar_public_comments;
CREATE POLICY "Private Bulletin owner reads survey comments"
  ON public.ebn_tbar_public_comments FOR SELECT TO authenticated
  USING (auth.uid() = 'd258f5c1-4913-4a8f-a4d9-67eec80b9c14'::uuid AND public.has_role(auth.uid(), 'admin'::public.app_role));
REVOKE SELECT ON public.ebn_tbar_public_comments FROM anon;
REVOKE EXECUTE ON FUNCTION public.ebn_tbar_change_comments() FROM PUBLIC, anon;

-- Totals: answered only for the owner, the service role or direct database sessions.
CREATE OR REPLACE FUNCTION public.ebn_tbar_survey_summary()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case when (
    coalesce(auth.uid() = 'd258f5c1-4913-4a8f-a4d9-67eec80b9c14'::uuid and public.has_role(auth.uid(), 'admin'::public.app_role), false)
    or coalesce(auth.role(), '') = 'service_role'
    or session_user <> 'authenticator'
  ) then jsonb_build_object(
    'total', (select count(*) from public.ebn_tbar_surveys),
    'updated_at', (select max(created_at) from public.ebn_tbar_surveys),
    'volunteers', (select count(*) from public.ebn_tbar_surveys where volunteer),
    'sponsors', (select count(*) from public.ebn_tbar_surveys where sponsor),
    'comments', (select count(*) from public.ebn_tbar_surveys where coalesce(btrim(change_note), '') <> ''),
    'memorable_responses', (select count(*) from public.ebn_tbar_surveys where cardinality(memorable) > 0),
    'memorable', coalesce((
      select jsonb_object_agg(v, n) from (
        select v, count(*) as n from public.ebn_tbar_surveys, unnest(memorable) as v group by v
      ) m), '{}'::jsonb),
    'answers', coalesce((
      select jsonb_object_agg(q, vals) from (
        select q, jsonb_object_agg(v, n) as vals from (
          select x.q, x.v, count(*) as n
          from public.ebn_tbar_surveys s
          cross join lateral (values
            ('connection', s.connection), ('attended', s.attended), ('daytime', s.daytime),
            ('greek', s.greek), ('party', s.party), ('lodging', s.lodging),
            ('payment_plan', s.payment_plan), ('recognition', s.recognition),
            ('basic_view', s.basic_view), ('all_access_view', s.all_access_view), ('vip_view', s.vip_view)
          ) as x(q, v)
          where x.v is not null and x.v <> ''
          group by x.q, x.v
        ) t group by q
      ) u), '{}'::jsonb)
  ) end;
$function$;
REVOKE EXECUTE ON FUNCTION public.ebn_tbar_survey_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ebn_tbar_survey_summary() TO authenticated, service_role;