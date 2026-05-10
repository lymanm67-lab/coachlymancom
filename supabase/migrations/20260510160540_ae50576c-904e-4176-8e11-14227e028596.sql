CREATE INDEX IF NOT EXISTS idx_social_posts_scheduled_due
  ON public.social_posts (scheduled_for)
  WHERE status = 'scheduled';