
-- YouTube auto-publish queue
CREATE TABLE public.youtube_publish_queue (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  video_url TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  playlist_key TEXT,
  category_id TEXT DEFAULT '22',
  privacy_status TEXT DEFAULT 'public',
  pillar TEXT,
  source_type TEXT DEFAULT 'manual', -- 'manual', 'vsl', 'blog', 'social'
  source_id TEXT,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'queued', -- 'queued', 'uploading', 'published', 'failed'
  youtube_video_id TEXT,
  youtube_url TEXT,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  published_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_yt_queue_status ON public.youtube_publish_queue(status);
CREATE INDEX idx_yt_queue_scheduled ON public.youtube_publish_queue(scheduled_at) WHERE status = 'queued';

ALTER TABLE public.youtube_publish_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage YouTube queue" ON public.youtube_publish_queue
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
