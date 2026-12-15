import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import React from 'react';
import * as runtime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { setInternalAnalyticsOptOut } from '../src/lib/analytics-traffic.ts';
import { BOOKING_EVENTS } from '../src/lib/booking-analytics.ts';
import { trackBookingEvent } from '../src/lib/analytics.ts';

const id = 'G-NRNBRDJ3D9';
const previousId = process.env.NEXT_PUBLIC_GA_ID;
delete process.env.NEXT_PUBLIC_GA_ID;
const ga = await import('../src/lib/google-analytics.ts?fallback');
assert.equal(ga.GA_MEASUREMENT_ID, id);
for (const value of ['G-12345', 'G-lowercase', 'G-123456</script>', 'G-ABC123']) {
  process.env.NEXT_PUBLIC_GA_ID = value;
  const configured = await import('../src/lib/google-analytics.ts?' + encodeURIComponent(value));
  assert.equal(configured.GA_MEASUREMENT_ID, value === 'G-ABC123' ? value : id);
}
if (previousId === undefined) delete process.env.NEXT_PUBLIC_GA_ID;
else process.env.NEXT_PUBLIC_GA_ID = previousId;

function component(file, modules) {
  const exports = {};
  const { outputText } = ts.transpileModule(fs.readFileSync('src/' + file + '.tsx', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  vm.runInNewContext(outputText, { exports, window: globalThis.window, require(name) {
    if (name === 'react/jsx-runtime') return runtime;
    if (name === '@/lib/google-analytics') return ga;
    if (name in modules) return modules[name];
    throw Error(name);
  } });
  return exports;
}

const tag = 'components/analytics/GoogleAnalytics';
const script = { default: 'script' };
const ssr = component(tag, { react: React, 'next/script': script });
assert.equal(renderToStaticMarkup(React.createElement(ssr.GoogleAnalytics)), '');
assert.equal(ga.isGoogleAnalyticsBlocked(), true);
assert.doesNotThrow(() => ga.trackGaEvent('begin_checkout', {}));

function mount() {
  let enabled, effect;
  const hooks = {
    useState: initial => [enabled ?? initial, value => { enabled = value; }],
    useEffect: fn => { effect = fn; },
  };
  const { GoogleAnalytics } = component(tag, { react: hooks, 'next/script': script });
  assert.equal(GoogleAnalytics(), null);
  effect();
  return GoogleAnalytics();
}

function browser() {
  globalThis.window = {
    location: new URL('https://www.roamstead-co.com/properties/lowell?utm_source=fixture'),
    localStorage: storage(), sessionStorage: storage(),
  };
  globalThis.document = { referrer: '' };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
  setInternalAnalyticsOptOut(false);
}

function storage() {
  const map = new Map();
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k) };
}

const checkout = {
  propertySlug: 'lowell', listingId: 455632, checkIn: '2027-01-12', checkOut: '2027-01-15',
  guests: 2, nights: 3, dedupe: ['2027-01-12', '2027-01-15', '2'],
};
for (const [label, block] of Object.entries({
  gpc: () => { navigator.globalPrivacyControl = true; },
  dnt: () => { navigator.doNotTrack = '1'; },
  windowDnt: () => { window.doNotTrack = '1'; },
  inaccessibleSignals: () => {
    for (const key of ['globalPrivacyControl', 'doNotTrack']) {
      Object.defineProperty(navigator, key, { get() { throw Error('unavailable'); } });
    }
    window.doNotTrack = '1';
  },
  internal: () => { window.location.search = '?rs_analytics=internal'; },
  persisted: () => window.localStorage.setItem('rs_analytics_internal', '1'),
  session: () => window.sessionStorage.setItem('rs_analytics_internal', '1'),
  preview: () => { window.location.hostname = 'preview.vercel.app'; },
  local: () => { window.location.hostname = 'localhost'; },
  apex: () => { window.location.hostname = 'roamstead-co.com'; },
  webdriver: () => { navigator.webdriver = true; },
  crawler: () => { navigator.userAgent = 'Googlebot'; },
  admin: () => { window.location.pathname = '/admin'; },
  adminChild: () => { window.location.pathname = '/admin/edit'; },
  operator: () => { window.location.pathname = '/internal'; },
  operatorChild: () => { window.location.pathname = '/internal/qa'; },
})) {
  browser();
  block();
  assert.equal(mount(), null, label);
  assert.ok(!('dataLayer' in window) && !('gtag' in window), label);
  const events = [];
  window.gtag = (...args) => events.push(args);
  ga.trackGaEvent('begin_checkout', {});
  trackBookingEvent(BOOKING_EVENTS.checkoutHandoff, { ...checkout, dedupe: [label] });
  assert.deepEqual(events, [], label);
}

browser();
assert.doesNotThrow(() => ga.trackGaEvent('begin_checkout', {}));
const [loader, init] = mount().props.children;
assert.equal(loader.props.src, 'https://www.googletagmanager.com/gtag/js?id=' + id);
assert.equal(loader.props.strategy, 'afterInteractive');
assert.equal(init.props.strategy, 'afterInteractive');
window.window = window;
vm.runInNewContext(init.props.children, window);
const commands = () => window.dataLayer.map(args => Array.from(args));
assert.equal(commands()[0][0], 'js');
assert.equal(commands().length, 2);
assert.deepEqual(JSON.parse(JSON.stringify(commands()[1])), ['config', id, {
  allow_google_signals: false, allow_ad_personalization_signals: false,
}]);

for (const event of Object.values(BOOKING_EVENTS)) {
  trackBookingEvent(event, checkout);
}
trackBookingEvent(BOOKING_EVENTS.checkoutHandoff, checkout);
assert.deepEqual(JSON.parse(JSON.stringify(commands().slice(2))), [['event', 'begin_checkout', {
  property_slug: 'lowell', listing_id: '455632', check_in: '2027-01-12', check_out: '2027-01-15',
  guests: 2, nights: 3, page_kind: 'property', transport_type: 'beacon',
}]]);
const handoffs = window.vaq.filter(([cmd, data]) => cmd === 'event' && data.name === BOOKING_EVENTS.checkoutHandoff);
assert.equal(handoffs.length, 1);
assert.equal(handoffs[0][1].data.utm_source, 'fixture');
assert.doesNotMatch(JSON.stringify(handoffs[0]), /2027-01-|page_kind/);

window.location.pathname = '/book/lowell';
trackBookingEvent(BOOKING_EVENTS.checkoutHandoff, { propertySlug: 'lowell', checkIn: 'invalid' });
assert.deepEqual({ ...commands().at(-1)[2] }, { property_slug: 'lowell', page_kind: 'book', transport_type: 'beacon' });
window.gtag = () => { throw Error('blocked'); };
assert.doesNotThrow(() => ga.trackGaEvent('begin_checkout', {}));
delete globalThis.window;

const disclosure = component('components/privacy/AnalyticsDisclosure', {});
const privacy = component('app/privacy/page', { '@/components/privacy/AnalyticsDisclosure': disclosure });
const html = renderToStaticMarkup(React.createElement(privacy.default));
assert.deepEqual(Object.keys(privacy.metadata).sort(), ['description', 'title']);
assert.match(html, /Google Analytics 4/);
assert.match(html, />_ga<.*>_ga_NRNBRDJ3D9</);
assert.ok(html.includes('https://tools.google.com/dlpage/gaoptout'));
assert.ok(html.includes('https://policies.google.com/privacy'));
assert.doesNotMatch(html, /\b\d+\s+[\w .]+\s(?:street|st|road|rd|ave|avenue|drive|dr|lane|ln|way|blvd)\b/i);
console.log('PASS: GA4 guards, SSR, config, beacon handoff, Vercel isolation and privacy disclosure');
