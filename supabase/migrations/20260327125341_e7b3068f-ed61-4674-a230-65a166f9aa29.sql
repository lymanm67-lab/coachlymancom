CREATE TABLE public.ai_toolbox_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  url text NOT NULL,
  icon_emoji text DEFAULT '🔗',
  description text,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.ai_toolbox_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own toolbox links"
  ON public.ai_toolbox_links
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());