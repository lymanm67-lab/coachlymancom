# src/lib rules
- EBN newsletter issues live in their own src/lib file (copy, A/B openings, segments, send time; tested) and are approved at an /admin/newsletter page that writes broadcast_campaigns drafts, sends test copies through broadcast-send, and schedules only on approval; the local send excludes the out-of-state tag so overlapping contacts get one copy.
