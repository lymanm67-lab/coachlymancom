
-- Agreement templates table
CREATE TABLE public.agreement_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  description TEXT,
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agreement_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage agreement templates"
  ON public.agreement_templates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Agreements table
CREATE TABLE public.agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  content TEXT NOT NULL DEFAULT '',
  template_id UUID REFERENCES public.agreement_templates(id) ON DELETE SET NULL,
  share_token TEXT NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  valid_until DATE,
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  signed_at TIMESTAMPTZ,
  signer_name TEXT,
  signer_ip TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agreements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage agreements"
  ON public.agreements FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Public viewing policy for shared agreements
CREATE POLICY "Anyone can view agreements via share token"
  ON public.agreements FOR SELECT TO anon
  USING (share_token IS NOT NULL);

-- Seed default templates
INSERT INTO public.agreement_templates (name, category, description, content) VALUES
('Coaching Agreement', 'coaching', 'Standard coaching engagement contract', E'# COACHING SERVICES AGREEMENT\n\nThis Coaching Services Agreement ("Agreement") is entered into as of **[DATE]** by and between:\n\n**Coach:** Dr. Lyman Montgomery ("Coach")\n**Client:** [CLIENT_NAME] ("Client")\n\n## 1. SCOPE OF SERVICES\n\nCoach agrees to provide the following coaching services:\n- [NUMBER] coaching sessions over [DURATION]\n- Session format: [FORMAT]\n- Session duration: [LENGTH] per session\n\n## 2. INVESTMENT & PAYMENT\n\nTotal investment: **$[AMOUNT]**\nPayment schedule: [TERMS]\n\n## 3. CANCELLATION & RESCHEDULING\n\nClient must provide at least 48 hours notice for cancellations or rescheduling. Late cancellations may forfeit the session.\n\n## 4. CONFIDENTIALITY\n\nAll information shared during coaching sessions is confidential and will not be disclosed without written consent.\n\n## 5. TERM & TERMINATION\n\nThis agreement begins on the date above and continues for [DURATION]. Either party may terminate with 14 days written notice.\n\n---\n\n**Coach Signature:** _________________________ Date: _________\n\n**Client Signature:** _________________________ Date: _________'),
('Compliance Consulting Agreement', 'compliance', 'HR compliance and audit services contract', E'# COMPLIANCE CONSULTING AGREEMENT\n\nThis Consulting Agreement ("Agreement") is entered into as of **[DATE]** by and between:\n\n**Consultant:** Focused Driven Compliance Advisors ("FDCA")\n**Client:** [CLIENT_NAME] ("Client")\n\n## 1. SCOPE OF SERVICES\n\n- Compliance gap analysis\n- Policy review and development\n- Staff training sessions\n- Follow-up audit and reporting\n\n## 2. DELIVERABLES\n\n- Comprehensive compliance report\n- Updated policy manual\n- Training materials and certificates\n- Action plan with timeline\n\n## 3. INVESTMENT & PAYMENT\n\nProject fee: **$[AMOUNT]**\n50% deposit due upon signing. Balance due upon project completion.\n\n## 4. CONFIDENTIALITY\n\nAll client records, policies, and organizational information accessed during this engagement are strictly confidential.\n\n## 5. TERM\n\nThis agreement covers services from [START_DATE] through [END_DATE].\n\n---\n\n**Consultant Signature:** _________________________ Date: _________\n\n**Client Signature:** _________________________ Date: _________'),
('Speaking Engagement Agreement', 'speaking', 'Keynote and speaking engagement contract', E'# SPEAKING ENGAGEMENT AGREEMENT\n\nThis Agreement is entered into as of **[DATE]** by and between:\n\n**Speaker:** Dr. Lyman Montgomery ("Speaker")\n**Event Host:** [CLIENT_NAME] ("Host")\n\n## 1. EVENT DETAILS\n\nEvent: [EVENT_NAME]\nDate: [EVENT_DATE]\nLocation: [VENUE]\nPresentation topic: [TOPIC]\nDuration: [LENGTH]\n\n## 2. SPEAKER FEE\n\nHonorarium: **$[AMOUNT]**\nNon-refundable deposit of 50% secures the date. Balance due 7 days prior to event.\n\n## 3. TRAVEL & ACCOMMODATIONS\n\nHost is responsible for:\n- Round-trip travel\n- Hotel accommodation (1 night minimum)\n- Ground transportation\n\n## 4. CANCELLATION\n\nIf Host cancels within 30 days of event, the deposit is non-refundable. If Speaker cancels, deposit will be refunded in full.\n\n## 5. RECORDING & MATERIALS\n\n[Recording permissions and usage rights]\n\n---\n\n**Speaker Signature:** _________________________ Date: _________\n\n**Host Signature:** _________________________ Date: _________'),
('NDA / Confidentiality Agreement', 'legal', 'Non-disclosure agreement for sensitive engagements', E'# NON-DISCLOSURE AGREEMENT\n\nThis Non-Disclosure Agreement ("NDA") is entered into as of **[DATE]** by and between:\n\n**Disclosing Party:** [PARTY_A]\n**Receiving Party:** [PARTY_B]\n\n## 1. PURPOSE\n\nThe parties wish to explore a potential business relationship and may share confidential information.\n\n## 2. DEFINITION OF CONFIDENTIAL INFORMATION\n\nAll non-public business, technical, financial, or operational information shared between the parties.\n\n## 3. OBLIGATIONS\n\nThe Receiving Party agrees to:\n- Maintain strict confidentiality\n- Not disclose information to third parties\n- Use information only for the stated purpose\n\n## 4. TERM\n\nThis NDA remains in effect for **[DURATION]** from the date of signing.\n\n## 5. RETURN OF MATERIALS\n\nUpon termination, all confidential materials must be returned or destroyed.\n\n---\n\n**Party A Signature:** _________________________ Date: _________\n\n**Party B Signature:** _________________________ Date: _________');

-- Updated at trigger
CREATE TRIGGER update_agreements_updated_at
  BEFORE UPDATE ON public.agreements
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_agreement_templates_updated_at
  BEFORE UPDATE ON public.agreement_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
