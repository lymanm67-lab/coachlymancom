import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { requireAuth } from '../_shared/authGuard.ts';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { sendViaGmail } from '../_shared/gmailSend.ts';
import { eligible, emailFor, stageForDate } from './rules.ts';

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status, headers: {...corsHeaders, 'Content-Type': 'application/json'}});
// Stable primary keys claim each stage and recipient without changing the existing log schema.
async function key(value: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  const h = Array.from(bytes.slice(0,16), b => b.toString(16).padStart(2,'0')).join('');
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers: corsHeaders});
  const auth = await requireAuth(req, {requireAdmin: true, allowInternalSecret: true});
  if (!auth.ok) {
    const failure = authenticateCronRequest(req);
    if (failure) return json({error:'Unauthorized'}, failure.status);
  }
  try {
    const parsed = z.object({dry_run:z.boolean().optional()}).strict().safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({error:'Invalid request'},400);
    const stage = stageForDate(new Date());
    if (!stage) return json({ok:true, skipped:'Outside approved 2026 dates'});
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const {data:contacts,error} = await db.from('broadcast_contacts').select('email,tags,status,is_unsubscribed').contains('tags',['ebn-akron-canton']).eq('status','active');
    if(error) throw error;
    const recipients = [...new Set((contacts ?? []).filter(eligible).map(c => c.email.trim().toLowerCase()))];
    const copy = emailFor(stage);
    if(parsed.data.dry_run) return json({ok:true,stage,recipients:recipients.length,subject:copy.subject,html:copy.html});
    const stageName = `panera-2026-12-12-${stage}`;
    const stageId = await key(stageName);
    const {error:claimError} = await db.from('ebn_agenda_sends').insert({id:stageId,stage:stageName,subject:copy.subject,recipients:recipients.length,sent:0,failed:0,detail:{status:'sending'}});
    if(claimError?.code === '23505') return json({ok:true,skipped:'Already claimed'});
    if(claimError) throw claimError;
    let sent=0, failed=0;
    for(const to of recipients) {
      const id = await key(`${stageName}:${to}`);
      const {error:recipientClaim} = await db.from('ebn_agenda_sends').insert({id,stage:`${stageName}-recipient`,subject:copy.subject,recipients:1,sent:0,failed:0,detail:{status:'sending'}});
      if(recipientClaim) {failed++; continue;}
      try {
        const result = await sendViaGmail({to,subject:copy.subject,html:copy.html});
        if(!result?.id) throw new Error('Gmail did not return a message ID');
        sent++;
        const {error:logError} = await db.from('ebn_agenda_sends').update({sent:1,detail:{message_id:result.id}}).eq('id',id);
        if(logError) throw logError;
      } catch {
        failed++;
        await db.from('ebn_agenda_sends').update({failed:1,detail:{status:'needs_review'}}).eq('id',id);
      }
    }
    // One owner copy avoids dozens of duplicate CCs in Lyman's inbox.
    let ownerCopy=false;
    if(!recipients.includes('lymanm67@gmail.com')) {
      try {const result=await sendViaGmail({to:'lymanm67@gmail.com',subject:copy.subject,html:copy.html});ownerCopy=!!result?.id;} catch {ownerCopy=false;}
    } else ownerCopy=true;
    const {error:finishError} = await db.from('ebn_agenda_sends').update({sent,failed,detail:{status:'completed',owner_copy:ownerCopy}}).eq('id',stageId);
    if(finishError) throw finishError;
    return json({ok:failed===0,stage,recipients:recipients.length,sent,failed,owner_copy:ownerCopy});
  } catch {return json({error:'Meeting email could not complete. Check the send log before retrying.'},500);}
});