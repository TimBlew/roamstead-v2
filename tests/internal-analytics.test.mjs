import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as traffic from '../src/lib/analytics-traffic.ts';
import * as booking from '../src/lib/booking-analytics.ts';
import * as google from '../src/lib/google-analytics.ts';

const key = 'rs_analytics_internal';
function storage() {
  const map = new Map();
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k) };
}
const local = storage();
globalThis.window = { location: { hostname: 'www.roamstead-co.com', pathname: '/', search: '' }, localStorage: local, sessionStorage: storage() };
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { webdriver: false } });
globalThis.document = { referrer: '' };
// Spy on track itself, rather than relying on the SDK to drop calls later.
const calls = [], exports = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/analytics.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports, window, navigator, document, crypto: globalThis.crypto, require(name) {
  if (name === '@vercel/analytics') return { track: (...args) => calls.push(args) };
  if (name === '@/lib/analytics-traffic') return traffic;
  if (name === '@/lib/booking-analytics') return booking;
  if (name === '@/lib/google-analytics') return google;
  throw Error(name);
} });
let tick = 0;
function check(suppressed) {
  tick += 2000;
  assert.equal(traffic.shouldSuppressPublicAnalytics(), suppressed);
  for (const type of ['pageview', 'event']) {
    const result = booking.sanitizeAnalyticsEvent({ type, url: 'https://www.roamstead-co.com/?utm_source=qa&email=private#fragment' }, tick);
    assert.equal(result === null, suppressed);
    if (result) assert.equal(result.url, 'https://www.roamstead-co.com/?utm_source=qa');
  }
  const before = calls.length;
  exports.trackBookingEvent(booking.BOOKING_EVENTS.dateCheckAttempt, { propertySlug: 'granary' });
  exports.trackRoamsteadEvent('operator-test');
  exports.trackBookingEvent(booking.BOOKING_EVENTS.datesSelected, { propertySlug: 'granary', nights: 2, dedupe: [String(tick)] });
  exports.trackBookingEvent(booking.BOOKING_EVENTS.dateSelectionBlocked, { propertySlug: 'granary', reason: 'no_checkout', other_homes_available: 3, dedupe: [String(tick)] });
  exports.trackBookingEvent(booking.BOOKING_EVENTS.otherHomeClick, { propertySlug: 'granary', target_slug: 'lowell', nights: 2, dedupe: [String(tick)] });
  exports.trackBookingEvent(booking.BOOKING_EVENTS.dateCheckError, { propertySlug: 'granary', reason: 'network' });
  assert.equal(calls.length - before, suppressed ? 0 : 6);
  if (!suppressed) {
    assert.equal(calls.at(-4)[1].nights, 2);
    assert.equal(calls.at(-3)[1].reason, 'no_checkout');
    assert.equal(calls.at(-3)[1].other_homes_available, 3);
    assert.equal(calls.at(-2)[1].target_slug, 'lowell');
    assert.equal(calls.at(-1)[1].reason, 'network');
  }
}
check(false);
// Crawlers bypass operator-choice processing, including internal/off URLs, without storage access.
const originalLocal = window.localStorage, originalSession = window.sessionStorage;
for (const marker of [null, '1']) {
  const accesses = [];
  const untouched = {
    getItem: () => { accesses.push('read'); return marker; },
    setItem: () => { accesses.push('write'); },
    removeItem: () => { accesses.push('clear'); },
  };
  window.localStorage = untouched; window.sessionStorage = untouched;
  for (const userAgent of ['Googlebot', 'Google-InspectionTool', 'AdsBot-Google', 'Mediapartners-Google', 'bingbot', 'HeadlessChrome', 'Example bot/1', 'crawler', 'SPIDER']) {
    navigator.userAgent = userAgent;
    for (const search of ['', '?rs_analytics=internal', '?rs_analytics=off']) {
      window.location.search = search;
      check(true);
      assert.equal(traffic.isInternalAnalyticsSession({ userAgent, search, storage: untouched }), true);
    }
  }
  assert.deepEqual(accesses, [], 'Crawler measurement gate must not read, write or clear operator storage');
}
window.localStorage = originalLocal; window.sessionStorage = originalSession;
navigator.userAgent = 'Mozilla/5.0 Chrome/130.0 Safari/537.36';
window.location.search = '';
check(false); // Crawler detection must not latch an operator opt-out in memory.
window.location.search = '?rs_analytics=internal';
check(true);
assert.equal(local.getItem(key), '1');
assert.equal(window.sessionStorage.getItem(key), '1');
window.location.search = '';
check(true);
// Fresh module = reopened browser: no memory latch and no old sessionStorage.
const fresh = await import('../src/lib/analytics-traffic.ts?reopened');
window.sessionStorage = storage();
assert.equal(fresh.shouldSuppressPublicAnalytics(), true);
// Clear original memory, then restore only the durable marker to test all send paths.
traffic.setInternalAnalyticsOptOut(false);
local.setItem(key, '1');
check(true);
window.location.search = '?rs_analytics=off';
check(false);
assert.equal(local.getItem(key), null);
assert.equal(window.sessionStorage.getItem(key), null);
window.location.search = '';
check(false);
for (const hostname of ['example.vercel.app', 'roamstead-v2.vercel.app', 'localhost', '127.0.0.1', 'roamstead-co.com', 'other.example']) {
  window.location.hostname = hostname;
  check(true);
}
window.location.hostname = 'www.roamstead-co.com';
navigator.webdriver = true;
check(true);
window.location.search = '?rs_analytics=internal';
check(true);
window.location.search = '?rs_analytics=off';
check(true);
assert.equal(local.getItem(key), null);
navigator.webdriver = false;
window.location.search = '';
for (const pathname of ['/internal', '/internal/qa']) {
  window.location.pathname = pathname;
  check(true);
  assert.equal(traffic.isInternalAnalyticsOptedOut(), false);
}
window.location.pathname = '/internal-other';
check(false);
window.location.pathname = '/';
// Session-only compatibility and independent stores when localStorage is blocked.
window.sessionStorage.setItem(key, '1');
check(true);
traffic.setInternalAnalyticsOptOut(false);
Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw Error('blocked'); } });
window.location.search = '?rs_analytics=internal';
check(true);
assert.equal(window.sessionStorage.getItem(key), '1');
Object.defineProperty(window, 'sessionStorage', { configurable: true, get() { throw Error('blocked'); } });
window.location.search = '';
check(true);
window.location.search = '?rs_analytics=off';
check(false);
window.location.search = '?rs_analytics=internal';
// Replay a queue containing events before registration; every event is dropped.
const queued = { vaq: [['pageview', {}], ['event', { name: 'booking_page_view' }]] };
queued.va = function packageQueue(...args) { queued.vaq.push(args); };
booking.registerAnalyticsSanitizer(queued, booking.sanitizeAnalyticsEvent);
booking.registerAnalyticsSanitizer(queued, booking.sanitizeAnalyticsEvent);
assert.equal(queued.vaq[0][1], booking.sanitizeAnalyticsEvent);
assert.equal(queued.vaq.filter(([command]) => command === 'beforeSend').length, 1);
let beforeSend;
const sent = [];
for (const [command, value] of queued.vaq) {
  if (command === 'beforeSend') beforeSend = value;
  else { const event = beforeSend({ type: command, url: 'https://www.roamstead-co.com/' }); if (event) sent.push(event); }
}
assert.equal(sent.length, 0);
delete globalThis.window;
assert.equal(traffic.shouldSuppressPublicAnalytics(), false);
assert.doesNotThrow(() => traffic.setInternalAnalyticsOptOut(false));

const page = fs.readFileSync('src/app/internal/page.tsx', 'utf8');
const choice = fs.readFileSync('src/app/internal/InternalAnalyticsChoice.tsx', 'utf8');
assert.match(page, /title: "Internal analytics opt-out"/);
assert.match(page, /robots: \{ index: false, follow: false \}/);
for (const text of [
  'Analytics opt-out for internal and QA use',
  'This page is for Roamstead and Castlehead operators. It turns off Vercel Analytics page views and custom booking events in this browser.',
  'Analytics are suppressed in this browser.',
  'Analytics are not suppressed by this opt-out.',
  'Suppress analytics in this browser',
  'Resume analytics in this browser',
  'Visiting any page with ?rs_analytics=internal also suppresses analytics in this browser. Visiting with ?rs_analytics=off resumes them.',
]) assert.ok((page + choice).includes(text), text);
assert.equal((page + choice).includes('—'), false);
assert.equal(fs.readFileSync('src/app/sitemap.ts', 'utf8').includes('/internal'), false);
console.log('PASS: durable opt-out, opt-in, all suppression rules, track spies, queue replay, metadata and approved copy');

// Exercise the client button with real storage helpers and a local history fixture.
globalThis.window = {
  location: new URL('https://www.roamstead-co.com/internal?rs_analytics=internal'),
  localStorage: storage(), sessionStorage: storage(),
  history: { state: null, replaceState(_state, _title, url) { window.location = new URL(url); } },
};
let state = null;
const effects = [];
const component = {};
vm.runInNewContext(ts.transpileModule(choice, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText, { exports: component, window, URL, require(name) {
  if (name === 'react') return {
    useState: () => [state, value => { state = value; }],
    useEffect: callback => effects.push(callback),
  };
  if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
  if (name === '@/lib/analytics-traffic') return traffic;
  throw Error(name);
} });
component.InternalAnalyticsChoice();
effects.shift()();
let rendered = component.InternalAnalyticsChoice();
assert.equal(rendered.props.children[0].props.children, 'Analytics are suppressed in this browser.');
assert.equal(rendered.props.children[1].props.children, 'Resume analytics in this browser');
rendered.props.children[1].props.onClick();
rendered = component.InternalAnalyticsChoice();
assert.equal(rendered.props.children[0].props.children, 'Analytics are not suppressed by this opt-out.');
assert.equal(window.localStorage.getItem(key), null);
assert.equal(window.sessionStorage.getItem(key), null);
assert.equal(window.location.search, '');
assert.equal(traffic.shouldSuppressPublicAnalytics(), true, '/internal stays suppressed after Resume');
rendered.props.children[1].props.onClick();
rendered = component.InternalAnalyticsChoice();
assert.equal(rendered.props.children[0].props.children, 'Analytics are suppressed in this browser.');
assert.equal(window.localStorage.getItem(key), '1');
assert.equal(window.sessionStorage.getItem(key), '1');
delete globalThis.window;
console.log('PASS: status and button updates, query consumption, no network dependency');
