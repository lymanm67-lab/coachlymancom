ALTER TABLE public.ebn_volunteer_signups ADD COLUMN IF NOT EXISTS approved_role text CHECK (approved_role IN ('chair','member'));

UPDATE public.ebn_volunteer_signups s SET approved_role = 'chair'
WHERE s.event_key = 'tbar-committee' AND s.review_status = 'approved' AND s.requested_role = 'chair'
  AND EXISTS (SELECT 1 FROM public.ebn_tbar_filled_chairs f WHERE f.committee = s.committee);

DROP FUNCTION IF EXISTS public.ebn_tbar_approved_members();
CREATE FUNCTION public.ebn_tbar_approved_members()
RETURNS TABLE(name text, committee text, role text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT s.name, s.committee, coalesce(s.approved_role, 'member') FROM public.ebn_volunteer_signups s
  WHERE s.event_key = 'tbar-committee' AND s.review_status = 'approved'
  ORDER BY s.reviewed_at NULLS LAST, s.created_at
$$;
REVOKE ALL ON FUNCTION public.ebn_tbar_approved_members() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ebn_tbar_approved_members() TO anon, authenticated, service_role;