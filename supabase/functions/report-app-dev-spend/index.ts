// Reports this app's Lovable spend & credits into the shared App-Dev Pool hub.
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// These three are hardcoded constants for this app (pulled from PrismMoney config).
// Only APP_DEV_POOL_HMAC_SECRET is a runtime secret because it must stay private.
const HUB_URL = 'https://majwbihhjpjbmjawqqcz.supabase.co/functions/v1/app-dev-pool';
const FOUNDER_EMAIL = 'lymanm67@gmail.com';
const APP_NAME = 'Coach';

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);

  const secret = Deno.env.get('APP_DEV_POOL_HMAC_SECRET');
  if (!secret) return json({ error: 'pool hmac secret not configured' }, 500);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return json({ error: 'unauthorized' }, 401);

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } },
  );

  const { data: claimsData, error: claimsErr } = await supabase.auth.getClaims(
    authHeader.replace('Bearer ', ''),
  );
  if (claimsErr || !claimsData?.claims) return json({ error: 'unauthorized' }, 401);
  const userId = claimsData.claims.sub as string;

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'invalid json' }, 400); }

  const amount_usd = Number(body?.amount_usd ?? 0);
  const credits = Number(body?.credits ?? 0);
  const note = typeof body?.note === 'string' ? body.note.slice(0, 500) : null;

  if (!Number.isFinite(amount_usd) || amount_usd < 0) return json({ error: 'amount_usd must be a non-negative number' }, 400);
  if (!Number.isFinite(credits) || credits < 0) return json({ error: 'credits must be a non-negative number' }, 400);
  if (amount_usd === 0 && credits === 0) return json({ error: 'amount_usd or credits required' }, 400);

  // 1. Insert outbox row
  const { data: outboxRow, error: insErr } = await supabase
    .from('app_dev_pool_outbox')
    .insert({ user_id: userId, amount_usd, credits_used: credits, note, posted: false })
    .select()
    .single();
  if (insErr) return json({ error: `outbox insert failed: ${insErr.message}` }, 500);

  // 2. Build + sign payload
  const payload = {
    app_name: APP_NAME,
    founder_email: FOUNDER_EMAIL,
    amount_usd,
    credits,
    note,
    timestamp: new Date().toISOString(),
  };
  const rawBody = JSON.stringify(payload);
  const signature = await hmacHex(secret, rawBody);

  // 3. POST to hub
  let hubStatus = 0;
  let hubText = '';
  try {
    const res = await fetch(HUB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-pool-signature': signature },
      body: rawBody,
    });
    hubStatus = res.status;
    hubText = await res.text();
  } catch (e) {
    return json({ ok: false, outbox_id: outboxRow.id, error: `hub fetch failed: ${(e as Error).message}` }, 502);
  }

  if (hubStatus !== 200) {
    return json({ ok: false, outbox_id: outboxRow.id, hub_status: hubStatus, hub_error: hubText.slice(0, 500) }, 502);
  }

  // 4. Mark posted
  await supabase.from('app_dev_pool_outbox').update({ posted: true }).eq('id', outboxRow.id);

  return json({ ok: true, outbox_id: outboxRow.id });
});
