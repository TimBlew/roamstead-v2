import { validBookingDeparture, type BookingDay } from "@/lib/booking-prefill";
import type { SelectionReason } from "@/lib/booking-analytics";
type Calendar = Record<string, BookingDay>;
export type OpenStay = { checkIn: string; checkOut: string; nights: number };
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

/** Loaded days only; equal-distance ties prefer a later arrival. Shared departure dates do not overlap nights. */
export function nearestOpenStays(data: Calendar, input: { checkIn: string; nights?: number; today: string; limit?: number }): OpenStay[] {
  const result: OpenStay[] = [];
  const limit = Math.max(0, Math.min(3, input.limit ?? 3));
  const candidates = Object.keys(data).filter(day => day >= input.today).sort((a, b) =>
    Math.abs(time(a) - time(input.checkIn)) - Math.abs(time(b) - time(input.checkIn)) || b.localeCompare(a));
  for (const checkIn of candidates) {
    if (result.length >= limit) break;
    const nights = Math.max(input.nights ?? 1, data[checkIn].minimumStay || 1);
    const checkOut = new Date(time(checkIn) + nights * 86400000).toISOString().slice(0, 10);
    if (validBookingDeparture(data, checkIn, checkOut) && !result.some(stay => checkIn < stay.checkOut && checkOut > stay.checkIn)) result.push({ checkIn, checkOut, nights });
  }
  return result;
}
