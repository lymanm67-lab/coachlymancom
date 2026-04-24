-- Meta pages (Instagram Business + Facebook Page connections)
CREATE TABLE public.meta_pages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_name TEXT NOT NULL,
  fb_page_id TEXT NOT NULL UNIQUE,
  ig_business_account_id TEXT,
  page_access_token TEXT NOT NULL,
  webhook_verify_token TEXT NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', ''),
  active BOOLEAN NOT NULL DEFAULT true,
  last_webhook_at TIMESTAMPTZ,
  last_error TEXT,
  channel_id UUID REFERENCES public.social_channels(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.meta_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage meta_pages"
ON public.meta_pages
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_meta_pages_updated_at
BEFORE UPDATE ON public.meta_pages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add Meta-specific message correlation columns
ALTER TABLE public.social_messages
  ADD COLUMN IF NOT EXISTS meta_comment_id TEXT,
  ADD COLUMN IF NOT EXISTS meta_post_id TEXT;

CREATE INDEX IF NOT EXISTS idx_social_messages_meta_comment ON public.social_messages(meta_comment_id);