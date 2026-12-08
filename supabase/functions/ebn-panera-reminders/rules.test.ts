import { describe, expect, it } from 'vitest';
import { eligible, stageForDate } from './rules';
describe('Approved Panera meeting reminders', () => {
  for(const [date,stage] of [['08','initial'],['09','wednesday'],['11','friday'],['12','saturday']]) {
    it(`uses the approved December ${date} stage`, () => expect(stageForDate(new Date(`2026-12-${date}T14:00:00Z`))).toBe(stage));
  }
  it('does not send on other days or in another year', () => {
    expect(stageForDate(new Date('2026-12-10T14:00:00Z'))).toBeNull();
    expect(stageForDate(new Date('2027-12-09T14:00:00Z'))).toBeNull();
  });
  it('excludes out-of-state members and opted-out members', () => {
    const c={email:'member@example.com',tags:['ebn-akron-canton'],status:'active',is_unsubscribed:false};
    expect(eligible(c)).toBe(true);
    expect(eligible({...c,tags:['ebn-out-of-state']})).toBe(false);
    expect(eligible({...c,is_unsubscribed:true})).toBe(false);
    expect(eligible({...c,status:'bounced'})).toBe(false);
  });
});