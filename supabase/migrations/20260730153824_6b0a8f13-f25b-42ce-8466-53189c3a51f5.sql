
-- 1. affiliate_commission_rates: remove public read
DROP POLICY IF EXISTS "Public read commission rates" ON public.affiliate_commission_rates;
CREATE POLICY "Authenticated read commission rates"
ON public.affiliate_commission_rates FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.affiliate_commission_rates FROM anon;

-- 2. quick_send_videos: remove blanket public SELECT, expose safe fields via definer RPC
DROP POLICY IF EXISTS "Public can view quick send videos by slug" ON public.quick_send_videos;
REVOKE SELECT ON public.quick_send_videos FROM anon;

CREATE OR REPLACE FUNCTION public.get_quick_send_video_by_slug(_slug text)
RETURNS TABLE(
  id uuid, slug text, title text, video_url text, mp4_url text,
  thumbnail_url text, gif_preview_url text, captions_url text,
  transcript_text text, transcript_segments jsonb, transcript_summary text,
  cta_label text, cta_url text, page_config jsonb, expires_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT v.id, v.slug, v.title, v.video_url, v.mp4_url, v.thumbnail_url,
         v.gif_preview_url, v.captions_url, v.transcript_text,
         v.transcript_segments, v.transcript_summary, v.cta_label, v.cta_url,
         v.page_config, v.expires_at
  FROM public.quick_send_videos v
  WHERE v.slug = _slug
    AND v.is_archived = false
    AND v.password_hash IS NULL
    AND (v.expires_at IS NULL OR v.expires_at > now())
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_quick_send_video_by_slug(text) TO anon, authenticated;

-- 3. newsletter_comments: block PII in publicly readable fields
CREATE OR REPLACE FUNCTION public.validate_newsletter_comment()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.display_name := left(btrim(COALESCE(NEW.display_name, 'Reader')), 60);
  IF NEW.display_name = '' THEN NEW.display_name := 'Reader'; END IF;
  IF NEW.display_name ~* '[[:alnum:]._%%+-]+@[[:alnum:].-]+\.[a-z]{2,}'
     OR NEW.display_name ~ '(\+?[0-9][0-9 ().-]{7,})' THEN
    NEW.display_name := 'Reader';
  END IF;
  IF NEW.body IS NULL OR length(btrim(NEW.body)) = 0 OR length(NEW.body) > 2000 THEN
    RAISE EXCEPTION 'comment must be 1 to 2000 characters';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_newsletter_comment_trg ON public.newsletter_comments;
CREATE TRIGGER validate_newsletter_comment_trg
BEFORE INSERT OR UPDATE ON public.newsletter_comments
FOR EACH ROW EXECUTE FUNCTION public.validate_newsletter_comment();
