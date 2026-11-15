create or replace function public.ebn_tbar_change_comments()
returns setof text
language sql
stable
security definer
set search_path = public
as $$
  -- Question 3 "what would you change" text only: no names, emails or phone numbers.
  select regexp_replace(
           regexp_replace(trim(change_note), '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '[email removed]', 'g'),
           '(\+?1[ .-]?)?\(?[0-9]{3}\)?[ .-]?[0-9]{3}[ .-]?[0-9]{4}', '[phone removed]', 'g')
  from public.ebn_tbar_surveys
  where change_note is not null and length(trim(change_note)) > 0
  order by created_at desc
  limit 2000
$$;
revoke all on function public.ebn_tbar_change_comments() from public;
grant execute on function public.ebn_tbar_change_comments() to anon, authenticated;