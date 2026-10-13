create table public.youtube_tracked_channels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  channel_id text not null,
  title text not null,
  thumbnail text,
  subscribers bigint default 0,
  last_checked_at timestamptz,
  last_alerts jsonb not null default '[]'::jsonb,
  alerted_video_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, channel_id)
);
alter table public.youtube_tracked_channels enable row level security;
grant select, insert, update, delete on public.youtube_tracked_channels to authenticated;
grant all on public.youtube_tracked_channels to service_role;
create policy "Admins manage own tracked channels" on public.youtube_tracked_channels
  for all to authenticated
  using (user_id = auth.uid() and public.has_role(auth.uid(),'admin'))
  with check (user_id = auth.uid() and public.has_role(auth.uid(),'admin'));