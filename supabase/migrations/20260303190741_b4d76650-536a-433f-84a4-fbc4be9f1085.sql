
-- Backlink targets: directory/citation sites to submit to
CREATE TABLE public.backlink_targets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  url text NOT NULL,
  category text NOT NULL DEFAULT 'directory',
  domain_authority integer DEFAULT 0,
  submission_url text,
  requires_approval boolean DEFAULT false,
  active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.backlink_targets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage backlink targets" ON public.backlink_targets
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Backlink submissions: track each submission attempt
CREATE TABLE public.backlink_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_id uuid REFERENCES public.backlink_targets(id) ON DELETE CASCADE NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  submitted_at timestamptz,
  verified_at timestamptz,
  live_url text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.backlink_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage backlink submissions" ON public.backlink_submissions
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- SEO chat messages for admin assistant
CREATE TABLE public.seo_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role text NOT NULL DEFAULT 'user',
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.seo_chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage seo chat" ON public.seo_chat_messages
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));
