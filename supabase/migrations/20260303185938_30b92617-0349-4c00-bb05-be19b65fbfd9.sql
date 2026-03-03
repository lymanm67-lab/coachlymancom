
-- Content plans table for 30-day SEO content calendars
CREATE TABLE public.content_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_url text NOT NULL,
  site_analysis jsonb DEFAULT '{}'::jsonb,
  plan_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.content_plans ENABLE ROW LEVEL SECURITY;

-- Admin-only policies
CREATE POLICY "Admins select plans" ON public.content_plans FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins insert plans" ON public.content_plans FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins update plans" ON public.content_plans FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins delete plans" ON public.content_plans FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

-- Add target_keyword column to blog_posts for tracking which search term each article targets
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS target_keyword text;
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS word_count integer;
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS content_plan_id uuid REFERENCES public.content_plans(id) ON DELETE SET NULL;

-- Trigger for updated_at
CREATE TRIGGER update_content_plans_updated_at
  BEFORE UPDATE ON public.content_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
