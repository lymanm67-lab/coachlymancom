ALTER TABLE public.blog_posts 
  ADD COLUMN IF NOT EXISTS virality_score integer DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS syndicated_to text[] DEFAULT '{}'::text[];