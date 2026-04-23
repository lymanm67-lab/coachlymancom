-- Prospect Finder schema (B1)

CREATE TABLE public.prospect_searches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  query_hash TEXT,
  provider TEXT NOT NULL DEFAULT 'apollo',
  result_count INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_prospect_searches_user ON public.prospect_searches(user_id, created_at DESC);
CREATE INDEX idx_prospect_searches_hash ON public.prospect_searches(query_hash);

CREATE TABLE public.prospect_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  search_id UUID REFERENCES public.prospect_searches(id) ON DELETE SET NULL,
  source TEXT NOT NULL DEFAULT 'apollo',
  full_name TEXT,
  first_name TEXT,
  last_name TEXT,
  title TEXT,
  company TEXT,
  company_domain TEXT,
  email TEXT,
  email_status TEXT,
  email_confidence INTEGER,
  linkedin_url TEXT,
  location TEXT,
  industry TEXT,
  raw JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_prospect_results_user ON public.prospect_results(user_id, created_at DESC);
CREATE INDEX idx_prospect_results_search ON public.prospect_results(search_id);
CREATE INDEX idx_prospect_results_email ON public.prospect_results(user_id, email);

CREATE TABLE public.prospect_lists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_prospect_lists_user ON public.prospect_lists(user_id, created_at DESC);

CREATE TABLE public.prospect_list_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  list_id UUID NOT NULL REFERENCES public.prospect_lists(id) ON DELETE CASCADE,
  result_id UUID NOT NULL REFERENCES public.prospect_results(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (list_id, result_id)
);
CREATE INDEX idx_prospect_list_items_list ON public.prospect_list_items(list_id);

CREATE TABLE public.prospect_api_credits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  provider TEXT NOT NULL,
  period_month DATE NOT NULL,
  credits_used INTEGER NOT NULL DEFAULT 0,
  credits_limit INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, provider, period_month)
);
CREATE INDEX idx_prospect_credits_user ON public.prospect_api_credits(user_id, period_month DESC);

-- Enable RLS
ALTER TABLE public.prospect_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospect_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospect_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospect_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospect_api_credits ENABLE ROW LEVEL SECURITY;

-- Policies: owner-only across the board
CREATE POLICY "own searches select" ON public.prospect_searches FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own searches insert" ON public.prospect_searches FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own searches update" ON public.prospect_searches FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own searches delete" ON public.prospect_searches FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "own results select" ON public.prospect_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own results insert" ON public.prospect_results FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own results update" ON public.prospect_results FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own results delete" ON public.prospect_results FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "own lists select" ON public.prospect_lists FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own lists insert" ON public.prospect_lists FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own lists update" ON public.prospect_lists FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own lists delete" ON public.prospect_lists FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "own list items select" ON public.prospect_list_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own list items insert" ON public.prospect_list_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own list items update" ON public.prospect_list_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own list items delete" ON public.prospect_list_items FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "own credits select" ON public.prospect_api_credits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own credits insert" ON public.prospect_api_credits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own credits update" ON public.prospect_api_credits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own credits delete" ON public.prospect_api_credits FOR DELETE USING (auth.uid() = user_id);

-- updated_at triggers
CREATE TRIGGER trg_prospect_lists_updated_at
  BEFORE UPDATE ON public.prospect_lists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_prospect_credits_updated_at
  BEFORE UPDATE ON public.prospect_api_credits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();