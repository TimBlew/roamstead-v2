import { validBookingDeparture, type BookingDay } from "@/lib/booking-prefill";
import type { SelectionReason } from "@/lib/booking-analytics";
type Calendar = Record<string, BookingDay>;
const time = (day: string) => Date.parse(day + "T12:00:00Z");
export const bookingNights = (start: string, end: string) => Math.round((time(end) - time(start)) / 86400000);

export function selectionBlockedReason(data: Calendar, start: string, end?: string): SelectionReason | null {
  if (!end) return Object.keys(data).some(day => validBookingDeparture(data, start, day)) ? null : "no_checkout";
  if (validBookingDeparture(data, start, end)) return null;
  const nights = bookingNights(start, end), arrival = data[start];
  if (nights < Math.max(1, arrival?.minimumStay || 1)) return "min_stay";
  if (arrival?.maximumStay > 0 && nights > arrival.maximumStay) return "max_stay";
  if (data[end] && !data[end].departureAllowed) return "departure_closed";
  return "unavailable";
}

/** A blocked arrival keeps its date and requests this home's minimum stay. */
export function requestedCheckout(data: Calendar, checkIn: string, clickedCheckout?: string): string {
  return clickedCheckout ?? new Date(time(checkIn) + Math.max(1, data[checkIn]?.minimumStay || 1) * 86400000).toISOString().slice(0, 10);
}
