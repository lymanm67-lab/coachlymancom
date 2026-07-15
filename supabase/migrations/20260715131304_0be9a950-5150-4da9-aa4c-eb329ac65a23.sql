
ALTER TABLE public.social_posts
  ADD COLUMN IF NOT EXISTS group_id uuid,
  ADD COLUMN IF NOT EXISTS approval_status text DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS approval_token text,
  ADD COLUMN IF NOT EXISTS approval_notes text,
  ADD COLUMN IF NOT EXISTS approver_email text;

CREATE INDEX IF NOT EXISTS idx_social_posts_group ON public.social_posts(group_id);
CREATE INDEX IF NOT EXISTS idx_social_posts_approval_token ON public.social_posts(approval_token);
CREATE INDEX IF NOT EXISTS idx_social_posts_scheduled ON public.social_posts(scheduled_for) WHERE status = 'scheduled';

-- Allow anonymous read of a post group by approval token (for shareable approval links)
CREATE OR REPLACE FUNCTION public.get_social_group_by_token(_token text)
RETURNS SETOF public.social_posts
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT * FROM public.social_posts WHERE approval_token = _token ORDER BY platform;
$$;

CREATE OR REPLACE FUNCTION public.set_social_group_approval(_token text, _status text, _notes text, _approver_email text)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE v_count integer;
BEGIN
  IF _status NOT IN ('approved','changes_requested','rejected') THEN
    RAISE EXCEPTION 'invalid status';
  END IF;
  UPDATE public.social_posts
    SET approval_status = _status,
        approval_notes = _notes,
        approver_email = _approver_email,
        updated_at = now()
  WHERE approval_token = _token;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;
