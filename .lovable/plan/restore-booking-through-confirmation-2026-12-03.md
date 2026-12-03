# Restore booking through confirmation

## Scope
Repair booking only. Use **/book** as the single booking destination, retain **/booking** as an old-address redirect, and keep shared booking links available without signing in.

Sacred Greeks Life referrals, offer-page SEO, and Path Finder improvements remain separate requests. No new assessment or dashboard is included.

## Confirmed findings
- The /booking redirect is now present in the preview code.
- The booking list reads event_types directly. Its public access rule depends on scheduling_hosts, whose current rules restrict reads to the owner or an administrator. This prevents visitors from seeing the available event through that lookup.
- One active appointment is configured: **30 Minute Meeting**, a free coaching appointment, with the published slug **meeting-1778273929348** and an active host.
- When no events load, the page substitutes sample appointments pointing at **30-minute-meeting**, not the configured slug. Those samples also advertise durations and prices that do not match the configured appointment.
- The header and footer currently link to Calendly, while other buttons use /booking or /book. Calendly's current availability has not been verified.

## Changes
1. **Restore the real appointment list.** Provide a narrowly limited public appointment listing through the existing scheduling service. Return only booking-display fields for active appointments belonging to active, published hosts. Keep calendar credentials, private host records, and guest information inaccessible.
2. **Remove misleading sample appointments.** Show only configured meetings, with their saved duration and price. Show a clear unavailable state for categories without appointments and a retry option for loading failures. Do not silently substitute another category's meeting.
3. **Verify the full booking experience before changing buttons.** Open /book as a signed-out visitor, select the real appointment and an available time, complete any required questions, and confirm a booking. Verify the saved appointment and personal management link. Test invalid links, unavailable times, loading errors, and desktop/mobile use. Do not report email delivery or a meeting link as verified unless the evidence supports it.
4. **Unify booking buttons after verification succeeds.** Point the site's booking calls to action, including the header and footer, to /book. Preserve personal /booking/:token/manage links. Add the canonical booking page to the existing search listings, but do not list the old redirect or personal management URLs.

## Live test and approval
Approving this plan authorizes **one clearly labeled test booking using Lyman's own email**, which may send confirmation emails and create a calendar appointment. Cancel that test through its personal management link afterward and verify cancellation. Do not book for members, charge a card, or send a campaign.

If the appointment cannot be confirmed or its connected calendar prevents a reliable test, leave the other buttons unchanged and report the exact blocker.

## Technical approach
- Extend the existing read-only scheduling-availability function with a public catalog action using an explicit response allowlist; do not loosen private host-table policies or expose OAuth fields.
- Update PublicBookingIndex to consume that catalog and remove fallback meeting data. Keep actual availability and booking creation on the existing scheduling services.
- Add focused tests for active/published filtering, safe returned fields, and real-event selection without fabricated fallbacks; run those tests and browser verification.
- Keep legacy redirects in redirectRoutes.tsx and preserve existing booking management routes.

## Completion
Booking is complete only after a real confirmation and cancellation test succeeds, the intended buttons use /book, and the changed pages pass their checks. Publishing is a separate step and will not happen automatically.