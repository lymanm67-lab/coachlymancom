
-- Newsletter reactions (anonymous: like + heart)
CREATE TABLE public.newsletter_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('like','heart')),
  fingerprint text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (slug, kind, fingerprint)
);
CREATE INDEX idx_newsletter_reactions_slug ON public.newsletter_reactions(slug);

GRANT SELECT, INSERT, DELETE ON public.newsletter_reactions TO anon, authenticated;
GRANT ALL ON public.newsletter_reactions TO service_role;

ALTER TABLE public.newsletter_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view reactions"
  ON public.newsletter_reactions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can add a reaction"
  ON public.newsletter_reactions FOR INSERT
  WITH CHECK (
    length(slug) > 0 AND length(slug) < 200
    AND length(fingerprint) > 0 AND length(fingerprint) < 100
  );

CREATE POLICY "Anyone can remove their own reaction by fingerprint"
  ON public.newsletter_reactions FOR DELETE
  USING (true);

-- Newsletter comments (signed-in only)
CREATE TABLE public.newsletter_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  body text NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_newsletter_comments_slug ON public.newsletter_comments(slug, created_at DESC);

GRANT SELECT ON public.newsletter_comments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.newsletter_comments TO authenticated;
GRANT ALL ON public.newsletter_comments TO service_role;

ALTER TABLE public.newsletter_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read comments"
  ON public.newsletter_comments FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can post comments"
  ON public.newsletter_comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can edit their own comments"
  ON public.newsletter_comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users or admins can delete a comment"
  ON public.newsletter_comments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_newsletter_comments_updated_at
  BEFORE UPDATE ON public.newsletter_comments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
