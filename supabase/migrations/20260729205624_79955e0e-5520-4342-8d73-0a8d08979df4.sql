create or replace function public.submit_guest_application(_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_id uuid;
begin
  if coalesce(length(btrim(_payload->>'name')),0) = 0
     or coalesce(length(btrim(_payload->>'email')),0) = 0
     or coalesce(length(btrim(_payload->>'topic_pitch')),0) = 0 then
    raise exception 'name, email and topic pitch are required';
  end if;
  if length(_payload->>'name') > 200 or length(_payload->>'email') > 320 or length(_payload->>'topic_pitch') > 5000 then
    raise exception 'input too long';
  end if;

  insert into public.iwill_guest_applications
    (name, email, phone, company, website, topic_pitch, bio, why_you, transformation_story, social_links, source)
  values (
    btrim(_payload->>'name'),
    btrim(_payload->>'email'),
    nullif(btrim(coalesce(_payload->>'phone','')),''),
    nullif(btrim(coalesce(_payload->>'company','')),''),
    nullif(btrim(coalesce(_payload->>'website','')),''),
    btrim(_payload->>'topic_pitch'),
    nullif(btrim(coalesce(_payload->>'bio','')),''),
    nullif(btrim(coalesce(_payload->>'why_you','')),''),
    nullif(btrim(coalesce(_payload->>'transformation_story','')),''),
    coalesce(_payload->'social_links', '{}'::jsonb),
    nullif(btrim(coalesce(_payload->>'source','')),'')
  )
  returning id into v_id;
  return v_id;
end;
$$;

grant execute on function public.submit_guest_application(jsonb) to anon, authenticated;