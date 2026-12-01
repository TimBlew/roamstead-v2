import test from 'node:test';
import assert from 'node:assert/strict';
import { availableOtherHomes, lookupOtherHomes } from '../src/lib/booking-other-homes.ts';
import { ROAMSTEAD_HOMES } from '../src/lib/roamstead-homes.ts';
const input={currentListingId:455631,checkIn:'2026-12-01',checkOut:'2026-12-03',guests:4};
const days=()=>Object.fromEntries([1,2,3].map(n=>{const date=`2026-12-0${n}`;return [date,{date,available:true,arrivalAllowed:true,departureAllowed:true,minimumStay:2,maximumStay:5}];}));
test('same-date homes honor all stay rules, capacity, failures and stable order',()=>{
 const results=ROAMSTEAD_HOMES.map(home=>({listingId:home.listingId,days:days()})).reverse();
 assert.deepEqual(availableOtherHomes(results,input).map(h=>h.slug),['hygge-house','lowell','powder-room']);
 assert.deepEqual(availableOtherHomes(results,{...input,guests:9}).map(h=>h.slug),['hygge-house']);
 for(const change of [d=>d['2026-12-02'].available=false,d=>d['2026-12-01'].arrivalAllowed=false,d=>d['2026-12-03'].departureAllowed=false,d=>d['2026-12-01'].minimumStay=3,d=>d['2026-12-01'].maximumStay=1,d=>delete d['2026-12-02']]) {
   const data=days();change(data);assert.deepEqual(availableOtherHomes([{listingId:455635,days:data}],input),[]);
 }
 assert.deepEqual(availableOtherHomes([{listingId:455635,days:null}],input),[]);
});
test('parallel single-try lookup caches per listing/date range and handles cancellation',async()=>{
 const prior=globalThis.fetch, cache=new Map();let calls=[];
 try {
  globalThis.fetch=async(url)=>{calls.push(url);if(url.includes('455632'))throw Error('offline');return Response.json({days:Object.values(days())});};
  const result=await lookupOtherHomes(input,cache,new AbortController().signal);
  assert.equal(calls.length,3);assert.ok(calls.every(url=>url.endsWith('startDate=2026-12-01&endDate=2026-12-03')));
  assert.deepEqual(availableOtherHomes(result,input).map(h=>h.slug),['hygge-house','powder-room']);
  await lookupOtherHomes(input,cache,new AbortController().signal);assert.equal(calls.length,4,'only the failed listing is looked up again');assert.equal(cache.size,2);
  const controller=new AbortController();controller.abort();
  const cancelledCache=new Map();await lookupOtherHomes(input,cancelledCache,controller.signal);assert.equal(cancelledCache.size,0);assert.equal(calls.length,4);
  globalThis.fetch=(_url,{signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
  const timedCache=new Map();const timer=setTimeout(()=>{},100);
  const timed=await lookupOtherHomes(input,timedCache,AbortSignal.timeout(5));clearTimeout(timer);
  assert.ok(timed.every(r=>r.days===null));assert.equal(timedCache.size,0,'timeouts are not cached');
 }finally{globalThis.fetch=prior;}
});
