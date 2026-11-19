CREATE OR REPLACE FUNCTION public.ebn_tbar_committee_daily()
RETURNS TABLE(day date, requests integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (created_at AT TIME ZONE 'America/New_York')::date AS day, count(*)::int AS requests
  FROM public.ebn_volunteer_signups
  WHERE event_key = 'tbar-committee'
    AND coalesce(review_status, 'pending') <> 'hidden'
    AND created_at >= now() - interval '31 days'
  GROUP BY 1 ORDER BY 1
$$;
REVOKE ALL ON FUNCTION public.ebn_tbar_committee_daily() FROM public;
GRANT EXECUTE ON FUNCTION public.ebn_tbar_committee_daily() TO anon, authenticated;