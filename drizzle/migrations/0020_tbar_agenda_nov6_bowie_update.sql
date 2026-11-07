update public.ebn_agendas
set items = '[
  {"time":"7:00 - 7:05","title":"Welcome and introductions","body":"Names, interests, and experience."},
  {"time":"7:05 - 7:12","title":"Proposal and EBN direction","body":"Review the proposal Quick Read, the approved scope, and unresolved decisions."},
  {"time":"7:12 - 7:18","title":"Alumni Association support update","body":"From Jennifer Bowie''s November 6 email after her visit to Akron:\n\nConfirmed: event page. Registration and payment processing. Event space. Staff support for the planning committee and during the event, much like the support given at the EBN National Conference in Washington, D.C.\n\nStill to be decided: a dedicated website. Installment payment options, based on platform capability. A sponsorship page and sponsor registration, based on platform capability. Coordination with campus partners.\n\nShe said she would work to confirm the items marked to be decided over the next few weeks."},
  {"time":"7:18 - 7:26","title":"Committee structure and duties","body":"Confirm nine chair portfolios and supporting leads."},
  {"time":"7:26 - 7:41","title":"Nominations and selection of chairs","body":"Nominate nine chairs and identify vacancies or interim owners."},
  {"time":"7:41 - 7:52","title":"Program additions and immediate priorities","body":"Discuss Stroll-Off, Gospel Showcase, organization tents, student media, alumni podcast, and December hotel room blocks."},
  {"time":"7:52 - 7:57","title":"Assignments and communication","body":"Confirm owners, deadlines, website planning, and university requests."},
  {"time":"7:57 - 8:00","title":"Decision recap and next meeting","body":"Read back decisions, assignments, vacancies, and approvals needed."},
  {"title":"Full agenda (PDF)","body":"Open the printed T-BAR planning interest meeting agenda.","url":"/__l5e/assets-v1/6a1bcac5-1201-44da-8e81-c7163a5f8ecf/tbar_dec1_agenda.pdf","urlLabel":"Open the full agenda (PDF)"}
]'::jsonb
where meeting_date = '2026-12-01' and title = 'T-BAR Planning Interest Meeting';