-- Comments: visitors see only valid comment text, never the author's account ID.
DROP POLICY IF EXISTS "Anyone can read comments" ON public.newsletter_comments;
CREATE POLICY "Visitors read valid comment text"
  ON public.newsletter_comments FOR SELECT
  TO anon, authenticated
  USING (length(btrim(body)) BETWEEN 1 AND 2000 AND length(slug) BETWEEN 1 AND 199);

REVOKE SELECT ON public.newsletter_comments FROM anon, authenticated;
GRANT SELECT (id, slug, display_name, body, created_at, updated_at) ON public.newsletter_comments TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.newsletter_comments TO authenticated;
GRANT ALL ON public.newsletter_comments TO service_role;

-- Lets a signed-in reader find their own comments (for the delete button) without exposing anyone's account ID.
CREATE OR REPLACE FUNCTION public.my_newsletter_comment_ids(_slug text)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.newsletter_comments
  WHERE slug = _slug AND auth.uid() IS NOT NULL AND user_id = auth.uid();
$$;
REVOKE ALL ON FUNCTION public.my_newsletter_comment_ids(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_newsletter_comment_ids(text) TO authenticated;

-- Reactions: visitors see only like/heart counts, never the browser fingerprints that could be used to remove someone else's reaction.
DROP POLICY IF EXISTS "Anyone can view reactions" ON public.newsletter_reactions;
CREATE POLICY "Visitors read like and heart reactions"
  ON public.newsletter_reactions FOR SELECT
  TO anon, authenticated
  USING (kind IN ('like', 'heart'));

REVOKE SELECT ON public.newsletter_reactions FROM anon, authenticated;
GRANT SELECT (id, slug, kind, created_at) ON public.newsletter_reactions TO anon, authenticated;
GRANT INSERT ON public.newsletter_reactions TO anon, authenticated;
GRANT ALL ON public.newsletter_reactions TO service_role;