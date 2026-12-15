const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

(async () => {
  const prefill = await import('../src/lib/booking-prefill.ts');
  const analytics = await import('../src/lib/booking-analytics.ts');
  const alternatives = await import('../src/lib/booking-alternatives.ts');
  const homes = await import('../src/lib/roamstead-homes.ts');
  const path = await import('../src/lib/booking-path.ts');
  const code = ts.transpileModule(fs.readFileSync('src/components/booking/RoamsteadBooking.tsx', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  class FixedDate extends Date {
    constructor(...args) { super(...(args.length ? args : ['2026-11-27T12:00:00Z'])); }
  }
  async function mount(search, { status = 200, modify = () => {}, listingId = 455631, responseMode, otherMode, timeoutTest = false } = {}) {
    const slots = [], effects = [], requests = [], events = [], timeouts = [];
    let index = 0, dirty = true, html = '', tree, captures = 0;
    const exports = {};
    const hooks = {
      ...React,
      useState(initial) {
        const at = index++;
        if (!(at in slots)) slots[at] = typeof initial === 'function' ? initial() : initial;
        return [slots[at], value => { slots[at] = typeof value === 'function' ? value(slots[at]) : value; dirty = true; }];
      },
      useRef(initial) { const at = index++; return slots[at] ??= { current: initial }; },
      useMemo(fn) { const at = index++; return slots[at] ??= fn(); },
      useEffect(fn, deps) {
        const at = index++, prior = slots[at];
        if (!prior || deps.some((value, i) => !Object.is(value, prior.deps[i]))) {
          effects.push(() => { prior?.cleanup?.(); slots[at] = { deps, cleanup: fn() }; });
        }
      },
    };
    const context = {
      exports, Date: FixedDate, Intl, AbortController, AbortSignal: { any: AbortSignal.any, timeout: ms => { timeouts.push(ms); return AbortSignal.timeout(timeoutTest ? 5 : ms); } }, Response, console,
      window: { location: { search } },
      fetch: async (url, options) => {
        requests.push({ url, options });
        const params = new URL(url, 'https://local.test').searchParams;
        const start = params.get('startDate'), end = params.get('endDate');
        if (Number(params.get('listingId')) !== listingId && otherMode === 'pending') await new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(options.signal.reason),{once:true}));
        assert.ok((Date.parse(end) - Date.parse(start)) / 86400000 <= 75);
        const days = [];
        for (let time = Date.parse(start); time <= Date.parse(end); time += 86400000) {
          const day = { date: new Date(time).toISOString().slice(0, 10), available: true, arrivalAllowed: true, departureAllowed: true, minimumStay: 2, maximumStay: 365 };
          if (Number(params.get('listingId')) === listingId) modify(day);
          else if (otherMode === 'closed') day.available = false;
          else if (otherMode === 'one-night') day.minimumStay = 1;
          days.push(day);
        }
        if (Number(params.get('listingId')) !== listingId && otherMode === 'failed') throw Error('offline');
        if (responseMode === 'network') throw Error('offline');
        if (responseMode === 'json') return new Response('not json', {status});
        if (responseMode === 'missing') return Response.json({}, {status});
        if (responseMode === 'configured') return Response.json({configured:false}, {status});
        return Response.json({ days }, { status });
      },
      require(name) {
        if (name === 'next/image') return { default: props => React.createElement('img', props) };
        if (name === '@/lib/roamstead-homes') return homes;
        if (name === '@/lib/booking-other-homes') return otherExports;
        if (name === 'react') return hooks;
        if (name === 'react/jsx-runtime') return require(name);
        if (name === '@/lib/booking-alternatives') return alternatives;
        if (name === '@/lib/booking-calendar-request') return { fetchBookingCalendar: (url, signal) => context.fetch(url, { signal, cache: 'no-store' }) };
        if (name === '@/lib/booking-prefill') return prefill;
        if (name === '@/lib/booking-analytics') return analytics;
        if (name === '@/lib/booking-path') return path;
        if (name === '@/lib/analytics') return { getFirstTouchAttribution() { captures++; return null; }, trackBookingEvent: (...args) => events.push(args) };
        throw Error(name);
      },
    };
    const otherExports = {};
    vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/booking-other-homes.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText, {...context, exports:otherExports});
    vm.runInNewContext(code, context);
    for (let round = 0; round < 30; round++) {
      while (dirty) {
        dirty = false; index = 0;
        tree = exports.RoamsteadBooking({ listingId, propertySlug: 'granary' });
        html = renderToStaticMarkup(tree);
        effects.splice(0).forEach(fn => fn());
      }
      if (round === 0) assert.equal(captures, 1, 'First touch captured before availability resolves');
      await new Promise(resolve => setImmediate(resolve));
    }
    function nodes(node = tree) {
      if (!node || typeof node !== 'object') return [];
      return [node, ...React.Children.toArray(node.props?.children).flatMap(child => nodes(child))];
    }
    function click(predicate) {
      const node = nodes().find(predicate); assert.ok(node, 'click target exists'); assert.ok(!node.props.disabled);
      node.props.onClick({preventDefault() { throw Error('Unexpected navigation prevention'); }});
      index = 0; tree = exports.RoamsteadBooking({ listingId, propertySlug: 'granary' });
      html = renderToStaticMarkup(tree);
      return node;
    }
    async function settle() {
      for (let n=0;n<10;n++) await new Promise(resolve=>setImmediate(resolve));
      index=0; tree=exports.RoamsteadBooking({listingId,propertySlug:'granary'}); html=renderToStaticMarkup(tree);
    }
    return { settle, timeouts, unmount: () => slots.forEach(slot => slot?.cleanup?.()), get html() { return html; }, requests, events, slots, click, nodes };
  }
  const query = '?start=2027-03-30&end=2027-04-02&numberOfGuests=3';
  const good = await mount(query);
  assert.equal((good.html.match(/aria-pressed="true"/g) || []).length, 2);
  assert.match(good.html, /March 2027/);
  assert.equal(good.slots[10], 0, 'Step stays on date picker');
  assert.equal(good.slots[11], 3, 'Adults prefilled');
  assert.equal(good.slots[12], 0, 'Children remain zero');
  assert.ok(good.requests.some(({url}) => url.includes('startDate=2027-03-01&endDate=2027-05-14')));
  assert.ok(good.requests[0].options.signal.aborted, 'Old month request cancelled');
  assert.ok(!good.events.some(([name]) => [analytics.BOOKING_EVENTS.guestStep, analytics.BOOKING_EVENTS.checkoutHandoff].includes(name)));
  for (const status of [503, 500]) {
    const failed = await mount(query, { status });
    assert.doesNotMatch(failed.html, /aria-pressed="true"/);
    assert.equal(failed.slots[7], null);
    assert.equal(failed.slots[8], null);
    assert.equal(failed.slots[11], 3);
  }
  for (const modify of [
    day => { if (day.date === '2027-03-30') day.arrivalAllowed = false; },
    day => { if (day.date === '2027-03-31') day.available = false; },
    day => { day.minimumStay = 4; },
    day => { day.maximumStay = 2; },
    day => { if (day.date === '2027-04-02') day.departureAllowed = false; },
  ]) assert.doesNotMatch((await mount(query, { modify })).html, /aria-pressed="true"/);
  const invalidGuests = await mount(query.replace('numberOfGuests=3', 'numberOfGuests=5'));
  assert.equal(invalidGuests.slots[11], 2);
  assert.equal((invalidGuests.html.match(/aria-pressed="true"/g) || []).length, 2);
  const long = await mount('?start=2027-03-30&end=2027-07-02');
  assert.equal(long.slots[7], '2027-03-30');
  assert.equal(long.slots[8], '2027-07-02');
  for (const [status, responseMode, reason, name] of [
    [200,'missing','bad_response',analytics.BOOKING_EVENTS.dateCheckError],
    [200,'json','bad_response',analytics.BOOKING_EVENTS.dateCheckError],
    [400,undefined,'invalid_input',analytics.BOOKING_EVENTS.dateCheckError],
    [429,undefined,'rate_limited',analytics.BOOKING_EVENTS.dateCheckUnavailable],
    [502,undefined,'upstream_error',analytics.BOOKING_EVENTS.dateCheckUnavailable],
    [503,'configured','not_configured',analytics.BOOKING_EVENTS.dateCheckUnavailable],
    [504,undefined,'upstream_error',analytics.BOOKING_EVENTS.dateCheckError],
    [200,'network','network',analytics.BOOKING_EVENTS.dateCheckError],
  ]) {
    const failed=await mount('', {status,responseMode});
    const outcomes=failed.events.filter(([event])=>[analytics.BOOKING_EVENTS.dateCheckError,analytics.BOOKING_EVENTS.dateCheckUnavailable,analytics.BOOKING_EVENTS.dateCheckSuccess].includes(event));
    assert.equal(outcomes.length,1); assert.equal(outcomes[0][0],name); assert.equal(outcomes[0][1].reason,reason);
    assert.equal(failed.events.filter(([event])=>event===analytics.BOOKING_EVENTS.dateCheckAttempt).length,1);
  }
  assert.equal(good.events.filter(([name])=>name===analytics.BOOKING_EVENTS.dateCheckSuccess).length,1,'Aborted old month emits no outcome');
  for (const otherMode of [undefined,'closed','failed']) {
    const interactive = await mount('', {otherMode,modify: day => { if (['2026-11-28','2026-11-30'].includes(day.date)) day.available=false; }});
    const checksBefore=interactive.events.filter(([name])=>name.startsWith('booking_date_check_')).length;
    const clickArrival=()=>interactive.click(node => node.type==='button' && node.props['aria-label']?.startsWith('Nov 29, 2026'));
    clickArrival();
    assert.doesNotMatch(interactive.html, /Other homes open on your dates/,'No extra UI during lookup');
    await interactive.settle();
    assert.match(interactive.html, /That check-in date is booked at this home\./);
    assert.doesNotMatch(interactive.html, /Nearest open stays|Try one of these nearby stays/);
    assert.equal(interactive.slots[7], '2026-11-29');
    assert.equal(interactive.slots[8], null);
    assert.equal(interactive.events.filter(([name])=>name.startsWith('booking_date_check_')).length,checksBefore);
    const blockedEvent=interactive.events.find(([name])=>name===analytics.BOOKING_EVENTS.dateSelectionBlocked);
    assert.equal(blockedEvent[1].reason, 'no_checkout'); assert.equal(blockedEvent[1].other_homes_available, otherMode ? 0 : 3);
    assert.equal(blockedEvent[1].alternatives,undefined);
    const cards=interactive.nodes().filter(node=>node.type==='a' && node.props.href?.startsWith('/properties/'));
    if (!otherMode) {
      assert.match(interactive.html,/Other homes open on your dates/);
      assert.match(interactive.html,/That check-in date is booked at this home\./);
      assert.deepEqual(cards.map(node=>node.props.href),['hygge-house','lowell','powder-room'].map(slug=>`/properties/${slug}?start=2026-11-29&end=2026-12-01&numberOfGuests=2`));
      cards[0].props.onClick();
      const event=interactive.events.at(-1);
      assert.equal(event[0],analytics.BOOKING_EVENTS.otherHomeClick); assert.equal(event[1].target_slug,'hygge-house'); assert.equal(event[1].nights,2);
      const properties=analytics.composeBookingProperties(event[1],{});
      assert.ok(!JSON.stringify(properties).includes('2026-')); assert.equal(properties.property_slug,'granary');
    } else if (otherMode==='closed') { assert.match(interactive.html,/Those dates are currently unavailable\. Try other dates or <a href="mailto:chris@roamstead-co\.com"[^>]*>reach out to us directly<\/a>\./); assert.doesNotMatch(interactive.html,/all our homes|our other homes/i); }
    else assert.doesNotMatch(interactive.html,/Other homes open on your dates|Those dates are currently unavailable/);
    const count=interactive.requests.length; clickArrival(); await interactive.settle();
    if (otherMode==='failed') assert.ok(interactive.requests.length>count,'Failed lookups are tried again'); else assert.equal(interactive.requests.length,count,'Same dates reuse cached successful results');
  }
  for (const finish of ['replace','unmount','timeout']) {
    const pending=await mount('', {otherMode:'pending',timeoutTest:finish==='timeout',modify:day=>{if(day.date==='2026-11-30')day.available=false;}});
    pending.click(node=>node.type==='button' && node.props['aria-label']?.startsWith('Nov 29, 2026'));
    const requests=pending.requests.filter(({url})=>!url.includes('listingId=455631'));
    assert.equal(requests.length,3);assert.deepEqual(pending.timeouts,[8000]);
    if(finish==='replace') pending.click(node=>node.type==='button' && node.props['aria-label']?.startsWith('Nov 27, 2026'));
    else if(finish==='unmount') pending.unmount();
    else await new Promise(resolve=>setTimeout(resolve,15));
    await pending.settle();
    assert.ok(requests.every(({options})=>options.signal.aborted));
    assert.doesNotMatch(pending.html,/Other homes open on your dates|Those dates are currently unavailable/);
    assert.equal(pending.events.filter(([name])=>name===analytics.BOOKING_EVENTS.dateSelectionBlocked).length,1);
  }
  const short=await mount('?numberOfGuests=3',{otherMode:'one-night'});
  short.click(node=>node.type==='button' && node.props['aria-label']?.startsWith('Nov 27, 2026'));
  short.click(node=>node.type==='button' && node.props['aria-label']?.startsWith('Nov 28, 2026'));
  await short.settle();
  assert.ok(short.nodes().filter(node=>node.type==='a' && node.props.href?.startsWith('/properties/')).every(node=>node.props.href.endsWith('?start=2026-11-27&end=2026-11-28&numberOfGuests=3')));
  assert.equal(short.events.find(([name])=>name===analytics.BOOKING_EVENTS.dateSelectionBlocked)[1].reason,'min_stay');
  const manual=await mount('');
  manual.click(node=>node.type==='button' && node.props['aria-label']?.startsWith('Nov 27, 2026'));
  manual.click(node=>node.type==='button' && node.props['aria-label']?.startsWith('Nov 29, 2026'));
  assert.equal(manual.events.filter(([name])=>name===analytics.BOOKING_EVENTS.datesSelected).length,1);
  manual.click(node => node.type==='button' && typeof node.props.children==='string' && node.props.children.startsWith('Continue'));
  const link=manual.nodes().find(node=>node.type==='a' && node.props.href?.includes('/checkout/'));
  assert.equal(link.props.href,analytics.hostawayCheckoutHref(455631,manual.slots[7],manual.slots[8],2));
  link.props.onClick({preventDefault(){throw Error('Native link must remain');}});
  assert.equal(manual.events.at(-1)[0],analytics.BOOKING_EVENTS.checkoutHandoff,'Recorded before native navigation');
  assert.equal(manual.events.at(-1)[1].checkIn, '2026-11-27');
  assert.equal(manual.events.at(-1)[1].checkOut, '2026-11-29');
  assert.ok(!good.events.some(([name])=>name===analytics.BOOKING_EVENTS.datesSelected), 'Prefill never emits dates selected');
  console.log('PASS: mounted prefill waits for live data, later/cross-month dates, chunked ranges, failures, stay rules, guest independence, no auto-advance');
})().catch(error => { console.error(error); process.exitCode = 1; });
