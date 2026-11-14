DROP POLICY IF EXISTS "Anyone can see which chair seats are filled" ON public.ebn_tbar_filled_chairs;

CREATE POLICY "Approvers read filled chair seats"
ON public.ebn_tbar_filled_chairs
FOR SELECT
TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 4);

REVOKE SELECT ON public.ebn_tbar_filled_chairs FROM anon;

-- Public list of filled seats: committee names only, never who marked them or when.
CREATE OR REPLACE FUNCTION public.ebn_tbar_filled_chair_names()
RETURNS SETOF text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT committee FROM public.ebn_tbar_filled_chairs ORDER BY committee
$$;

REVOKE ALL ON FUNCTION public.ebn_tbar_filled_chair_names() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ebn_tbar_filled_chair_names() TO anon, authenticated, service_role;