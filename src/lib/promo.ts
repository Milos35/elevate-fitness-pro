/**
 * New Year 2027 offer: 20% off the first month of Coached Strong 90, limited spots.
 * Shown on the site and in the email sequence until ENDS_AT, then hidden automatically.
 * Milos applies the discount manually when he onboards the applicant.
 */
export const NEW_YEAR_PROMO = {
  id: "newyear",
  code: "NEWYEAR20",
  discountPercent: 20,
  spots: 10,
  /** Last moment the offer is valid (end of 7 Jan 2027, Dubai time). */
  endsAt: "2027-01-07T23:59:59+04:00",
  applyPath: "/coaching-apply?plan=coached-strong-90&offer=newyear#apply",
} as const;

export function isNewYearPromoActive(now: Date = new Date()): boolean {
  return now.getTime() <= new Date(NEW_YEAR_PROMO.endsAt).getTime();
}
