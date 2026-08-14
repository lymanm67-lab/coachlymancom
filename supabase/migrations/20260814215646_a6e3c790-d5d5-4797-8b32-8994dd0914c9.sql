update public.pos_generated_content
set content = jsonb_set(
      jsonb_set(content, '{resources}',
        coalesce(content->'resources','[]'::jsonb) || jsonb_build_array(jsonb_build_object('label','Dr. Keith Burnett free resource guide','url','http://gift.keithburnett.org/keith'))),
      '{cta}',
      to_jsonb('Get Dr. Keith Burnett free leadership resource guide at http://gift.keithburnett.org/keith or email keith@equipus.org to learn more about EquipUS.'::text)),
    updated_at = now()
where project_id = '868e1d82-31f8-4253-b7b9-5db904729c39'
  and content_type = 'show_notes'
  and not (coalesce(content->>'cta','') like '%gift.keithburnett.org/keith%');