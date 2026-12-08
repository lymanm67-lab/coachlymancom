DROP POLICY "Anyone can read approved committee names" ON public.ebn_tbar_public_members;
CREATE POLICY "Private Bulletin owner reads approved committee names"
ON public.ebn_tbar_public_members FOR SELECT TO authenticated
USING (auth.uid() = 'd258f5c1-4913-4a8f-a4d9-67eec80b9c14'::uuid AND public.has_role(auth.uid(), 'admin'::public.app_role));
REVOKE ALL ON public.ebn_tbar_public_members FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.ebn_tbar_public_members TO authenticated;
GRANT ALL ON public.ebn_tbar_public_members TO service_role;
REVOKE EXECUTE ON FUNCTION public.ebn_tbar_approved_members() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ebn_tbar_approved_members() TO authenticated, service_role;

-- Exercise the live invoker reader and RLS without changing any records.
DO $test$
DECLARE
  expected_count bigint;
  actual_count bigint;
  original_claims text := current_setting('request.jwt.claims', true);
BEGIN
  SELECT count(*) INTO expected_count FROM public.ebn_tbar_public_members;
  IF has_table_privilege('anon', 'public.ebn_tbar_public_members', 'SELECT') OR
     has_function_privilege('anon', 'public.ebn_tbar_approved_members()', 'EXECUTE') THEN
    RAISE EXCEPTION 'Anonymous committee access remains';
  END IF;
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  PERFORM set_config('role', 'authenticated', true);
  SELECT count(*) INTO actual_count FROM public.ebn_tbar_public_members;
  IF actual_count <> 0 THEN RAISE EXCEPTION 'Non-owner can read committee rows'; END IF;
  SELECT count(*) INTO actual_count FROM public.ebn_tbar_approved_members();
  IF actual_count <> 0 THEN RAISE EXCEPTION 'Non-owner reader exposes members'; END IF;
  PERFORM set_config('request.jwt.claims', '{"sub":"d258f5c1-4913-4a8f-a4d9-67eec80b9c14","role":"authenticated"}', true);
  SELECT count(*) INTO actual_count FROM public.ebn_tbar_public_members;
  IF actual_count <> expected_count THEN RAISE EXCEPTION 'Owner cannot read saved members'; END IF;
  SELECT count(*) INTO actual_count FROM public.ebn_tbar_approved_members();
  IF actual_count <> expected_count THEN RAISE EXCEPTION 'Owner reader loses saved members'; END IF;
  PERFORM set_config('role', 'none', true);
  PERFORM set_config('request.jwt.claims', coalesce(original_claims, ''), true);
END;
$test$;