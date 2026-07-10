CREATE OR REPLACE FUNCTION public.claim_sigma_slot(_first_name text, _last_name text, _email text, _phone text, _chapter text, _line_name text, _crossing_year text, _address_line1 text, _address_line2 text, _city text, _state text, _postal_code text, _country text, _post_url text, _post_platform text, _ip_address text, _user_agent text, _testimonial text DEFAULT NULL)
 RETURNS TABLE(claim_id uuid, slot_number integer, status text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_count INTEGER;
  v_slot INTEGER;
  v_status TEXT;
  v_id UUID;
  v_existing UUID;
BEGIN
  SELECT c.id INTO v_existing FROM public.sigma_nashville_claims c WHERE lower(c.email) = lower(_email) LIMIT 1;
  IF v_existing IS NOT NULL THEN
    RAISE EXCEPTION 'duplicate_email';
  END IF;

  LOCK TABLE public.sigma_nashville_claims IN SHARE ROW EXCLUSIVE MODE;

  SELECT count(*) INTO v_count FROM public.sigma_nashville_claims c WHERE c.slot_number IS NOT NULL;

  IF v_count < 20 THEN
    v_slot := v_count + 1;
    v_status := 'pending_verification';
  ELSE
    v_slot := NULL;
    v_status := 'waitlisted';
  END IF;

  INSERT INTO public.sigma_nashville_claims (
    first_name, last_name, email, phone, chapter, line_name, crossing_year,
    address_line1, address_line2, city, state, postal_code, country,
    post_url, post_platform, slot_number, status, ip_address, user_agent, testimonial
  ) VALUES (
    _first_name, _last_name, _email, _phone, _chapter, _line_name, _crossing_year,
    _address_line1, _address_line2, _city, _state, _postal_code, COALESCE(_country, 'US'),
    _post_url, _post_platform, v_slot, v_status, _ip_address, _user_agent, NULLIF(btrim(_testimonial), '')
  ) RETURNING id INTO v_id;

  RETURN QUERY SELECT v_id, v_slot, v_status;
END;
$function$;