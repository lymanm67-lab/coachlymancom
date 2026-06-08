
-- 1) Drop broad anon SELECT policies that exposed full tables
DROP POLICY IF EXISTS "Anyone can view agreements via share token" ON public.agreements;
DROP POLICY IF EXISTS "Read clarity score by share token" ON public.clarity_scores;
DROP POLICY IF EXISTS "Anon read by share token" ON public.offer_launches;
DROP POLICY IF EXISTS "Anon view notes by share token" ON public.promissory_notes;
DROP POLICY IF EXISTS "Anon view payments by note share token" ON public.promissory_payments;
DROP POLICY IF EXISTS "Anon view proposals by share token" ON public.proposals;
DROP POLICY IF EXISTS "Anon view sections by parent share token" ON public.proposal_sections;
DROP POLICY IF EXISTS "Anon view line_items by parent share token" ON public.proposal_line_items;

-- 2) Security-definer lookup functions keyed by exact share_token
CREATE OR REPLACE FUNCTION public.get_agreement_by_token(_token text)
RETURNS SETOF public.agreements
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT * FROM public.agreements WHERE share_token = _token LIMIT 1; $$;

CREATE OR REPLACE FUNCTION public.get_clarity_score_by_token(_token text)
RETURNS SETOF public.clarity_scores
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT * FROM public.clarity_scores WHERE share_token = _token LIMIT 1; $$;

CREATE OR REPLACE FUNCTION public.get_offer_launch_by_token(_token text)
RETURNS SETOF public.offer_launches
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT * FROM public.offer_launches WHERE share_token = _token LIMIT 1; $$;

CREATE OR REPLACE FUNCTION public.get_promissory_note_by_token(_token text)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'note', to_jsonb(n),
    'payments', COALESCE((
      SELECT jsonb_agg(to_jsonb(p) ORDER BY p.payment_number)
      FROM public.promissory_payments p WHERE p.note_id = n.id
    ), '[]'::jsonb)
  )
  FROM public.promissory_notes n
  WHERE n.share_token = _token
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.get_proposal_by_token(_token text)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'proposal', to_jsonb(p),
    'sections', COALESCE((
      SELECT jsonb_agg(to_jsonb(s) ORDER BY s.sort_order)
      FROM public.proposal_sections s WHERE s.proposal_id = p.id
    ), '[]'::jsonb),
    'line_items', COALESCE((
      SELECT jsonb_agg(to_jsonb(li))
      FROM public.proposal_line_items li WHERE li.proposal_id = p.id
    ), '[]'::jsonb)
  )
  FROM public.proposals p
  WHERE p.share_token = _token
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_agreement_by_token(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_clarity_score_by_token(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_offer_launch_by_token(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_promissory_note_by_token(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_proposal_by_token(text) TO anon, authenticated;

-- 3) scheduling_hosts: remove OAuth refresh token exposure
DROP POLICY IF EXISTS "Public can view active hosts" ON public.scheduling_hosts;
CREATE POLICY "Public can view active hosts"
  ON public.scheduling_hosts
  FOR SELECT
  TO anon, authenticated
  USING (active = true);

REVOKE SELECT (google_refresh_token, outlook_refresh_token)
  ON public.scheduling_hosts FROM anon, authenticated, PUBLIC;
GRANT SELECT (google_refresh_token, outlook_refresh_token)
  ON public.scheduling_hosts TO service_role;
