
-- 1) Column-level security: hide OAuth tokens from browser clients while keeping non-sensitive columns readable
REVOKE SELECT ON public.host_google_accounts FROM authenticated;
GRANT SELECT (id, host_id, google_email, calendar_id, is_primary, connected_at, created_at) ON public.host_google_accounts TO authenticated;

REVOKE SELECT ON public.host_outlook_accounts FROM authenticated;
GRANT SELECT (id, host_id, outlook_email, calendar_id, is_primary, connected_at, created_at) ON public.host_outlook_accounts TO authenticated;

REVOKE SELECT ON public.social_connections FROM authenticated;
GRANT SELECT (id, user_id, platform, platform_user_id, platform_username, token_expires_at, page_id, scopes, is_active, metadata_json, created_at, updated_at) ON public.social_connections TO authenticated;

-- 2) Newsletter reactions: remove blanket DELETE policy, replace with SECURITY DEFINER RPC
DROP POLICY IF EXISTS "Anyone can remove their own reaction by fingerprint" ON public.newsletter_reactions;

CREATE OR REPLACE FUNCTION public.delete_newsletter_reaction(_slug text, _kind text, _fingerprint text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.newsletter_reactions
  WHERE slug = _slug
    AND kind = _kind
    AND fingerprint = _fingerprint;
$$;

GRANT EXECUTE ON FUNCTION public.delete_newsletter_reaction(text, text, text) TO anon, authenticated;

-- 3) Proposals: remove anon UPDATE policy; route signing through token-validated RPCs
DROP POLICY IF EXISTS "Anon sign proposals" ON public.proposals;

CREATE OR REPLACE FUNCTION public.mark_proposal_viewed(_token text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.proposals
  SET status = 'viewed', viewed_at = now()
  WHERE share_token = _token AND status = 'sent';
$$;

CREATE OR REPLACE FUNCTION public.accept_proposal_by_token(_token text, _signer_name text, _signature_data_url text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _signer_name IS NULL OR length(trim(_signer_name)) = 0 THEN
    RAISE EXCEPTION 'signer name required';
  END IF;
  UPDATE public.proposals
  SET status = 'accepted',
      accepted_at = now(),
      signed_at = now(),
      signer_name = trim(_signer_name),
      signature_data_url = _signature_data_url
  WHERE share_token = _token
    AND status IN ('sent','viewed');
  IF NOT FOUND THEN
    RAISE EXCEPTION 'proposal not found or not in signable state';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.decline_proposal_by_token(_token text, _reason text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.proposals
  SET status = 'declined',
      declined_at = now(),
      decline_reason = _reason
  WHERE share_token = _token
    AND status IN ('sent','viewed');
  IF NOT FOUND THEN
    RAISE EXCEPTION 'proposal not found or not in signable state';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.mark_proposal_viewed(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.accept_proposal_by_token(text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.decline_proposal_by_token(text, text) TO anon, authenticated;
