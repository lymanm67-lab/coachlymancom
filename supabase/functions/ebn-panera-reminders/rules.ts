export type Stage = 'initial' | 'wednesday' | 'friday' | 'saturday';
export function stageForDate(now: Date): Stage | null {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  return ({ '2026-12-08': 'initial', '2026-12-09': 'wednesday', '2026-12-11': 'friday', '2026-12-12': 'saturday' } as Record<string, Stage>)[date] ?? null;
}
export function eligible(c: {email: string; tags: string[]; status: string; is_unsubscribed: boolean | null}) {
  return c.status === 'active' && !c.is_unsubscribed && c.tags.includes('ebn-akron-canton') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim());
}
export const SUBJECT = 'Meeting at Panera Bread 2855 West Market Street, Fairlawn, OH 44333';
export function emailFor(stage: Stage) {
  const order = stage === 'initial' || stage === 'wednesday'
    ? 'Please confirm your food order by <strong>5 PM Eastern on Wednesday, December 9, 2026</strong>, with former president <strong>Tracy Carter</strong> at <a href="mailto:tcarter1614@sbcglobal.net">tcarter1614@sbcglobal.net</a>.'
    : 'The food-order confirmation deadline was Wednesday, December 9 at 5 PM Eastern. If you have questions about your order, please contact former president <strong>Tracy Carter</strong> at <a href="mailto:tcarter1614@sbcglobal.net">tcarter1614@sbcglobal.net</a>.';
  const intro = stage === 'saturday' ? 'We meet today at noon!' : stage === 'friday' ? 'We meet tomorrow at noon!' : 'Urgent location update:';
  return { subject: stage === 'initial' ? SUBJECT : `Reminder: ${SUBJECT}`, html: `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;padding:24px;color:#14271f;background:#fff"><p>Dear Akron-Canton Members,</p><p><strong>${intro}</strong> Our December 12 meeting will be held at <strong>Panera Bread in Fairlawn</strong>, replacing the previously announced Portage Country Club location.</p><p><strong>Date:</strong> Saturday, December 12, 2026<br><strong>Time:</strong> Noon to 1:30 PM Eastern<br><strong>Address:</strong> 2855 West Market Street, Fairlawn, OH 44333</p><p>Please review the <a href="https://www.panerabread.com/en-us/cafe/locations/oh/fairlawn/2855-west-market-street">Panera Bread menu</a>.</p><p>${order}</p><p>Thank you for your flexibility and prompt response. I look forward to seeing everyone on Saturday!</p><p>Lyman Montgomery<br>President, Akron-Canton EBN</p></div>` };
}