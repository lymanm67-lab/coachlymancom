-- blog_posts: Remove public write policies
DROP POLICY IF EXISTS "Allow public insert on blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Allow public update on blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Allow public delete on blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "All posts viewable for admin" ON public.blog_posts;

-- blog_posts: Add admin-only write policies
CREATE POLICY "Admins insert posts" ON public.blog_posts
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update posts" ON public.blog_posts
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete posts" ON public.blog_posts
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins select all posts" ON public.blog_posts
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ai_content_tasks: Remove public write policies
DROP POLICY IF EXISTS "Allow public insert on ai_content_tasks" ON public.ai_content_tasks;
DROP POLICY IF EXISTS "Allow public update on ai_content_tasks" ON public.ai_content_tasks;
DROP POLICY IF EXISTS "AI tasks are viewable by everyone" ON public.ai_content_tasks;

-- ai_content_tasks: Add admin-only policies
CREATE POLICY "Admins insert tasks" ON public.ai_content_tasks
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update tasks" ON public.ai_content_tasks
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins select tasks" ON public.ai_content_tasks
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));