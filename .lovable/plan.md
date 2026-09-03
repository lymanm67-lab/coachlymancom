# Prism Freed Cash Engine

A new native module inside this app at `/prism/freed-cash` that tracks every recurring expense you cancel, reduce, replace, renegotiate, complete, or pause, verifies the savings really happened, calculates true net savings, and forces every freed dollar to get a new job.

The existing Prism pages are iframes of prismbudget.com, so this module is built natively here and linked from the Prism screens. Admin-only, using the standard admin guard.

## Core philosophy shown throughout

- Every recurring expense must earn its place.
- Every freed dollar needs a new job.
- Verify savings before counting them. Measure net, not gross.
- One dollar moving through the system, never counted three times.

## Main flow

```text
CANCEL / REDUCE / COMPLETE  ->  VERIFY  ->  CAPTURE  ->  REDIRECT  ->  BUILD
```

## Screens under the new "Freed Cash" tab

1. **Freed Cash Dashboard** — monthly cash freed, annualized net savings, verified vs pending, splits by personal/business/debt/subscription/insurance, amount redirected vs unallocated, savings capture rate, net subscription change, the CANCEL to BUILD flow strip, and the core rules panel.
2. **Cancellations and Reductions** — full record list with add/edit form: expense name, vendor, personal or business, original category, expense type, original cost, new cost, billing frequency, change date, last paid-through date, actual savings start date, reason, replacement service, notes. Savings type classification (15 options), permanence type (permanent cancellation/reduction, temporary pause/reduction, one-time cash release), status workflow (planned, requested, pending, confirmed canceled, reduced, replaced, still charging, refunded, reactivated), essential-to-redundant classification, and Keep Score inputs.
3. **Pending Verification** — items awaiting a verification date (default suggestion 30 to 60 days after expected final billing), expected vs verified savings, one-click "verified" or "still charging" flag. Unverified savings never count as permanent.
4. **Subscription Gate** — pre-purchase questionnaire (problem solved, what it replaces, usage frequency, measurable benefit, monthly and annual cost, personal/business, category) with the monthly and annual cost both displayed, plus the optional One-In, One-Out rule requiring a replacement or an explicit acknowledgment of the added monthly/annual spend.
5. **Duplicate Expense Review** — function-overlap detection across tool groups (AI assistants, website builders, email, CRM, podcast, video, marketing, lead gen, credit monitoring, insurance, memberships). Asks whether the services do materially different jobs; never auto-recommends cancellation.
6. **Redirect Ledger** — date, source expense, verified monthly savings, destination, amount redirected, remaining unallocated, status (fully/partially/unallocated). One source can split across multiple destinations. Unallocated alert with a "Give These Dollars a Job" call to action.
7. **Savings Sweep** — monthly sweep totaling permanent cancellations, bill reductions, debt payments ending, negotiated savings, and unused redirect cash, with waterfall-based destination recommendations that require your approval.
8. **Savings Leakage** — expected freed cash vs actual cash flow improvement, leakage amount, and a cause picker (new subscriptions, discretionary, utilities, inflation, new bills, one-time purchases, other).
9. **Goal Acceleration + Opportunity Cost** — per-reduction annual savings, 5 and 10 year contributions, estimated investment value at a return you choose, interest avoided if applied to debt, and plain-language goal timing shifts. Clearly labeled as estimates.
10. **Historical Timeline** — by year: cancellations count, monthly equivalent savings, annualized savings, largest reduction, most common category. Supports past and future years.
11. **Vendor History** — first subscription date, cancellation date, reactivation date, times added, times canceled, with a "Repeated Subscription Cycle" flag.
12. **Business Subscription ROI** — monthly/annual cost, usage frequency, last used, leads generated, revenue influenced, hours saved, deliverables, strategic importance, estimated ROI, and statuses keep / strategic / review / replace / consider canceling / cancelled.
13. **Recurring Expense Creep** — current recurring spending vs 3, 6, and 12 months ago with amount and percentage change, flagging spend rebuilding after prior cancellations.
14. **Before vs After** — original vs current recurring monthly spend, monthly and annualized reduction, percentage reduction, split personal / business / debt.
15. **Monthly Review + Monthly Freed Cash Statement** — the guided question set plus the statement lines (cancellations, reduced bills, debt payments ended, replacement costs, new subscriptions, cancellation fees, net freed cash, redirected, unallocated).
16. **Annual Review** — gross and net savings, verified, redirected, capture rate, new recurring expenses added, net reduction, and totals sent to emergency fund, debt, retirement, HSA, investments, vacation, business, ending with "What did canceled spending build this year?"

## Money rules built into the math

- All billing frequencies normalized to a monthly equivalent and an annualized cost (quarterly $60 = $20/month = $240/year).
- True net monthly savings = original monthly equivalent minus replacement monthly equivalent minus amortized cancellation cost.
- Temporary pauses become a one-time cash release, never annualized.
- Reactivation preserves the original cancellation record, stops savings from the reactivation date, and updates net recurring spend.
- Contract math compares canceling now (with early termination or cancellation fee) against waiting until contract end.
- Renewal, trial, promo-pricing, and contract-end alerts at 30, 14, and 7 days.
- Redirect destinations include SoFi Emergency Fund, vacation debt payoff, vacation fund, vehicle maintenance, HSA, retirement, CORE / MOMENTUM / GUARDRAIL / CONVICTION / CATALYST, student loan, other debt, business capital reserve, monthly buffer, other goal.
- Priority waterfall PROTECT, STABILIZE, BUILD, GROW, ENJOY, LEGACY drives recommendations; assignments always require your approval.
- Emergency fund logic: below $2,000 is high priority, $5,000 is the primary goal, $7,000 optional ceiling, kept separate from investments.
- Debt payments ending show as freed cash available for reassignment, never as new income.
- Redirect amounts can never exceed verified savings for a source, which prevents double counting.

## Technical notes

- Database (all admin-owned, row level security on, grants for authenticated and service role): `prism_freed_cash_sources`, `prism_freed_cash_redirects`, `prism_redirect_rules`, `prism_redirect_destinations`, `prism_subscription_gate_requests`, `prism_recurring_expenses` (for creep, ROI, vendor history, and overlap review), `prism_freed_cash_settings` (waterfall targets, emergency fund thresholds, assumed return, one-in-one-out toggle), `prism_freed_cash_reviews` (monthly and annual review answers). Timestamps plus update triggers on each.
- Shared math library `src/lib/prism/freedCash.ts`: frequency normalization, net savings, amortized fees, annualization, capture rate, creep deltas, opportunity cost, goal acceleration, keep score.
- Pages under `src/pages/prism/` with a `FreedCashLayout` tab shell; panels as components under `src/components/prism/freed-cash/`.
- Routes registered in `src/routes/adminRoutes.tsx` as lazy imports at `/prism/freed-cash/*`, guarded by `useRequireAdmin`, with a Freed Cash entry added to the Prism area and the ERP apps grid.
- All colors via existing semantic tokens, no hardcoded color utilities; typography stays Plus Jakarta Sans; no em dashes in copy.
- Data entry with react-hook-form plus zod, tables with the existing shadcn table and card primitives, charts via recharts already in the project.

## Build order

1. Migration for all tables, grants, policies, triggers, and seeded destinations.
2. Math library and shared types.
3. Sources CRUD plus verification workflow.
4. Redirect ledger, rules, waterfall recommendations, sweep.
5. Dashboard, statement, capture rate, net change, creep, before vs after.
6. Subscription gate, one-in-one-out, duplicate review, keep score, business ROI.
7. Leakage, opportunity cost, goal acceleration, timeline, vendor history.
8. Monthly and annual reviews, navigation wiring, end-to-end test of each screen with empty and populated states.

The podcast page with Zoom links, dates, and MP3 downloads is intentionally excluded and will be handled as its own request.
