
ALTER TABLE public.newsletter_signups
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS interests text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS challenge text;

CREATE INDEX IF NOT EXISTS newsletter_signups_interests_idx
  ON public.newsletter_signups USING gin (interests);

ALTER TABLE public.newsletter_issues
  ADD COLUMN IF NOT EXISTS theme text,
  ADD COLUMN IF NOT EXISTS think_md text,
  ADD COLUMN IF NOT EXISTS act_md text,
  ADD COLUMN IF NOT EXISTS lead_md text,
  ADD COLUMN IF NOT EXISTS challenge_action text,
  ADD COLUMN IF NOT EXISTS challenge_question text,
  ADD COLUMN IF NOT EXISTS featured_resource_label text,
  ADD COLUMN IF NOT EXISTS featured_resource_description text,
  ADD COLUMN IF NOT EXISTS featured_resource_url text,
  ADD COLUMN IF NOT EXISTS cta_label text,
  ADD COLUMN IF NOT EXISTS cta_url text,
  ADD COLUMN IF NOT EXISTS audience_segments text[] NOT NULL DEFAULT '{all}',
  ADD COLUMN IF NOT EXISTS connected_podcast_episode_id uuid,
  ADD COLUMN IF NOT EXISTS connected_blog_slug text;

CREATE INDEX IF NOT EXISTS newsletter_issues_segments_idx
  ON public.newsletter_issues USING gin (audience_segments);
