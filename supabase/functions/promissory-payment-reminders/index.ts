import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!resendKey) {
    return new Response(JSON.stringify({ error: "RESEND_API_KEY not set" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const now = new Date();
    const results = { upcoming: 0, overdue: 0, errors: 0 };

    // Get all unpaid payments with note + client info
    const { data: payments, error: payErr } = await supabase
      .from("promissory_payments")
      .select("*, promissory_notes!inner(id, title, share_token, user_id, client_id, clients(name, email, company))")
      .neq("status", "paid")
      .order("due_date");

    if (payErr) throw payErr;
    if (!payments || payments.length === 0) {
      return new Response(JSON.stringify({ message: "No payments to remind", ...results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    for (const payment of payments) {
      const note = payment.promissory_notes as any;
      const client = note?.clients;
      if (!client?.email) continue;

      const dueDate = new Date(payment.due_date);
      const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Skip if already reminded in the last 3 days
      if (payment.last_reminder_sent_at) {
        const lastReminder = new Date(payment.last_reminder_sent_at);
        const daysSinceReminder = Math.ceil((now.getTime() - lastReminder.getTime()) / (1000 * 60 * 60 * 24));
        if (daysSinceReminder < 3) continue;
      }

      let reminderType: string | null = null;
      let subject = "";
      let htmlBody = "";
      const amount = `$${(payment.total_cents / 100).toFixed(2)}`;
      const dueDateStr = dueDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      const noteUrl = `${Deno.env.get("SUPABASE_URL")?.replace(".supabase.co", ".lovable.app")}/promissory-note/${note.share_token}`;
      const borrowerName = client.company || client.name || "Borrower";

      // 7-day upcoming reminder
      if (daysUntilDue > 0 && daysUntilDue <= 7) {
        reminderType = "upcoming";
        subject = `Payment Reminder: ${amount} due ${dueDateStr} — ${note.title}`;
        htmlBody = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1a1a2e;">Upcoming Payment Reminder</h2>
            <p>Dear ${borrowerName},</p>
            <p>This is a friendly reminder that your payment of <strong>${amount}</strong> for <em>${note.title}</em> is due on <strong>${dueDateStr}</strong> (${daysUntilDue} day${daysUntilDue !== 1 ? "s" : ""} from now).</p>
            <p><strong>Payment #${payment.payment_number}</strong></p>
            <ul>
              <li>Principal: $${(payment.principal_cents / 100).toFixed(2)}</li>
              <li>Interest: $${(payment.interest_cents / 100).toFixed(2)}</li>
              <li>Total: ${amount}</li>
            </ul>
            <p><a href="${noteUrl}" style="background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View & Pay Online</a></p>
            <p style="color: #666; font-size: 12px;">FocusedDriven Compliance · info@focuseddriven.com · 937-409-6866</p>
          </div>`;
      }
      // Overdue (1–30 days past due)
      else if (daysUntilDue < 0 && daysUntilDue >= -30) {
        const daysLate = Math.abs(daysUntilDue);
        reminderType = "overdue";
        subject = `OVERDUE: ${amount} was due ${dueDateStr} — ${note.title}`;
        htmlBody = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #dc2626;">Overdue Payment Notice</h2>
            <p>Dear ${borrowerName},</p>
            <p>Your payment of <strong>${amount}</strong> for <em>${note.title}</em> was due on <strong>${dueDateStr}</strong> and is now <strong>${daysLate} day${daysLate !== 1 ? "s" : ""} overdue</strong>.</p>
            <p><strong>Payment #${payment.payment_number}</strong></p>
            <ul>
              <li>Principal: $${(payment.principal_cents / 100).toFixed(2)}</li>
              <li>Interest: $${(payment.interest_cents / 100).toFixed(2)}</li>
              <li>Total Due: ${amount}</li>
            </ul>
            <p>Please make your payment as soon as possible to avoid additional fees.</p>
            <p><a href="${noteUrl}" style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Pay Now</a></p>
            <p style="color: #666; font-size: 12px;">FocusedDriven Compliance · info@focuseddriven.com · 937-409-6866</p>
          </div>`;
      }

      if (!reminderType) continue;

      // Send email
      try {
        const emailRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "FocusedDriven Compliance <noreply@focuseddriven.com>",
            to: [client.email],
            bcc: ["info@focuseddriven.com"],
            subject,
            html: htmlBody,
          }),
        });

        if (!emailRes.ok) {
          const errBody = await emailRes.text();
          console.error(`Email failed for payment ${payment.id}:`, errBody);
          results.errors++;
          
          await supabase.from("promissory_payment_reminders").insert({
            payment_id: payment.id,
            note_id: note.id,
            reminder_type: reminderType,
            channel: "email",
            status: "failed",
            error_message: errBody,
          });
          continue;
        }

        // Log success
        if (reminderType === "upcoming") results.upcoming++;
        else results.overdue++;

        await supabase.from("promissory_payment_reminders").insert({
          payment_id: payment.id,
          note_id: note.id,
          reminder_type: reminderType,
          channel: "email",
          status: "sent",
        });

        // Update last reminder timestamp
        await supabase
          .from("promissory_payments")
          .update({ last_reminder_sent_at: now.toISOString() })
          .eq("id", payment.id);

      } catch (emailErr) {
        console.error(`Error sending reminder for payment ${payment.id}:`, emailErr);
        results.errors++;
      }
    }

    console.log("Payment reminders completed:", results);
    return new Response(JSON.stringify({ success: true, ...results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Payment reminder error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
