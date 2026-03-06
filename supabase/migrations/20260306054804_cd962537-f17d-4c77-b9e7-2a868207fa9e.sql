
-- Broadcast contacts table (imported via CSV or collected from forms)
CREATE TABLE public.broadcast_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  name text,
  agency_name text,
  tags text[] DEFAULT '{}'::text[],
  status text NOT NULL DEFAULT 'active',
  source text DEFAULT 'csv_import',
  metadata_json jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT broadcast_contacts_email_unique UNIQUE (email)
);

-- Broadcast campaigns (one-off sends or sequence definitions)
CREATE TABLE public.broadcast_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject text NOT NULL,
  html_body text NOT NULL,
  campaign_type text NOT NULL DEFAULT 'one_off',
  segment_filter jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  scheduled_at timestamptz,
  sent_at timestamptz,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Broadcast sequences (drip/automation definitions)
CREATE TABLE public.broadcast_sequences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  trigger_type text NOT NULL DEFAULT 'webinar_registration',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Sequence steps (individual emails in a sequence)
CREATE TABLE public.broadcast_sequence_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sequence_id uuid REFERENCES public.broadcast_sequences(id) ON DELETE CASCADE NOT NULL,
  step_order integer NOT NULL DEFAULT 0,
  delay_hours integer NOT NULL DEFAULT 0,
  subject text NOT NULL,
  html_body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Send log (tracks every email sent)
CREATE TABLE public.broadcast_sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES public.broadcast_contacts(id) ON DELETE SET NULL,
  campaign_id uuid REFERENCES public.broadcast_campaigns(id) ON DELETE SET NULL,
  sequence_id uuid REFERENCES public.broadcast_sequences(id) ON DELETE SET NULL,
  step_id uuid REFERENCES public.broadcast_sequence_steps(id) ON DELETE SET NULL,
  email text NOT NULL,
  subject text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  resend_id text,
  error_message text,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Sequence enrollments (tracks who is enrolled in which sequence)
CREATE TABLE public.broadcast_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES public.broadcast_contacts(id) ON DELETE CASCADE NOT NULL,
  sequence_id uuid REFERENCES public.broadcast_sequences(id) ON DELETE CASCADE NOT NULL,
  current_step integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  next_send_at timestamptz,
  completed_at timestamptz,
  CONSTRAINT broadcast_enrollments_unique UNIQUE (contact_id, sequence_id)
);

-- Enable RLS on all tables
ALTER TABLE public.broadcast_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_sequence_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_sends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.broadcast_enrollments ENABLE ROW LEVEL SECURITY;

-- RLS: Admin-only for all broadcast tables
CREATE POLICY "Admins manage broadcast_contacts" ON public.broadcast_contacts FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage broadcast_campaigns" ON public.broadcast_campaigns FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage broadcast_sequences" ON public.broadcast_sequences FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage broadcast_sequence_steps" ON public.broadcast_sequence_steps FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage broadcast_sends" ON public.broadcast_sends FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage broadcast_enrollments" ON public.broadcast_enrollments FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Service role insert for sequence sends (edge functions use service role)
CREATE POLICY "Service insert broadcast_sends" ON public.broadcast_sends FOR INSERT WITH CHECK (true);
CREATE POLICY "Service update broadcast_enrollments" ON public.broadcast_enrollments FOR UPDATE USING (true);

-- Updated_at triggers
CREATE TRIGGER update_broadcast_contacts_updated_at BEFORE UPDATE ON public.broadcast_contacts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_broadcast_campaigns_updated_at BEFORE UPDATE ON public.broadcast_campaigns FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_broadcast_sequences_updated_at BEFORE UPDATE ON public.broadcast_sequences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
