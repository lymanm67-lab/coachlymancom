-- Public, totals-only summary of the T-BAR 2028 survey. Never returns names, contacts or comments.
create or replace function public.ebn_tbar_survey_summary()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'total', (select count(*) from public.ebn_tbar_surveys),
    'updated_at', (select max(created_at) from public.ebn_tbar_surveys),
    'volunteers', (select count(*) from public.ebn_tbar_surveys where volunteer),
    'sponsors', (select count(*) from public.ebn_tbar_surveys where sponsor),
    'comments', (select count(*) from public.ebn_tbar_surveys where coalesce(btrim(change_note), '') <> ''),
    'memorable_responses', (select count(*) from public.ebn_tbar_surveys where cardinality(memorable) > 0),
    'memorable', coalesce((
      select jsonb_object_agg(v, n) from (
        select v, count(*) as n from public.ebn_tbar_surveys, unnest(memorable) as v group by v
      ) m), '{}'::jsonb),
    'answers', coalesce((
      select jsonb_object_agg(q, vals) from (
        select q, jsonb_object_agg(v, n) as vals from (
          select x.q, x.v, count(*) as n
          from public.ebn_tbar_surveys s
          cross join lateral (values
            ('connection', s.connection), ('attended', s.attended), ('daytime', s.daytime),
            ('greek', s.greek), ('party', s.party), ('lodging', s.lodging),
            ('payment_plan', s.payment_plan), ('recognition', s.recognition),
            ('basic_view', s.basic_view), ('all_access_view', s.all_access_view), ('vip_view', s.vip_view)
          ) as x(q, v)
          where x.v is not null and x.v <> ''
          group by x.q, x.v
        ) t group by q
      ) u), '{}'::jsonb)
  );
$$;

revoke all on function public.ebn_tbar_survey_summary() from public;
grant execute on function public.ebn_tbar_survey_summary() to anon, authenticated;