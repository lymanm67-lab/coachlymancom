/**
 * T-BAR vendor fair rules. Per the Ohio University Alumni Association (OUAA): the OUAA invites,
 * reviews and approves every on-campus vendor and manages vendor fees and university policy.
 * Until the OUAA approves EBN's Level 2 event request, T-BAR only keeps an interest list,
 * which Vendor Services shares with the OUAA after that approval.
 */

/**
 * Interest list steps. Keys reuse values the ebn_tbar_vendor_requests stage check already allows
 * (older PaymentWorks keys stay allowed but are no longer used).
 */
export const VENDOR_STAGES = [
  { key: "requested", label: "New interest", who: "Vendor", step: "You share your interest on the T-BAR page. This is not an invitation or approval." },
  { key: "reviewing", label: "On the interest list", who: "Vendor Services", step: "Vendor Services adds you to the vendor fair interest list." },
  { key: "initiated", label: "Shared with OUAA", who: "Vendor Services and OUAA", step: "After the Ohio University Alumni Association approves our Level 2 event request, we share the list with them. Their staff contact vendors about invitations, fees and university policy." },
] as const;
type MainStage = (typeof VENDOR_STAGES)[number]["key"];
export type VendorStage = MainStage | "declined";
export const SIDE_STAGES = [{ key: "declined", label: "Not a fit" }] as const;

export const stageLabel = (s: VendorStage) =>
  SIDE_STAGES.find((x) => x.key === s)?.label ?? VENDOR_STAGES.find((x) => x.key === s)?.label ?? s;

/** Next step on the interest list, or null at the end (or when not a fit). */
export const nextStage = (s: VendorStage): VendorStage | null => {
  const i = VENDOR_STAGES.findIndex((x) => x.key === s);
  return i < 0 || i === VENDOR_STAGES.length - 1 ? null : VENDOR_STAGES[i + 1].key;
};

export type VendorType = "food" | "merchandise" | "service" | "other";
