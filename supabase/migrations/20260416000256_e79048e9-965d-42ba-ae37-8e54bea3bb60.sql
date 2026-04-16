
-- Content performance tracking for blog posts
CREATE TABLE public.content_performance (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  content_type TEXT NOT NULL DEFAULT 'blog', -- 'blog' or 'social'
  content_id TEXT NOT NULL,
  title TEXT,
  pillar TEXT,
  platform TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  views INTEGER DEFAULT 0,
  unique_visitors INTEGER DEFAULT 0,
  avg_time_on_page_seconds INTEGER DEFAULT 0,
  bounce_rate NUMERIC(5,2) DEFAULT 0,
  likes INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  click_through_rate NUMERIC(5,2) DEFAULT 0,
  search_impressions INTEGER DEFAULT 0,
  search_clicks INTEGER DEFAULT 0,
  avg_position NUMERIC(5,1) DEFAULT 0,
  target_keyword TEXT,
  keyword_position INTEGER,
  email_signups INTEGER DEFAULT 0,
  funnel_entries INTEGER DEFAULT 0,
  app_downloads INTEGER DEFAULT 0,
  revenue_cents INTEGER DEFAULT 0,
  traffic_source TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Weekly report snapshots
CREATE TABLE public.weekly_content_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  report_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_views INTEGER DEFAULT 0,
  total_engagement INTEGER DEFAULT 0,
  total_conversions INTEGER DEFAULT 0,
  top_performing_content TEXT,
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_content_performance_date ON public.content_performance(date);
CREATE INDEX idx_content_performance_type ON public.content_performance(content_type);
CREATE INDEX idx_content_performance_pillar ON public.content_performance(pillar);
CREATE INDEX idx_weekly_content_reports_week ON public.weekly_content_reports(week_start);

-- RLS
ALTER TABLE public.content_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_content_reports ENABLE ROW LEVEL SECURITY;

-- Admin-only access
CREATE POLICY "Admins can manage content performance" ON public.content_performance
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage weekly reports" ON public.weekly_content_reports
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
