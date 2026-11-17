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

export const VENDOR_STAGES = [
  { key: "requested", label: "Requested", who: "Vendor", step: "Vendor asks the committee for an invitation on the T-BAR page." },
  { key: "reviewing", label: "Committee review", who: "Vendor Services Chair", step: "Vendor Services checks fit, alumni ties, and whether the vendor is already an Ohio University supplier." },
  { key: "sent_to_ouaa", label: "Sent to OUAA", who: "Vendor Services Chair", step: "Vendor Services sends the vendor's shared business email to the Alumni Association to request a PaymentWorks invitation." },
  { key: "invited", label: "PaymentWorks invite sent", who: "Ohio University", step: `Ohio University emails the PaymentWorks invitation. The vendor has ${INVITE_WINDOW_DAYS} days to finish.` },
  { key: "registered", label: "Registered", who: "Vendor", step: "Vendor completes the New Vendor Registration and Ohio University's supplier team approves it." },
  { key: "contracted", label: "Agreement and purchase order", who: "Vendor Contracts and Ohio University", step: "Vendor Contracts finalizes the agreement and fees, and Ohio University issues a purchase order. Only then may the vendor provide goods or services." },
] as const;
export type VendorStage = (typeof VENDOR_STAGES)[number]["key"] | "declined";

export const stageLabel = (s: VendorStage) => (s === "declined" ? "Declined" : VENDOR_STAGES.find((x) => x.key === s)!.label);

/** Next step in the workflow, or null at the end (or when declined). */
export const nextStage = (s: VendorStage): VendorStage | null => {
  const i = VENDOR_STAGES.findIndex((x) => x.key === s);
  return i < 0 || i === VENDOR_STAGES.length - 1 ? null : VENDOR_STAGES[i + 1].key;
};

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
