UPDATE clients
SET tags = array_append(COALESCE(tags, ARRAY[]::text[]), 'DODD Agency')
WHERE (job_title IS NULL OR job_title = '')
  AND NOT ('DODD Agency' = ANY(COALESCE(tags, ARRAY[]::text[])))
  AND name ~* '(LLC|Inc\.?|Corp|Agency|Home ?Care|Residential|Transportation|Healthcare|Health Care|Cares|\bGroup\b|Services)';