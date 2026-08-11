create or replace function public.broadcast_engagement_by_segment(_ab_test_id text)
returns table (
  campaign_id uuid,
  campaign_name text,
  variant text,
  segment text,
  sent bigint,
  unique_opens bigint,
  unique_clicks bigint
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    return;
  end if;

  return query
  with camps as (
    select c.id, c.name, coalesce(c.segment_filter->>'ab_group', 'A') as grp
    from public.broadcast_campaigns c
    where c.segment_filter->>'ab_test_id' = _ab_test_id
  ),
  s as (
    select bs.id as send_id,
           bs.campaign_id as cid,
           camps.name as cname,
           coalesce(bs.variant, camps.grp) as grp,
           coalesce(nullif(seg.tag, ''), '(untagged)') as segment
    from public.broadcast_sends bs
    join camps on camps.id = bs.campaign_id
    left join public.broadcast_contacts ct on ct.id = bs.contact_id
    left join lateral (
      select unnest(
        case when ct.tags is null or cardinality(ct.tags) = 0
             then array['(untagged)']::text[]
             else ct.tags end
      ) as tag
    ) seg on true
    where bs.status = 'sent'
  )
  select s.cid,
         s.cname,
         s.grp,
         s.segment,
         count(distinct s.send_id)::bigint,
         count(distinct o.send_id)::bigint,
         count(distinct k.send_id)::bigint
  from s
  left join public.email_opens o on o.send_id = s.send_id
  left join public.email_clicks k on k.send_id = s.send_id
  group by s.cid, s.cname, s.grp, s.segment
  order by s.grp, s.segment;
end;
$$;

revoke all on function public.broadcast_engagement_by_segment(text) from public;
grant execute on function public.broadcast_engagement_by_segment(text) to authenticated;