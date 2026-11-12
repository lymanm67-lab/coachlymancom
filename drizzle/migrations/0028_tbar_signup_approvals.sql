ALTER TABLE public.ebn_volunteer_signups
  ADD COLUMN IF NOT EXISTS review_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_by uuid;

ALTER TABLE public.ebn_volunteer_signups
  ADD CONSTRAINT ebn_volunteer_signups_review_status_chk CHECK (review_status IN ('pending','approved','hidden'));

-- Sign-ups already added to the committee by hand count as approved.
UPDATE public.ebn_volunteer_signups SET review_status = 'approved', reviewed_at = now()
WHERE event_key = 'tbar-committee';

GRANT SELECT ON public.ebn_volunteer_signups TO authenticated;
REVOKE UPDATE ON public.ebn_volunteer_signups FROM authenticated;
GRANT UPDATE (review_status, reviewed_at, reviewed_by) ON public.ebn_volunteer_signups TO authenticated;
GRANT ALL ON public.ebn_volunteer_signups TO service_role;

CREATE POLICY "Hub approvers can review volunteer signups"
ON public.ebn_volunteer_signups FOR UPDATE TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 4)
WITH CHECK (public.ebn_level_rank(auth.uid()) >= 4);

-- Public, contact-free list of approved T-BAR committee sign-ups.
CREATE OR REPLACE FUNCTION public.ebn_tbar_approved_members()
RETURNS TABLE(name text, committee text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT s.name, s.committee FROM public.ebn_volunteer_signups s
  WHERE s.event_key = 'tbar-committee' AND s.review_status = 'approved'
  ORDER BY s.reviewed_at NULLS LAST, s.created_at
$$;
REVOKE ALL ON FUNCTION public.ebn_tbar_approved_members() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ebn_tbar_approved_members() TO anon, authenticated;