create table public.prospect_saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  filters jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.prospect_saved_searches enable row level security;
create policy "own saved searches select" on public.prospect_saved_searches for select using (auth.uid() = user_id);
create policy "own saved searches insert" on public.prospect_saved_searches for insert with check (auth.uid() = user_id);
create policy "own saved searches update" on public.prospect_saved_searches for update using (auth.uid() = user_id);
create policy "own saved searches delete" on public.prospect_saved_searches for delete using (auth.uid() = user_id);
create trigger trg_pss_updated before update on public.prospect_saved_searches for each row execute function public.update_updated_at_column();

create table public.prospect_hubspot_pushes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  email text not null,
  hubspot_contact_id text,
  status text not null default 'success',
  error text,
  payload jsonb,
  created_at timestamptz not null default now()
);
alter table public.prospect_hubspot_pushes enable row level security;
create policy "own hubspot pushes select" on public.prospect_hubspot_pushes for select using (auth.uid() = user_id);
create policy "own hubspot pushes insert" on public.prospect_hubspot_pushes for insert with check (auth.uid() = user_id);
create index idx_phs_user_email on public.prospect_hubspot_pushes(user_id, email);