/**
 * T-BAR vendor rules. Ohio University adds suppliers by invitation only through PaymentWorks,
 * so vendors ask the committee first; the Vendor Services Chair vets them and asks the
 * Ohio University Alumni Association (OUAA) to send the invitation.
 * Source: https://www.ohio.edu/finance/accounts-payable/supplier-management/paymentworks-supplier-resources
 */
export const PAYMENTWORKS_URL = "https://www.ohio.edu/finance/accounts-payable/supplier-management/paymentworks-supplier-resources";
export const INSURANCE_MATRIX_URL = "https://www.ohio.edu/finance/purchasing/contract-and-insurance-matrix";

/** Days a PaymentWorks invitation stays open before Ohio University cancels it. */
export const INVITE_WINDOW_DAYS = 35;
/** Days after the invitation when PaymentWorks sends automatic reminders. */
export const PAYMENTWORKS_REMINDER_DAYS = [3, 7, 14, 21, 28, 35];

export const TRACKER_URL = "https://www.ohio.edu/finance/accounts-payable/supplier-management/paymentworks-onboarding-tracker-steps-statuses";

/**
 * Our workflow. Steps with `circle` match the six circles of Ohio University's PaymentWorks
 * Onboarding Tracker (source: TRACKER_URL); the first two and last steps are T-BAR's own.
 */
export const VENDOR_STAGES = [
  { key: "requested", circle: null, label: "Requested", who: "Vendor", step: "Vendor asks the committee for an invitation on the T-BAR page." },
  { key: "reviewing", circle: null, label: "Committee review", who: "Vendor Services Chair", step: "Vendor Services checks fit, alumni ties, and whether the vendor is already an Ohio University supplier." },
  { key: "initiated", circle: 1, label: "Invitation initiated", who: "Vendor Services and OUAA", step: "Vendor Services sends the vendor's shared business email to the Alumni Association, which starts the PaymentWorks invitation." },
  { key: "invited", circle: 2, label: "Invitation approved and sent", who: "Ohio University Supplier Management", step: `Ohio University approves the invitation and emails it to the vendor. The vendor has ${INVITE_WINDOW_DAYS} days to finish.` },
  { key: "received", circle: 3, label: "Invitation received", who: "Vendor", step: "Vendor opens the email, clicks the link, sets up a PaymentWorks account and verifies the email address." },
  { key: "submitted", circle: 4, label: "Registration submitted", who: "Vendor", step: "Vendor fills out and submits the New Vendor Registration (NVR)." },
  { key: "approved", circle: 5, label: "Registration approved", who: "PaymentWorks and Ohio University", step: "PaymentWorks checks the bank details, then Ohio University's supplier team reviews and approves the registration." },
  { key: "onboarded", circle: 6, label: "Onboarding complete", who: "Ohio University", step: "Ohio University loads the vendor into its payment system. The vendor can now be paid." },
  { key: "contracted", circle: null, label: "Agreement and purchase order", who: "Vendor Contracts and Ohio University", step: "Vendor Contracts finalizes the agreement and fees, and Ohio University issues a purchase order. Only then may the vendor provide goods or services." },
] as const;
type MainStage = (typeof VENDOR_STAGES)[number]["key"];
/** Side states: "returned" = OU or PaymentWorks sent the registration back for fixes. */
export type VendorStage = MainStage | "returned" | "declined";
export const SIDE_STAGES = [
  { key: "returned", label: "Returned, needs fixes" },
  { key: "declined", label: "Declined" },
] as const;

export const stageLabel = (s: VendorStage) =>
  SIDE_STAGES.find((x) => x.key === s)?.label ?? VENDOR_STAGES.find((x) => x.key === s)!.label;

/** Next step in the workflow, or null at the end (or when declined). A returned registration goes back to submitted. */
export const nextStage = (s: VendorStage): VendorStage | null => {
  if (s === "returned") return "submitted";
  const i = VENDOR_STAGES.findIndex((x) => x.key === s);
  return i < 0 || i === VENDOR_STAGES.length - 1 ? null : VENDOR_STAGES[i + 1].key;
};

/** Stages where the vendor still has to finish registration, so the 35-day countdown matters. */
export const inviteClockRunning = (s: VendorStage) => s === "invited" || s === "received" || s === "returned";

/** What vendors see on Ohio University's tracker, circle by circle (from TRACKER_URL). */
export const TRACKER_CIRCLES = [
  { n: 1, name: "Invitation Initiation", means: "The invitation was started for you. It can also show Rejected or Cancelled." },
  { n: 2, name: "Invitation Approval", means: "Ohio University's supplier team is approving the invitation, then emails it to you." },
  { n: 3, name: "Invitation Receipt", means: "You opened the email, clicked the link and verified your email in PaymentWorks." },
  { n: 4, name: "Registration Submission", means: "You are filling out or have submitted your New Vendor Registration." },
  { n: 5, name: "Registration Approval", means: "PaymentWorks checks your bank account, then Ohio University reviews and approves you." },
  { n: 6, name: "Onboarding Completion", means: "You are set up in Ohio University's payment system and can be paid." },
] as const;

/** The two holdups that stall most registrations, and what to do. */
export const TRACKER_HOLDUPS = [
  "Registration Returned, Pending Resubmission: Ohio University or PaymentWorks sent your form back. Log in, make the changes and resubmit.",
  "Pending Payee Response: PaymentWorks called you and left a message about your bank details. Call them back so your registration can move forward.",
] as const;

/** Last day to finish PaymentWorks registration, as YYYY-MM-DD, from the invitation date. */
export const inviteDeadline = (invitedOn: string): string => {
  const d = new Date(invitedOn + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + INVITE_WINDOW_DAYS);
  return d.toISOString().slice(0, 10);
};

/** Whole days left before the invitation is cancelled (negative once past). */
export const inviteDaysLeft = (invitedOn: string, today: string): number =>
  Math.round((Date.parse(inviteDeadline(invitedOn) + "T12:00:00Z") - Date.parse(today + "T12:00:00Z")) / 86400000);

export type VendorType = "food" | "merchandise" | "service" | "other";

/** What Ohio University asks every new supplier to have ready, by vendor situation. */
export function vendorRequirements(o: { type: VendorType; usBased: boolean }): string[] {
  const list = [
    "A shared business email for the invitation (Ohio University recommends one your team can all reach)",
    "A valid tax ID: an EIN or SSN. PaymentWorks creates the W-9 for you if you are based in the United States",
    o.usBased
      ? "A voided check or bank statement for direct deposit (ACH). Check payment may be possible if you have no bank account"
      : "A letter on company letterhead, voided check or bank statement for wire transfer. No foreign tax ID? PaymentWorks support can create a placeholder",
  ];
  if (o.type === "service" || o.type === "food") list.push("Proof of insurance, as required by Ohio University's Contract and Insurance Matrix");
  list.push(`Finish registration within ${INVITE_WINDOW_DAYS} days of the invitation, or it is cancelled`);
  list.push("No goods or services before you have a signed agreement and a valid Ohio University purchase order");
  return list;
}
