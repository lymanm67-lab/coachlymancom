-- Sales tax rates table for all 50 US states
CREATE TABLE public.sales_tax_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  state_code text NOT NULL,
  state_name text NOT NULL,
  general_rate numeric(5,4) NOT NULL DEFAULT 0,
  software_taxable boolean NOT NULL DEFAULT false,
  software_rate numeric(5,4) DEFAULT NULL,
  coaching_taxable boolean NOT NULL DEFAULT false,
  coaching_rate numeric(5,4) DEFAULT NULL,
  notes text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(state_code)
);

ALTER TABLE public.sales_tax_rates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read tax rates" ON public.sales_tax_rates FOR SELECT USING (true);

ALTER TABLE public.proposal_line_items ADD COLUMN IF NOT EXISTS item_type text NOT NULL DEFAULT 'service';
