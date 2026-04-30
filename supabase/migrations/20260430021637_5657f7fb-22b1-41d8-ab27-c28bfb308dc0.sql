UPDATE clients
SET job_title = TRIM(BOTH ' .' FROM substring(notes FROM '^Title:\s*([^|.]+)'))
WHERE 'HR26' = ANY(tags)
  AND job_title IS NULL
  AND notes ~ '^Title:\s*[^|.]+';