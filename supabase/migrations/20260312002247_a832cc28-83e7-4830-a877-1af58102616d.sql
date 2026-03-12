
-- Financial snapshots for tracking health over time
CREATE TABLE public.financial_snapshots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  funding_readiness_score INTEGER,
  payroll_runway_days INTEGER,
  survival_index_score INTEGER,
  cash_reserves_cents BIGINT,
  monthly_expenses_cents BIGINT,
  biweekly_payroll_cents BIGINT,
  credit_utilization_pct INTEGER,
  business_credit_score INTEGER,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.financial_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own snapshots" ON public.financial_snapshots
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Credit reports storage
CREATE TABLE public.credit_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  bureau TEXT NOT NULL CHECK (bureau IN ('equifax', 'experian', 'transunion')),
  report_date DATE,
  score INTEGER,
  file_url TEXT,
  parsed_data JSONB DEFAULT '{}'::jsonb,
  tradelines JSONB DEFAULT '[]'::jsonb,
  negative_items JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.credit_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own credit reports" ON public.credit_reports
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Disputes persistence
CREATE TABLE public.credit_disputes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  credit_report_id UUID REFERENCES public.credit_reports(id) ON DELETE SET NULL,
  bureau TEXT NOT NULL,
  account_name TEXT NOT NULL,
  dispute_reason TEXT NOT NULL,
  dispute_type TEXT NOT NULL DEFAULT 'accuracy',
  status TEXT NOT NULL DEFAULT 'draft',
  submitted_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  outcome TEXT,
  letter_content TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.credit_disputes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own disputes" ON public.credit_disputes
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Financial documents vault
CREATE TABLE public.financial_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size_bytes BIGINT,
  mime_type TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.financial_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own documents" ON public.financial_documents
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Storage bucket for financial documents
INSERT INTO storage.buckets (id, name, public) VALUES ('financial-docs', 'financial-docs', false);

CREATE POLICY "Users upload own financial docs" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'financial-docs' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users read own financial docs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'financial-docs' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users delete own financial docs" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'financial-docs' AND (storage.foldername(name))[1] = auth.uid()::text);
