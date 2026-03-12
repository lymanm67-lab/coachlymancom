const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { account_name, bureau, dispute_reason, dispute_type, notes, consumer_name, consumer_address } = await req.json();

    if (!account_name || !bureau || !dispute_reason) {
      return new Response(JSON.stringify({ error: 'account_name, bureau, and dispute_reason are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const bureauAddresses: Record<string, string> = {
      Equifax: 'Equifax Information Services LLC\nP.O. Box 740256\nAtlanta, GA 30374-0256',
      Experian: 'Experian\nP.O. Box 4500\nAllen, TX 75013',
      TransUnion: 'TransUnion LLC\nConsumer Dispute Center\nP.O. Box 2000\nChester, PA 19016',
    };

    const bureauAddress = bureauAddresses[bureau] || `${bureau}\n[Address]`;
    const name = consumer_name || '[YOUR FULL LEGAL NAME]';
    const address = consumer_address || '[YOUR ADDRESS]\n[CITY, STATE ZIP]';

    // Dispute type specific language
    const disputeLanguage: Record<string, string> = {
      dofd: 'The Date of First Delinquency (DOFD) reported for this account is inaccurate. Under Metro2 reporting standards (Field 25), the DOFD must reflect the actual date of the initial missed payment that led to the delinquency. The currently reported date does not match my records and may constitute a violation of FCRA § 623(a)(1)(A).',
      duplicate: 'This account appears to be reported in duplicate on my credit report. Multiple reporting of the same debt violates Metro2 reporting guidelines and artificially inflates the number of derogatory items, causing material harm to my creditworthiness.',
      status: 'The account status reported is inconsistent with the actual disposition of this account. Under Metro2 standards, the Account Status (Field 17A) must accurately reflect the current condition. The conflicting status codes violate FCRA § 623(a)(1)(A) accuracy requirements.',
      balance: 'The balance reported for this account is inconsistent with my records and/or the creditor\'s own statements. Under Metro2 Field 12 requirements, the Current Balance must be accurately reported each reporting cycle. This inaccuracy violates FCRA § 623(a)(1)(A).',
      'late-closed': 'Late payment indicators are being reported for periods after this account was closed/paid. Under Metro2 standards, payment rating codes (Field 17B) cannot reflect delinquency for periods when no payment obligation existed. This constitutes inaccurate reporting under FCRA § 623(a)(1)(A).',
      reaged: 'This account appears to have been re-aged in violation of the Fair Credit Reporting Act. The delinquency date has been artificially moved forward, extending the 7-year reporting period beyond what FCRA § 605(a) permits. Re-aging is specifically prohibited under FCRA § 623(a)(6).',
      other: 'The information reported for this account contains inaccuracies that do not conform to Metro2 reporting standards. The specific inconsistencies are detailed below.',
    };

    const specificLanguage = disputeLanguage[dispute_type] || disputeLanguage.other;

    const letter = `${today}

${name}
${address}

${bureauAddress}

RE: FORMAL DISPUTE — REQUEST FOR INVESTIGATION
Account: ${account_name}
Bureau: ${bureau}

Dear ${bureau} Consumer Dispute Department:

I am writing pursuant to my rights under the Fair Credit Reporting Act (FCRA), 15 U.S.C. § 1681i, to formally dispute inaccurate information appearing on my credit report.

DISPUTED ITEM:
Account Name: ${account_name}
Dispute Reason: ${dispute_reason}

BASIS FOR DISPUTE:
${specificLanguage}

${notes ? `ADDITIONAL DETAILS:\n${notes}\n` : ''}REQUESTED ACTION:
Pursuant to FCRA § 1681i(a), I request that you:
1. Conduct a reasonable investigation into this disputed information
2. Forward all relevant information to the furnisher for verification
3. Modify, delete, or permanently block the reporting of this information if it cannot be verified
4. Provide me with written notice of the results of your investigation within 30 days

LEGAL NOTICE:
Under FCRA § 1681i(a)(1)(A), you are required to conduct a reasonable investigation within 30 days of receiving this dispute. Failure to do so may result in liability under FCRA § 1681n (willful noncompliance) or § 1681o (negligent noncompliance).

I have enclosed copies of relevant supporting documentation for your review.

Respectfully,

${name}

---
This letter was prepared using FocusOS Capital dispute preparation tools.
This is NOT credit repair — this is your legal right under 15 U.S.C. § 1681i.`;

    return new Response(JSON.stringify({ letter }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error generating letter:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Failed to generate letter' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
