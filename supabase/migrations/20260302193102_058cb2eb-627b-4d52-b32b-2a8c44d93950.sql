
-- Drop the overly permissive public write policies on blog_posts
DROP POLICY IF EXISTS "Allow public insert on blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Allow public update on blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Allow public delete on blog_posts" ON public.blog_posts;
