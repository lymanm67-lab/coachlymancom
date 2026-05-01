-- Phase 3: Saved-search daily diff alerts
CREATE TABLE public.prospect_search_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  saved_search_id UUID NOT NULL REFERENCES public.prospect_saved_searches(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  new_results_count INTEGER NOT NULL DEFAULT 0,
  new_result_ids UUID[] DEFAULT '{}',
  notified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_psa_user ON public.prospect_search_alerts(user_id, created_at DESC);
ALTER TABLE public.prospect_search_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own alerts select" ON public.prospect_search_alerts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own alerts update" ON public.prospect_search_alerts FOR UPDATE USING (auth.uid() = user_id);

-- Phase 5: Suppression list (hashed emails for unsubscribes / do-not-contact)
CREATE TABLE public.prospect_suppression_list (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email_hash TEXT NOT NULL,
  domain TEXT,
  reason TEXT,
  source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_psl_user_hash ON public.prospect_suppression_list(user_id, email_hash);
CREATE INDEX idx_psl_domain ON public.prospect_suppression_list(user_id, domain);
ALTER TABLE public.prospect_suppression_list ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own suppression select" ON public.prospect_suppression_list FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own suppression insert" ON public.prospect_suppression_list FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own suppression delete" ON public.prospect_suppression_list FOR DELETE USING (auth.uid() = user_id);

-- Phase 3: Outbound sequence push log
CREATE TABLE public.prospect_sequence_pushes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  prospect_result_id UUID,
  email TEXT NOT NULL,
  provider TEXT NOT NULL,
  sequence_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  response JSONB DEFAULT '{}'::jsonb,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_psp_user ON public.prospect_sequence_pushes(user_id, created_at DESC);
ALTER TABLE public.prospect_sequence_pushes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own pushes select" ON public.prospect_sequence_pushes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own pushes insert" ON public.prospect_sequence_pushes FOR INSERT WITH CHECK (auth.uid() = user_id);