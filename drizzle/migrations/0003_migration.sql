create table public.search_index (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  ref_id text not null,
  title text not null,
  subtitle text,
  path text,
  bucket text,
  object_path text,
  body text not null default '',
  search_tsv tsvector generated always as (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(subtitle,'') || ' ' || coalesce(body,''))) stored,
  updated_at timestamptz not null default now(),
  unique (source, ref_id)
);
create index search_index_tsv_idx on public.search_index using gin (search_tsv);
alter table public.search_index enable row level security;
grant select on public.search_index to authenticated;
grant all on public.search_index to service_role;
create policy "Admins read search index" on public.search_index for select to authenticated using (public.has_role(auth.uid(), 'admin'));