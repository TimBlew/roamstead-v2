/** Hygge House and Granary are the direct-booking path we are making easier to follow. */
export function isGuidedBookingPath(slug: string): boolean {
  return slug === "hygge-house" || slug === "granary";
}

/** Same destinations already shown in the site footer. */
export const BOOKING_CONTACT_EMAIL = "chris@roamstead-co.com";
export const BOOKING_CONTACT_PHONE_HREF = "tel:+14352435670";
export const BOOKING_CONTACT_PHONE_LABEL = "(435) 243-5670";

export function calendarFailureLead(guide: boolean, failureKind: "unavailable" | "error"): string {
  if (!guide) return "The live calendar is unavailable right now. Refresh to try again, or";
  if (failureKind === "error") return "We couldn't check live availability just now. Try again below, or";
  return "The live calendar is unavailable right now. Try again below, or";
}

export function dateStepButtonLabel(_guide: boolean): string {
  return "Continue to guests";
}

export function guideStatusCopy(step: number): { eyebrow: string } {
  return { eyebrow: step > 0 ? "Step 2 of 3" : "Step 1 of 3" };
}

export function bookIntro(guide: boolean): string {
  return guide
    ? "Choose your dates and how many are coming."
    : "Select check-in and check-out to continue your reservation.";
}
