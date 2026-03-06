
-- Drop old FKs pointing to auth.users
ALTER TABLE public.community_posts DROP CONSTRAINT community_posts_author_id_fkey;
ALTER TABLE public.post_comments DROP CONSTRAINT post_comments_author_id_fkey;

-- Add new FKs pointing to profiles.user_id
ALTER TABLE public.community_posts
  ADD CONSTRAINT community_posts_author_id_fkey
  FOREIGN KEY (author_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;

ALTER TABLE public.post_comments
  ADD CONSTRAINT post_comments_author_id_fkey
  FOREIGN KEY (author_id) REFERENCES public.profiles(user_id) ON DELETE CASCADE;
