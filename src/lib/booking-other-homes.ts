import { ROAMSTEAD_HOMES } from "@/lib/roamstead-homes";
import { validBookingDeparture, type BookingDay } from "@/lib/booking-prefill";
export type HomeCalendar = Record<string, BookingDay>;
export type HomeResult = { listingId: number; days: HomeCalendar | null };
export function availableOtherHomes(results: HomeResult[], input: { currentListingId: number; checkIn: string; checkOut: string; guests: number }) {
  return ROAMSTEAD_HOMES.filter(home => home.listingId !== input.currentListingId && input.guests <= home.capacity
    && results.some(result => result.listingId === home.listingId && result.days !== null && validBookingDeparture(result.days, input.checkIn, input.checkOut)));
}

/** One try per other listing, parallel and independent of calendar-load analytics/retries. */
export async function lookupOtherHomes(input: { currentListingId: number; checkIn: string; checkOut: string }, cache: Map<string, HomeCalendar | null>, signal: AbortSignal): Promise<HomeResult[]> {
  const homes = ROAMSTEAD_HOMES.filter(home => home.listingId !== input.currentListingId);
  const results = await Promise.allSettled(homes.map(async home => {
    const key = `${home.listingId}|${input.checkIn}|${input.checkOut}`;
    if (cache.has(key)) return cache.get(key)!;
    let days: HomeCalendar | null = null;
    try {
      signal.throwIfAborted();
      const response = await fetch(`/api/hostaway/availability?listingId=${home.listingId}&startDate=${input.checkIn}&endDate=${input.checkOut}`, { signal, cache: "no-store" });
      if (response.ok) {
        const payload = await response.json();
        if (Array.isArray(payload?.days)) days = Object.fromEntries(payload.days.map((day: BookingDay) => [day.date, day]));
      }
    } catch { /* Failed lookups never imply availability. */ }
    // Cache only successful reads; failures, timeouts and replaced selections can be looked up again.
    if (days !== null && !signal.aborted) cache.set(key, days);
    return days;
  }));
  return results.map((result, index) => ({ listingId: homes[index].listingId, days: result.status === "fulfilled" ? result.value : null }));
}
