# src/lib rules
- EBN newsletter issues live in their own src/lib file (copy, one opening per group with no A/B test, segments, send time; tested) and are approved at an /admin/newsletter/ebn-november page that writes broadcast_campaigns drafts, sends test copies through broadcast-send, and schedules only on approval; the local send excludes the out-of-state tag so overlapping contacts get one copy.
- The OUAA Level 2 application is one shared row in ebn_tbar_level2_application (editor+ RLS); its questions live only in tbarLevel2.ts (tested) so form, print and PDF agree.
