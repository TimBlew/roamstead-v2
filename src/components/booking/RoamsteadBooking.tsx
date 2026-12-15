"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { getFirstTouchAttribution, trackBookingEvent } from "@/lib/analytics";
import { BOOKING_EVENTS, availabilityReason, classifyAvailabilityResponse, hostawayCheckoutHref } from "@/lib/booking-analytics";
import { BOOKING_CONTACT_EMAIL, BOOKING_CONTACT_PHONE_HREF, BOOKING_CONTACT_PHONE_LABEL, calendarFailureLead, dateStepButtonLabel, guideStatusCopy } from "@/lib/booking-path";
import { parseBookingPrefill, validBookingDeparture, type BookingDay as Day, type BookingPrefill } from "@/lib/booking-prefill";

import { bookingNights, requestedCheckout, selectionBlockedReason } from "@/lib/booking-alternatives";
import { fetchBookingCalendar } from "@/lib/booking-calendar-request";

import { ROAMSTEAD_HOMES, type RoamsteadHome } from "@/lib/roamstead-homes";
import { availableOtherHomes, lookupOtherHomes, type HomeCalendar } from "@/lib/booking-other-homes";

type CalendarResponse = { days?: Day[]; configured?: boolean; error?: string; reason?: unknown };
const monthText = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const dateText = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
function key(date: Date) { return date.toISOString().slice(0, 10); }
function parse(value: string) { return new Date(value + "T12:00:00Z"); }
function startMonth(date: Date) { return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)); }
function shift(date: Date, months: number) { return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1)); }
function addDays(date: Date, days: number) { return new Date(date.getTime() + days * 86400000); }
function monthDays(month: Date) {
  const count = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  return [...Array(month.getUTCDay()).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)] as (number | null)[];
}
export function RoamsteadBooking({ listingId, propertySlug, guide = false }: { listingId: number; propertySlug: string; guide?: boolean }) {
  const today = useMemo(() => new Date(new Date().toISOString().slice(0, 10) + "T12:00:00Z"), []);
  const [month, setMonth] = useState(() => startMonth(new Date()));
  const [data, setData] = useState<Record<string, Day>>({});
  const [mode, setMode] = useState<"checking" | "custom" | "unavailable">("checking");
  const [failureKind, setFailureKind] = useState<"unavailable" | "error">("unavailable");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(0);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [otherHomes, setOtherHomes] = useState<{ homes: RoamsteadHome[]; checkIn: string; checkOut: string; guests: number } | null>(null);
  const homeCache = useRef(new Map<string, HomeCalendar | null>());
  const homeRequest = useRef<AbortController | null>(null);
  const clearOtherHomes = () => { homeRequest.current?.abort(); setOtherHomes(null); };
  useEffect(() => () => homeRequest.current?.abort(), []);
  let hostawayCheckoutUrl = "";
  if (checkIn && checkOut) {
    try {
      hostawayCheckoutUrl = hostawayCheckoutHref(listingId, checkIn, checkOut, adults + children, getFirstTouchAttribution());
    } catch {
      hostawayCheckoutUrl = "";
    }
  }
  const maxGuests = ROAMSTEAD_HOMES.find(home => home.listingId === listingId)?.capacity ?? 4;
  const stayNights = checkIn && checkOut ? Math.round((parse(checkOut).getTime() - parse(checkIn).getTime()) / 86400000) : 0;
  const lastMonth = shift(startMonth(today), 11);
  const prefillInitialized = useRef(false);
  const pendingPrefill = useRef<BookingPrefill | null>(null);
  useEffect(() => {
    if (prefillInitialized.current) return;
    prefillInitialized.current = true;
    getFirstTouchAttribution();
    const prefill = parseBookingPrefill(window.location.search, key(today), maxGuests);
    if (prefill.guests !== undefined) { setAdults(prefill.guests); setChildren(0); }
    if (prefill.start && prefill.end) {
      pendingPrefill.current = prefill;
      setMonth(startMonth(parse(prefill.start)));
    }
  }, [today, maxGuests]);
  useEffect(() => {
    const controller = new AbortController();
    const startDate = key(month);
    const prefill = pendingPrefill.current;
    const isPrefillMonth = !!prefill?.start && key(startMonth(parse(prefill.start))) === startDate;
    // Fetch every night for longer itineraries too, while retaining the normal two-month window.
    const limitEnd = key(addDays(shift(startMonth(today), 12), -1));
    const extendedEnd = key(addDays(shift(month, 2), 13));
    const windowEnd = extendedEnd < limitEnd ? extendedEnd : limitEnd;
    const endDate = isPrefillMonth && prefill?.end && prefill.end > windowEnd ? prefill.end : windowEnd;
    const requestAttempt = attempt;
    setLoading(true);
    trackBookingEvent(BOOKING_EVENTS.dateCheckAttempt, {
      propertySlug,
      listingId,
      dedupe: [String(requestAttempt), startDate, endDate],
    });
    const loadCalendar = async () => {
      const days: Day[] = [];
      // The existing read-only route allows at most 75 days per request.
      for (let cursor = startDate; cursor <= endDate;) {
        const chunkEnd = key(addDays(parse(cursor), 74));
        const until = chunkEnd < endDate ? chunkEnd : endDate;
        const response = await fetchBookingCalendar(`/api/hostaway/availability?listingId=${listingId}&startDate=${cursor}&endDate=${until}`, controller.signal);
        if (!response.ok || response.status !== 200) return response;
        let payload: CalendarResponse;
        try { payload = (await response.json() as CalendarResponse) ?? {}; } catch { return Response.json({ reason: "bad_response" }); }
        if (!payload || !Array.isArray(payload.days)) return Response.json({ reason: "bad_response" });
        days.push(...payload.days);
        cursor = key(addDays(parse(until), 1));
      }
      return Response.json({ days });
    };
    loadCalendar()
      .then(async (response) => {
        let payload: CalendarResponse = {};
        try {
          payload = (await response.json() as CalendarResponse) ?? {};
        } catch {
          payload = { reason: "bad_response" };
        }
        if (controller.signal.aborted) return;
        const days = Array.isArray(payload.days) ? payload.days : null;
        const outcome = classifyAvailabilityResponse({
          aborted: false,
          ok: response.ok,
          status: response.status,
          hasDays: Boolean(days),
        });
        if (outcome !== "success" || !days) {
          const kind = outcome === "unavailable" ? "unavailable" : "error";
          trackBookingEvent(kind === "unavailable" ? BOOKING_EVENTS.dateCheckUnavailable : BOOKING_EVENTS.dateCheckError, {
            propertySlug,
            listingId,
            reason: availabilityReason(response.status, payload),
            dedupe: [String(requestAttempt), startDate, endDate],
          });
          if (isPrefillMonth) pendingPrefill.current = null;
          setFailureKind(kind);
          setMode("unavailable");
          setMessage(""); clearOtherHomes();
          return;
        }
        trackBookingEvent(BOOKING_EVENTS.dateCheckSuccess, {
          propertySlug,
          listingId,
          dedupe: [String(requestAttempt), startDate, endDate],
        });
        const next: Record<string, Day> = {};
        for (const day of days) next[day.date] = day;
        if (isPrefillMonth && pendingPrefill.current === prefill) {
          pendingPrefill.current = null;
          if (prefill?.start && prefill.end && validBookingDeparture(next, prefill.start, prefill.end)) {
            setCheckIn(prefill.start);
            setCheckOut(prefill.end);
          }
        }
        setData(previous => ({ ...previous, ...next }));
        setMode("custom");
        setMessage(""); clearOtherHomes();
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        trackBookingEvent(BOOKING_EVENTS.dateCheckError, {
          propertySlug,
          listingId,
          reason: "network",
          dedupe: [String(requestAttempt), startDate, endDate],
        });
        if (isPrefillMonth) pendingPrefill.current = null;
        setFailureKind("error");
        setMode("unavailable");
        setMessage(""); clearOtherHomes();
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [listingId, propertySlug, month, attempt]);
  const validDeparture = (start: string, end: string) => validBookingDeparture(data, start, end);
  const chooseStay = (start: string, end: string) => {
    setCheckIn(start); setCheckOut(end); setMessage(""); clearOtherHomes();
    trackBookingEvent(BOOKING_EVENTS.datesSelected, { propertySlug, listingId, nights: bookingNights(start, end), dedupe: [start, end] });
  };
  const blocked = async (start: string, end?: string) => {
    const reason = selectionBlockedReason(data, start, end);
    if (!reason) return;
    const checkOut = requestedCheckout(data, start, end), guests = adults + children;
    const controller = new AbortController();
    homeRequest.current = controller;
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]);
    const results = await lookupOtherHomes({ currentListingId: listingId, checkIn: start, checkOut }, homeCache.current, signal);
    const homes = availableOtherHomes(results, { currentListingId: listingId, checkIn: start, checkOut, guests });
    trackBookingEvent(BOOKING_EVENTS.dateSelectionBlocked, { propertySlug, listingId, reason, other_homes_available: homes.length, dedupe: [start, checkOut, reason] });
    if (controller.signal.aborted) return;
    if (results.some(result => result.days !== null)) setOtherHomes({ homes, checkIn: start, checkOut, guests });
  };
  const selectDate = (value: string) => {
    pendingPrefill.current = null;
    clearOtherHomes();
    const day = data[value];
    if (!day) return;
    if (!checkIn || checkOut || value <= checkIn) {
      if (!day.available || !day.arrivalAllowed) return;
      setCheckIn(value); setCheckOut(null); setMessage(""); clearOtherHomes();
      if (selectionBlockedReason(data, value) === "no_checkout") {
        void blocked(value);
        setMessage("That check-in date is booked at this home.");
      }
      return;
    }
    if (validDeparture(checkIn, value)) { chooseStay(checkIn, value); }
    else {
      void blocked(checkIn, value);
      const minimum = Math.max(1, data[checkIn]?.minimumStay || 1);
      const nights = Math.round((parse(value).getTime() - parse(checkIn).getTime()) / 86400000);
      const maximum = data[checkIn]?.maximumStay;
      setMessage(nights < minimum
        ? `This check-in requires at least ${minimum} nights. Choose a later check-out date.`
        : maximum && nights > maximum
          ? `This check-in allows up to ${maximum} nights. Choose an earlier check-out date.`
          : !day.departureAllowed
            ? "Check-out is not available on that date. Choose another check-out date."
            : "Those dates cannot be booked together. Choose another check-out date.");
    }
  };
  const renderMonth = (value: Date) => (
    <div className="min-w-0 flex-1 self-start" key={key(value)}>
      <h3 className="mb-1.5 text-center font-heading text-[19px] md:text-[20px] font-medium tracking-[-0.04em] text-[rgb(var(--tone-heading))]">{monthText.format(value)}</h3>
      <div className="grid grid-cols-7 auto-rows-[33px] content-start gap-y-0 md:auto-rows-[38px] md:gap-y-[4px]">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => <span key={day} className="flex h-[26px] items-center justify-center text-center font-body text-[12px] font-semibold text-[rgb(var(--tone-caption))]">{day}</span>)}
        {monthDays(value).map((n, index) => {
          if (n === null) return <span key={`empty-${index}`} />;
          const date = key(new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), n)));
          const item = data[date];
          const past = date < key(today);
          const available = !past && item?.available;
          const selected = date === checkIn || date === checkOut;
          const inRange = checkIn && checkOut && date > checkIn && date < checkOut;
          const canDepart = Boolean(checkIn && !checkOut && validDeparture(checkIn, date));
          const canClick = !loading && (Boolean(available && item?.arrivalAllowed) || canDepart);
          return <button key={date} type="button" aria-label={dateText.format(parse(date)) + (canDepart ? " available for check-out" : available ? " available" : " unavailable")} aria-pressed={Boolean(selected)} disabled={!canClick} onClick={() => selectDate(date)}
            style={{ width: 32, height: 32, minWidth: 32, minHeight: 32, maxWidth: 32, maxHeight: 32, padding: 0, alignSelf: "center", justifySelf: "center" }} className={`inline-flex shrink-0 items-center justify-center rounded-[8px] font-body text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] ${selected ? "bg-[rgb(var(--tone-action))] text-white" : inRange ? "bg-[rgb(var(--tone-selection-tint))] text-[rgb(var(--tone-heading))]" : available || canDepart ? "text-[rgb(var(--tone-heading))] hover:bg-[rgb(var(--tone-selection-tint))]" : "cursor-not-allowed text-[rgb(var(--tone-disabled-border))] line-through"}`}>{n}</button>;
        })}
      </div>
    </div>
  );
  if (mode === "unavailable") return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col items-center px-[8px] py-[12px] text-center md:py-[16px]">
      {guide ? <div className="mb-[12px] max-w-[46ch]">
        <p className="font-body text-[12px] font-medium uppercase leading-5 tracking-[0.08em] text-[rgb(var(--tone-secondary))]">{guideStatusCopy(0).eyebrow}</p>
      </div> : null}
      <p role="status" className={`max-w-[46ch] font-body text-[15px] leading-6 ${guide ? "text-[rgb(var(--tone-body))]" : "text-[rgb(var(--tone-secondary))]"}`}>
        {calendarFailureLead(guide, failureKind)}{" "}
        <a href={`mailto:${BOOKING_CONTACT_EMAIL}`} className="font-medium text-[rgb(var(--tone-action))] underline decoration-[rgb(var(--tone-action))]/40 underline-offset-4 transition-colors hover:text-[rgb(var(--tone-heading))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))]">contact us</a>
        {" "}and we will help with dates.
      </p>
      <button type="button" onClick={() => { setMessage(""); clearOtherHomes(); setMode("checking"); setAttempt((current) => current + 1); }} className="mt-[16px] inline-flex h-[44px] min-h-[44px] items-center justify-center rounded-[8px] bg-[rgb(var(--tone-action))] px-[24px] font-body text-[14px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_13px_rgba(31,49,37,0.11)] transition-[background-color,box-shadow] duration-200 hover:bg-[rgb(var(--tone-action-hover))] hover:shadow-[0_6px_17px_rgba(31,49,37,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))]">Try again</button>
      {guide ? <div className="mt-[12px] flex w-full max-w-[320px] flex-col gap-[8px]">
        <a href={`mailto:${BOOKING_CONTACT_EMAIL}`} className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-[rgb(var(--tone-control-border))] bg-[#FFFCFB] px-[16px] font-body text-[14px] font-medium text-[rgb(var(--tone-action-hover))] transition-colors hover:border-[rgb(var(--tone-control-hover-border))] hover:bg-[rgb(var(--tone-surface))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))]">{BOOKING_CONTACT_EMAIL}</a>
        <a href={BOOKING_CONTACT_PHONE_HREF} className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-[rgb(var(--tone-control-border))] bg-[#FFFCFB] px-[16px] font-body text-[14px] font-medium text-[rgb(var(--tone-action-hover))] transition-colors hover:border-[rgb(var(--tone-control-hover-border))] hover:bg-[rgb(var(--tone-surface))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))]">{BOOKING_CONTACT_PHONE_LABEL}</a>
      </div> : null}
    </div>
  );
  return (
    <div className="mx-auto w-full max-w-[720px]">
      {guide ? <div className="mb-[12px] text-center">
        <p className="font-body text-[12px] font-medium uppercase leading-5 tracking-[0.08em] text-[rgb(var(--tone-secondary))]">{guideStatusCopy(step).eyebrow}</p>
      </div> : null}
      {step > 0 && mode === "custom" ? <div className="space-y-[16px]">
        <button type="button" onClick={() => setStep(0)} className="rounded-[8px] font-body text-[13px] font-medium text-[rgb(var(--tone-action))] transition-colors hover:text-[rgb(var(--tone-heading))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))]">← Edit dates</button>
        <div className="flex flex-wrap items-center justify-between gap-[8px] rounded-[10px] bg-[rgb(var(--tone-surface))] px-[16px] py-[12px] font-body text-[14px] text-[rgb(var(--tone-heading))]">
          <span>{checkIn && dateText.format(parse(checkIn))} – {checkOut && dateText.format(parse(checkOut))}</span>
          <span className="text-[rgb(var(--tone-secondary))]">{stayNights} {stayNights === 1 ? "night" : "nights"}</span>
        </div>
        <div className="space-y-[12px]">
          <h3 className="font-heading text-[23px] font-medium tracking-[-0.03em] text-[rgb(var(--tone-heading))]">Guests</h3>
          {([{ label: "Adults", count: adults, update: setAdults, min: 1 }, { label: "Children", count: children, update: setChildren, min: 0 }] as const).map(({label,count,update,min}) => <div key={label} className="flex items-center justify-between border-b border-[rgb(var(--tone-divider))] py-[8px] font-body text-[14px] text-[rgb(var(--tone-heading))]">
            <span>{label}</span><div className="flex items-center gap-[12px]"><button type="button" aria-label={`Remove ${label.toLowerCase()}`} disabled={count <= min} onClick={() => update(Math.max(min,count-1))} className="flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[rgb(var(--tone-control-border))] bg-[#FFFCFB] text-[rgb(var(--tone-heading))] transition-[background-color,border-color] duration-200 hover:border-[rgb(var(--tone-control-hover-border))] hover:bg-[rgb(var(--tone-surface))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[rgb(var(--tone-control-border))] disabled:hover:bg-[#FFFCFB]">−</button><span className="w-[16px] text-center">{count}</span><button type="button" aria-label={`Add ${label.toLowerCase()}`} disabled={adults+children>=maxGuests} onClick={() => update(Math.min(maxGuests-(label === "Adults" ? children : adults),count+1))} className="flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[rgb(var(--tone-control-border))] bg-[#FFFCFB] text-[rgb(var(--tone-heading))] transition-[background-color,border-color] duration-200 hover:border-[rgb(var(--tone-control-hover-border))] hover:bg-[rgb(var(--tone-surface))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[rgb(var(--tone-control-border))] disabled:hover:bg-[#FFFCFB]">+</button></div>
          </div>)}
          <p className="font-body text-[12px] text-[rgb(var(--tone-caption))]">Up to {maxGuests} guests</p>
        </div>
        <div className="rounded-[12px] border border-[rgb(var(--tone-divider))] bg-[#FFFCFB] px-[14px] py-[12px] sm:px-[20px] sm:py-[18px]">
          <div className="flex items-start gap-[8px] sm:gap-[12px]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#4A6E57" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="mt-[2px] h-[20px] w-[20px] shrink-0 sm:h-[24px] sm:w-[24px]">
              <path d="M12 2.5 20 6v6c0 5.2-3.3 8.3-8 9.5C7.3 20.3 4 17.2 4 12V6l8-3.5Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <div className="min-w-0">
              <h3 className="max-w-[30ch] font-heading text-[18px] font-medium leading-[1.2] tracking-[-0.03em] text-[rgb(var(--tone-heading))] sm:text-[21px]">One step closer to your stay.</h3>
              <p className="mt-[6px] max-w-[51ch] font-body text-[13px] leading-[1.45] text-[rgb(var(--tone-secondary))] sm:text-[14px]">Continue to review your final total, confirm your details, and complete your reservation securely.</p>
            </div>
          </div>
        </div>
        <a href={hostawayCheckoutUrl || undefined} aria-disabled={!checkIn || !checkOut || loading} onClick={event => { if (!checkIn || !checkOut || loading || !hostawayCheckoutUrl) { event.preventDefault(); return; } trackBookingEvent(BOOKING_EVENTS.checkoutHandoff, { propertySlug, listingId, checkIn, checkOut, nights: stayNights, guests: adults + children, dedupe: [checkIn, checkOut, String(adults + children)] }); }} className={`flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[rgb(var(--tone-action))] px-[16px] text-center font-body text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_13px_rgba(31,49,37,0.11)] transition-[background-color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] ${!checkIn || !checkOut || loading ? "cursor-not-allowed opacity-50" : "hover:bg-[rgb(var(--tone-action-hover))] hover:shadow-[0_6px_17px_rgba(31,49,37,0.16)]"}`}>Continue to booking →</a>
      </div> : mode === "checking" ? <div role="status" className="flex min-h-[350px] items-center justify-center font-body text-[15px] text-[rgb(var(--tone-secondary))]">Checking live availability…</div> : <>
        <div className="mb-[4px] flex items-center justify-between gap-[8px] md:mb-[8px] md:gap-[12px]">
          <button type="button" aria-label="Previous month" disabled={month <= startMonth(today)} onClick={() => setMonth(shift(month, -1))} className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[8px] border border-[rgb(var(--tone-control-border))] bg-[#FFFCFB] text-[rgb(var(--tone-heading))] transition-[background-color,border-color] duration-200 hover:border-[rgb(var(--tone-control-hover-border))] hover:bg-[rgb(var(--tone-surface))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:border-[rgb(var(--tone-control-border))] disabled:hover:bg-[#FFFCFB]">‹</button>
          <p className="min-w-0 text-center font-body text-[12px] leading-[1.3] text-[rgb(var(--tone-secondary))] md:text-[13px]">Choose check-in and check-out dates</p>
          <button type="button" aria-label="Next month" disabled={month >= lastMonth} onClick={() => setMonth(shift(month, 1))} className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[8px] border border-[rgb(var(--tone-control-border))] bg-[#FFFCFB] text-[rgb(var(--tone-heading))] transition-[background-color,border-color] duration-200 hover:border-[rgb(var(--tone-control-hover-border))] hover:bg-[rgb(var(--tone-surface))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:border-[rgb(var(--tone-control-border))] disabled:hover:bg-[#FFFCFB]">›</button>
        </div>
        {loading && <p role="status" className="mb-[8px] text-center font-body text-[12px] text-[rgb(var(--tone-secondary))]">Updating availability…</p>}
        <div className={`grid grid-cols-1 items-start gap-[20px] md:grid-cols-2 md:gap-[28px] ${loading ? "opacity-40" : ""}`}>
          {renderMonth(month)}
          <div className="hidden md:block">{renderMonth(shift(month, 1))}</div>
        </div>
        <div className="mt-[8px] grid grid-cols-2 gap-[8px] border-t border-[rgb(var(--tone-divider))] pt-2.5 md:mt-[16px] md:gap-[12px] md:pt-[16px]">
          {([{ label: "Check-in", value: checkIn }, { label: "Check-out", value: checkOut }] as const).map(({ label, value }) => (
            <div key={label} className="flex min-w-0 flex-col justify-center rounded-[9px] border border-[rgb(var(--tone-control-border))] px-[12px] py-[12px] text-left md:px-[12px] md:py-[12px]">
              <p className="font-body text-[11px] font-medium uppercase leading-[16px] tracking-[0.08em] text-[rgb(var(--tone-caption))]">{label}</p>
              <p className="mt-[4px] whitespace-nowrap font-body text-[13px] font-medium leading-[20px] text-[rgb(var(--tone-heading))] md:text-[15px]">{value ? dateText.format(parse(value)) : "Choose date"}</p>
            </div>
          ))}
        </div>
        {message && <p role="status" className="mt-[12px] font-body text-[13px] text-[#8C5641]">{message}</p>}
        {message && otherHomes && (otherHomes.homes.length > 0 ? <div className="mt-[12px] space-y-[8px]">
          <h3 className="font-body text-[14px] font-medium text-[rgb(var(--tone-heading))]">Other homes open on your dates</h3>
          {otherHomes.homes.map(home => <a key={home.listingId} href={`/properties/${home.slug}?start=${otherHomes.checkIn}&end=${otherHomes.checkOut}&numberOfGuests=${otherHomes.guests}`} onClick={() => trackBookingEvent(BOOKING_EVENTS.otherHomeClick, { propertySlug, listingId, target_slug: home.slug, nights: bookingNights(otherHomes.checkIn, otherHomes.checkOut), dedupe: [home.slug, otherHomes.checkIn, otherHomes.checkOut] })} className="flex min-h-[44px] items-center gap-[12px] rounded-[8px] border border-[rgb(var(--tone-control-border))] bg-[#FFFCFB] p-[8px] transition-colors hover:border-[rgb(var(--tone-control-hover-border))] hover:bg-[rgb(var(--tone-surface))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))]">
            <Image src={home.thumbnail} alt={home.name} width={64} height={64} className="h-[64px] w-[64px] rounded-[8px] object-cover" />
            <span><span className="block font-body text-[15px] font-medium text-[rgb(var(--tone-heading))]">{home.name}</span><span className="block font-body text-[13px] text-[rgb(var(--tone-caption))]">{home.town}</span></span>
          </a>)}
        </div> : <p className="mt-[12px] font-body text-[13px] text-[rgb(var(--tone-caption))]">Those dates are currently unavailable. Try other dates or <a href={`mailto:${BOOKING_CONTACT_EMAIL}`} className="font-medium text-[rgb(var(--tone-action))] underline decoration-[rgb(var(--tone-action))]/40 underline-offset-4 transition-colors hover:text-[rgb(var(--tone-heading))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))]">reach out to us directly</a>.</p>)}
        <div className="mt-[8px] flex flex-col items-center gap-0 sm:flex-row sm:items-center md:gap-[8px]">
          <button type="button" disabled={!checkOut || loading} onClick={() => { if (checkOut && !loading) { trackBookingEvent(BOOKING_EVENTS.guestStep, { propertySlug, listingId, nights: stayNights, guests: adults + children, dedupe: [checkIn ?? "", checkOut] }); setStep(1); } }}
            className={`inline-flex min-h-[44px] w-full flex-1 items-center justify-center whitespace-nowrap rounded-[8px] bg-[rgb(var(--tone-action))] px-[12px] text-center font-body text-[13px] md:min-h-[50px] md:px-[24px] md:text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_13px_rgba(31,49,37,0.11)] transition-[background-color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] ${!checkOut || loading ? "cursor-not-allowed opacity-50" : "hover:bg-[rgb(var(--tone-action-hover))] hover:shadow-[0_6px_17px_rgba(31,49,37,0.16)]"}`}>{dateStepButtonLabel(guide)}</button>
          <button type="button" onClick={() => { setCheckIn(null); setCheckOut(null); setMessage(""); clearOtherHomes(); }} className="min-h-[44px] rounded-[8px] px-[20px] font-body text-[13px] font-medium text-[rgb(var(--tone-action))] transition-colors hover:bg-[rgb(var(--tone-surface))] hover:text-[rgb(var(--tone-heading))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--tone-action))] md:text-[14px]">Clear dates</button>
        </div>
      </>}
    </div>
  );
}
