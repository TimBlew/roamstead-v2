import test from 'node:test';
import assert from 'node:assert/strict';
import { availabilityReason, classifyAvailabilityResponse, composeBookingProperties, acceptFunnelEvent, BOOKING_EVENTS } from '../src/lib/booking-analytics.ts';
import { nearestOpenStays, selectionBlockedReason } from '../src/lib/booking-alternatives.ts';
import { isInternalAnalyticsSession } from '../src/lib/analytics-traffic.ts';
import { fetchBookingCalendar } from '../src/lib/booking-calendar-request.ts';
const date = n => `2026-12-${String(n).padStart(2, '0')}`;
function calendar() { return Object.fromEntries(Array.from({length: 20}, (_, i) => [date(i+1), {date: date(i+1), available: true, arrivalAllowed: true, departureAllowed: true, minimumStay: 2, maximumStay: 4}])); }
test('reason and outcome allowlists, including aborted requests', () => {
  for (const [status, payload, reason, outcome] of [
    [200, {}, 'bad_response', 'error'], [400, {}, 'invalid_input', 'error'], [429, {}, 'rate_limited', 'unavailable'],
    [502, {}, 'upstream_error', 'unavailable'], [503, {configured:false}, 'not_configured', 'unavailable'],
    [504, {}, 'upstream_error', 'error'], [0, {}, 'network', 'error'], [200, {reason:'raw message https://invalid.test'}, 'bad_response', 'error'],
  ]) {
    assert.equal(availabilityReason(status, payload), reason);
    assert.equal(classifyAvailabilityResponse({aborted:false, ok:status===200, status, hasDays:false}), outcome);
    assert.equal(classifyAvailabilityResponse({aborted:true, ok:false, status, hasDays:false}), 'ignore');
  }
  assert.equal(availabilityReason(502, {reason:'rate_limited'}), 'rate_limited');
});
test('nearest stays escape a one-night gap, sorted later then earlier, never overlap or precede today', () => {
  const data = calendar(); data[date(5)].available = false; data[date(7)].available = false;
  const stays = nearestOpenStays(data, {checkIn:date(6), today:date(1)});
  assert.deepEqual(stays.map(s => s.checkIn), [date(8), date(3), date(10)]);
  assert.equal(stays.length, 3);
  for (const a of stays) for (const b of stays) if (a !== b) assert.ok(a.checkOut <= b.checkIn || b.checkOut <= a.checkIn);
  assert.ok(nearestOpenStays(data, {checkIn:date(6), today:date(9)}).every(s => s.checkIn >= date(9)));
});
test('stay restrictions, closed dates, missing days and empty results', () => {
  const data = calendar();
  data[date(1)].arrivalAllowed = false; data[date(4)].departureAllowed = false; data[date(5)].available = false;
  const stays = nearestOpenStays(data, {checkIn:date(1), today:date(1), nights:3});
  assert.ok(stays.every(s => s.checkIn !== date(1) && s.checkOut !== date(4) && !(s.checkIn <= date(5) && s.checkOut > date(5))));
  assert.deepEqual(nearestOpenStays(data, {checkIn:date(1), today:date(1), nights:5}), []);
  for (const day of Object.values(data)) day.available = false;
  assert.deepEqual(nearestOpenStays(data, {checkIn:date(1), today:date(1)}), []);
});
test('all blocked reasons and action dedupe', () => {
  const data = calendar();
  assert.equal(selectionBlockedReason(data,date(1),date(2)), 'min_stay');
  assert.equal(selectionBlockedReason(data,date(1),date(6)), 'max_stay');
  data[date(3)].departureAllowed=false;
  assert.equal(selectionBlockedReason(data,date(1),date(3)), 'departure_closed');
  data[date(2)].available=false;
  assert.equal(selectionBlockedReason(data,date(1),date(4)), 'unavailable');
  assert.equal(selectionBlockedReason(data,date(1)), 'no_checkout');
  for (const event of [BOOKING_EVENTS.datesSelected, BOOKING_EVENTS.dateSelectionBlocked]) {
    const store = new Map(); assert.equal(acceptFunnelEvent(store,event,'dates',0),true); assert.equal(acceptFunnelEvent(store,event,'dates',999),false); assert.equal(acceptFunnelEvent(store,event,'dates',1000),true);
  }
});
test('reason and alternatives survive full attribution within ten properties', () => {
  const props = composeBookingProperties({propertySlug:'granary', listingId:455631,pageKind:'book',nights:2,guests:3,reason:'no_checkout',alternatives:3}, {utm_source:'google',utm_medium:'cpc',utm_campaign:'winter',utm_term:'term',utm_content:'content',googleVR:'1',referrer_host:'example.com',landing_path:'/book',funnel_ref:'12345678-1234-4234-8234-123456789abc'});
  assert.ok(Object.keys(props).length<=10); assert.equal(props.reason,'no_checkout'); assert.equal(props.alternatives,3); assert.equal(props.utm_term,undefined); assert.equal(props.utm_content,undefined); assert.equal(props.landing_path,undefined);
});
test('crawlers, webdriver and persistent internal marker suppression', () => {
  for (const userAgent of ['Googlebot','Google-InspectionTool','AdsBot-Google','Mediapartners-Google','bingbot','HeadlessChrome','Example bot/1','crawler','SPIDER']) assert.equal(isInternalAnalyticsSession({userAgent}),true);
  assert.equal(isInternalAnalyticsSession({userAgent:'Mozilla/5.0 Chrome/130.0 Safari/537.36'}),false);
  assert.equal(isInternalAnalyticsSession({webdriver:true}),true);
  const values=new Map(), storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
  assert.equal(isInternalAnalyticsSession({search:'?rs_analytics=internal',storage}),true);
  assert.equal(isInternalAnalyticsSession({storage}),true);
});
test('client retries network, 429 and 5xx once, never 400, and cancels without another fetch', async () => {
  const original = globalThis.fetch;
  try {
    for (const status of [0,429,502,503,504,400]) {
      let calls=0; globalThis.fetch=async()=>{ calls++; if (status===0) throw Error('offline'); return Response.json({}, {status}); };
      await fetchBookingCalendar('/fixture',new AbortController().signal).catch(()=>{});
      assert.equal(calls,status===400?1:2);
    }
    const controller=new AbortController(); let calls=0;
    globalThis.fetch=async()=>{calls++; controller.abort(); throw controller.signal.reason;};
    await assert.rejects(fetchBookingCalendar('/fixture',controller.signal)); assert.equal(calls,1);
  } finally { globalThis.fetch=original; }
});
