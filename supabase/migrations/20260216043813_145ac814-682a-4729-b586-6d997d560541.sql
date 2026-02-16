
-- Create the update function first
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Blog posts table
CREATE TABLE public.blog_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Leadership',
  image_url TEXT,
  seo_title TEXT,
  seo_description TEXT,
  social_caption TEXT,
  email_summary TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  auto_publish BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- AI content tasks table
CREATE TABLE public.ai_content_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_type TEXT NOT NULL CHECK (task_type IN ('blog_post', 'seo_meta', 'social_caption', 'email_draft', 'content_suggestion')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  input_data JSONB DEFAULT '{}'::jsonb,
  output_data JSONB DEFAULT '{}'::jsonb,
  related_post_id UUID REFERENCES public.blog_posts(id) ON DELETE SET NULL,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_content_tasks ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Published posts are viewable by everyone"
  ON public.blog_posts FOR SELECT USING (status = 'published');

CREATE POLICY "All posts viewable for admin"
  ON public.blog_posts FOR SELECT USING (true);

CREATE POLICY "Allow public insert on blog_posts"
  ON public.blog_posts FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on blog_posts"
  ON public.blog_posts FOR UPDATE USING (true);

CREATE POLICY "Allow public delete on blog_posts"
  ON public.blog_posts FOR DELETE USING (true);

CREATE POLICY "AI tasks are viewable by everyone"
  ON public.ai_content_tasks FOR SELECT USING (true);

CREATE POLICY "Allow public insert on ai_content_tasks"
  ON public.ai_content_tasks FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on ai_content_tasks"
  ON public.ai_content_tasks FOR UPDATE USING (true);

-- Indexes
CREATE INDEX idx_blog_posts_status ON public.blog_posts(status);
CREATE INDEX idx_blog_posts_slug ON public.blog_posts(slug);
CREATE INDEX idx_blog_posts_category ON public.blog_posts(category);
CREATE INDEX idx_ai_tasks_status ON public.ai_content_tasks(status);
CREATE INDEX idx_ai_tasks_type ON public.ai_content_tasks(task_type);

-- Timestamp trigger
CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
