
DROP FUNCTION IF EXISTS public.get_agreement_by_token(text);
DROP FUNCTION IF EXISTS public.get_promissory_note_by_token(text);
DROP FUNCTION IF EXISTS public.get_proposal_by_token(text);

CREATE FUNCTION public.get_agreement_by_token(_token text)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT to_jsonb(a) || jsonb_build_object(
    'clients', (SELECT jsonb_build_object('name', c.name, 'company', c.company, 'email', c.email)
                FROM public.clients c WHERE c.id = a.client_id)
  )
  FROM public.agreements a
  WHERE a.share_token = _token
  LIMIT 1;
$$;

CREATE FUNCTION public.get_promissory_note_by_token(_token text)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'note', to_jsonb(n) || jsonb_build_object(
      'clients', (SELECT jsonb_build_object('name', c.name, 'company', c.company)
                  FROM public.clients c WHERE c.id = n.client_id)
    ),
    'payments', COALESCE((
      SELECT jsonb_agg(to_jsonb(p) ORDER BY p.payment_number)
      FROM public.promissory_payments p WHERE p.note_id = n.id
    ), '[]'::jsonb)
  )
  FROM public.promissory_notes n
  WHERE n.share_token = _token
  LIMIT 1;
$$;

CREATE FUNCTION public.get_proposal_by_token(_token text)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'proposal', to_jsonb(p) || jsonb_build_object(
      'clients', (SELECT jsonb_build_object('name', c.name, 'company', c.company, 'email', c.email, 'state', c.state)
                  FROM public.clients c WHERE c.id = p.client_id)
    ),
    'sections', COALESCE((
      SELECT jsonb_agg(to_jsonb(s) ORDER BY s.sort_order)
      FROM public.proposal_sections s WHERE s.proposal_id = p.id
    ), '[]'::jsonb),
    'line_items', COALESCE((
      SELECT jsonb_agg(to_jsonb(li) ORDER BY li.sort_order)
      FROM public.proposal_line_items li WHERE li.proposal_id = p.id
    ), '[]'::jsonb)
  )
  FROM public.proposals p
  WHERE p.share_token = _token
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_agreement_by_token(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_promissory_note_by_token(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_proposal_by_token(text) TO anon, authenticated;
