CREATE TABLE public.offer_launches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  email text,
  share_token text NOT NULL DEFAULT replace(gen_random_uuid()::text,'-',''),
  input jsonb NOT NULL,
  pillar text,
  status text NOT NULL DEFAULT 'completed',
  deck_outline jsonb,
  funnel_copy jsonb,
  vsl_script text,
  email_sequence jsonb,
  social_posts jsonb,
  roi_preset jsonb,
  elapsed_seconds int,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE UNIQUE INDEX offer_launches_share_token_idx ON public.offer_launches(share_token);
CREATE INDEX offer_launches_user_id_idx ON public.offer_launches(user_id);

ALTER TABLE public.offer_launches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read own launches"
  ON public.offer_launches FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins read all launches"
  ON public.offer_launches FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anon read by share token"
  ON public.offer_launches FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can insert (edge function uses service role anyway)"
  ON public.offer_launches FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);