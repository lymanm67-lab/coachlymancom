import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const guard = await requireAuth(req);
    if (!guard.ok) {
      return new Response(JSON.stringify({ error: guard.error }), {
        status: guard.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }


    const PLAID_CLIENT_ID = Deno.env.get('PLAID_CLIENT_ID');
    const PLAID_SECRET = Deno.env.get('PLAID_SECRET');

    if (!PLAID_CLIENT_ID || !PLAID_SECRET) {
      return new Response(JSON.stringify({ error: 'Plaid credentials not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { action, public_token, access_token } = await req.json();
    const PLAID_ENV = Deno.env.get('PLAID_ENV') || 'sandbox';
    const baseUrl = PLAID_ENV === 'production'
      ? 'https://production.plaid.com'
      : PLAID_ENV === 'development'
        ? 'https://development.plaid.com'
        : 'https://sandbox.plaid.com';

    // Create Link Token
    if (action === 'create_link_token') {
      const resp = await fetch(`${baseUrl}/link/token/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: PLAID_CLIENT_ID,
          secret: PLAID_SECRET,
          user: { client_user_id: guard.userId ?? 'focusos-user' },
          client_name: 'FocusOS Capital',
          products: ['liabilities'],
          country_codes: ['US'],
          language: 'en',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error_message || 'Failed to create link token');
      return new Response(JSON.stringify({ link_token: data.link_token }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Exchange public token for access token
    if (action === 'exchange_token') {
      if (!public_token) throw new Error('public_token required');
      const resp = await fetch(`${baseUrl}/item/public_token/exchange`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: PLAID_CLIENT_ID,
          secret: PLAID_SECRET,
          public_token,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error_message || 'Token exchange failed');
      return new Response(JSON.stringify({ access_token: data.access_token, item_id: data.item_id }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get liabilities
    if (action === 'get_liabilities') {
      if (!access_token) throw new Error('access_token required');
      const resp = await fetch(`${baseUrl}/liabilities/get`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: PLAID_CLIENT_ID,
          secret: PLAID_SECRET,
          access_token,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error_message || 'Failed to get liabilities');
      return new Response(JSON.stringify({
        accounts: data.accounts,
        liabilities: data.liabilities,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid action. Use: create_link_token, exchange_token, get_liabilities' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Plaid error:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Plaid request failed' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
