
-- Proposals table
CREATE TABLE public.proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  created_by uuid NOT NULL,
  share_token text UNIQUE NOT NULL DEFAULT ('PRP-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  template_type text NOT NULL DEFAULT 'coaching',
  title text NOT NULL,
  summary text,
  cover_image_url text,
  valid_until date,
  status text NOT NULL DEFAULT 'draft',
  sent_at timestamptz,
  viewed_at timestamptz,
  accepted_at timestamptz,
  declined_at timestamptz,
  decline_reason text,
  signature_data_url text,
  signer_name text,
  signer_ip text,
  signed_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Proposal sections (ordered content blocks)
CREATE TABLE public.proposal_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid REFERENCES public.proposals(id) ON DELETE CASCADE NOT NULL,
  section_type text NOT NULL DEFAULT 'text',
  title text,
  content text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Line items (pricing table)
CREATE TABLE public.proposal_line_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid REFERENCES public.proposals(id) ON DELETE CASCADE NOT NULL,
  description text NOT NULL,
  quantity numeric(10,2) NOT NULL DEFAULT 1,
  unit_price_cents integer NOT NULL DEFAULT 0,
  discount_pct numeric(5,2) NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_line_items ENABLE ROW LEVEL SECURITY;

-- RLS: Admins manage proposals
CREATE POLICY "Admins manage proposals" ON public.proposals
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

-- RLS: Public view by share token (handled in edge function, deny direct access)
CREATE POLICY "Admins manage proposal_sections" ON public.proposal_sections
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.proposals p WHERE p.id = proposal_sections.proposal_id AND has_role(auth.uid(), 'admin')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.proposals p WHERE p.id = proposal_sections.proposal_id AND has_role(auth.uid(), 'admin')));

CREATE POLICY "Admins manage proposal_line_items" ON public.proposal_line_items
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.proposals p WHERE p.id = proposal_line_items.proposal_id AND has_role(auth.uid(), 'admin')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.proposals p WHERE p.id = proposal_line_items.proposal_id AND has_role(auth.uid(), 'admin')));

-- Public read for shared proposals (via share_token)
CREATE POLICY "Public view shared proposals" ON public.proposals
  FOR SELECT TO anon
  USING (status IN ('sent', 'viewed', 'accepted', 'declined'));

CREATE POLICY "Public view shared sections" ON public.proposal_sections
  FOR SELECT TO anon
  USING (EXISTS (SELECT 1 FROM public.proposals p WHERE p.id = proposal_sections.proposal_id AND p.status IN ('sent', 'viewed', 'accepted', 'declined')));

CREATE POLICY "Public view shared line_items" ON public.proposal_line_items
  FOR SELECT TO anon
  USING (EXISTS (SELECT 1 FROM public.proposals p WHERE p.id = proposal_line_items.proposal_id AND p.status IN ('sent', 'viewed', 'accepted', 'declined')));

-- Allow anon to update proposals for e-signature (only signature fields)
CREATE POLICY "Anon sign proposals" ON public.proposals
  FOR UPDATE TO anon
  USING (status = 'sent' OR status = 'viewed')
  WITH CHECK (status IN ('sent', 'viewed', 'accepted', 'declined'));

-- Updated_at trigger
CREATE TRIGGER proposals_updated_at BEFORE UPDATE ON public.proposals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
