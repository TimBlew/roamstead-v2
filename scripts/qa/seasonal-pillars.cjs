// Read-only browser checks. Requires Playwright and axe-core on NODE_PATH.
const {chromium,webkit}=require('playwright');
const fs=require('fs'),assert=require('node:assert/strict');
const base=process.env.ROAM_BASE||'http://127.0.0.1:4312';
const out=process.env.ROAM_EVIDENCE||'/private/tmp/roamstead-pillars';fs.mkdirSync(out,{recursive:true});
const slots=['gather','activity','nature'];
async function setup(c,season){
 await c.addInitScript(s=>localStorage.setItem('rs_season_v1',s),season);
 if(process.env.VERCEL_OIDC_TOKEN)await c.route(base+'/**',r=>r.continue({headers:{...r.request().headers(),'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN}}));
}
async function ready(p,season){
 await p.waitForFunction(s=>{const cards=[...document.querySelectorAll('[data-pillar-image]')];return cards.length===3&&cards.every(e=>e.dataset.scene===s&&e.dataset.loading==='false')},season);
 await p.waitForTimeout(600);
}
async function show(p){await p.locator('[data-pillar-image="activity"]').evaluate(e=>e.closest('section').scrollIntoView({block:'center'}));await p.evaluate(()=>document.fonts.ready);}
async function instrument(p){await p.evaluate(()=>{
 window.frames=[];window.nodes=[...document.querySelector('[data-pillar-image]').closest('section').querySelectorAll('h3,p')];window.stopFrames=false;
 const sample=()=>{window.frames.push({opacities:[...document.querySelectorAll('.pillar-image__winter')].map(e=>+getComputedStyle(e).opacity),nodes:window.nodes.map(e=>{const r=e.getBoundingClientRect();let visible=e.isConnected;for(let n=e;n instanceof HTMLElement;n=n.parentElement)visible&&=getComputedStyle(n).opacity==='1';return {visible,text:e.textContent,rect:[r.x,r.y,r.width,r.height]}})});if(!window.stopFrames)requestAnimationFrame(sample)};sample();
})}
async function inspect(p){
 const frames=await p.evaluate(()=>{window.stopFrames=true;return window.frames});
 assert.equal(frames[0].nodes.length,6);
 assert.ok(new Set(frames.map(f=>f.opacities[0])).size>8,'real intermediate blend frames');
 for(const f of frames){assert.equal(f.opacities.length,3);assert.ok(Math.max(...f.opacities)-Math.min(...f.opacities)<.002,'three fades synchronized');for(let i=0;i<6;i++){assert.ok(f.nodes[i].visible);assert.deepEqual(f.nodes[i],frames[0].nodes[i],'all text nodes continuously mounted and stationary')}}
 return {frames:frames.length,intermediateOpacityValues:new Set(frames.map(f=>f.opacities[0])).size,textStable:true,synchronized:true};
}
function imageMode(url){if(url.includes('/_next/image?')){const src=new URL(url).searchParams.get('url');if(src==='/images/lowell/dining.jpg')return 'summer';if(src==='/images/editorial/gather-winter-fireside-v1.webp')return 'winter'}const match=url.match(/(?:activity|nature)-(summer|winter)-/);return match?.[1]}
(async()=>{
 const results={cases:[],errors:[]},b=await chromium.launch();
 for(const width of [1440,390,320])for(const season of ['summer','winter']){
  const c=await b.newContext({viewport:{width,height:900},recordVideo:season==='summer'&&width!==320?{dir:out+'/video',size:{width,height:900}}:undefined});await setup(c,season);
  const p=await c.newPage(),requests=[];p.on('request',r=>{const mode=imageMode(r.url());if(mode)requests.push({mode,url:r.url()})});p.on('pageerror',e=>results.errors.push(e.message));
  await p.goto(base);await show(p);await ready(p,season);assert.ok(requests.length>=3);assert.ok(requests.every(r=>r.mode===season),'initial load requests selected season only');
  const section=p.locator('[data-pillar-image="gather"]').locator('xpath=ancestor::section');await section.screenshot({path:`${out}/${season}-${width}.png`});
  await instrument(p);await p.getByRole('switch').click();await ready(p,season==='summer'?'winter':'summer');const result=await inspect(p);
  await p.getByRole('switch').click();await p.waitForTimeout(140);await p.getByRole('switch').click();await p.waitForTimeout(100);await p.getByRole('switch').click();await ready(p,season);
  for(const duration of await p.locator('.pillar-image__winter').evaluateAll(es=>es.map(e=>getComputedStyle(e).transitionDuration)))assert.equal(duration,'0.5s');
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const violations=await section.evaluate(async e=>(await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id));assert.deepEqual(violations,[]);
  results.cases.push({width,season,...result,initialSelectedSeasonOnly:true,rapidReversal:true,axe:violations});const video=p.video();await c.close();if(video)await video.saveAs(`${out}/pillars-transition-${width}.webm`);
 }
 // One slow/failed card must hold all three outgoing scenes, then retry as a group.
 for(const fail of [false,true]){
  const c=await b.newContext({viewport:{width:390,height:900}});await setup(c,'summer');await c.route('**/*nature-winter-mobile*',async r=>{await new Promise(r=>setTimeout(r,1500));return fail?r.abort():r.fallback()});
  const p=await c.newPage();await p.goto(base);await show(p);await ready(p,'summer');await p.getByRole('switch').click();await p.waitForTimeout(350);
  assert.deepEqual(await p.locator('[data-pillar-image]').evaluateAll(es=>es.map(e=>e.dataset.scene)),['summer','summer','summer']);assert.deepEqual(await p.locator('.pillar-image__winter').evaluateAll(es=>es.map(e=>getComputedStyle(e).opacity)),['0','0','0']);
  if(fail){await p.waitForFunction(()=>[...document.querySelectorAll('[data-pillar-image]')].every(e=>e.dataset.loading==='error'));await c.unroute('**/*nature-winter-mobile*');await p.getByRole('switch').press('ArrowLeft');}
  await ready(p,'winter');await c.close();
 }
 // Reversing while an alternate image is still downloading must cancel its reveal.
 const reversal=await b.newContext({viewport:{width:390,height:900}});await setup(reversal,'summer');await reversal.route('**/*nature-winter-mobile*',async r=>{await new Promise(r=>setTimeout(r,1200));return r.fallback()});const rp=await reversal.newPage();await rp.goto(base);await show(rp);await ready(rp,'summer');await rp.getByRole('switch').click();await rp.waitForTimeout(100);await rp.getByRole('switch').click();await ready(rp,'summer');await rp.waitForTimeout(1300);assert.deepEqual(await rp.locator('[data-pillar-image]').evaluateAll(es=>es.map(e=>e.dataset.scene)),['summer','summer','summer']);await reversal.close();results.pendingDownloadReversal=true;
 // Before intersection, none of the pillar photographs should download.
 const lazy=await b.newContext({viewport:{width:390,height:350}});await setup(lazy,'summer');const lp=await lazy.newPage(),lazyRequests=[];lp.on('request',r=>{if(imageMode(r.url()))lazyRequests.push(r.url())});await lp.goto(base);await lp.waitForTimeout(1000);assert.deepEqual(lazyRequests,[]);await show(lp);await ready(lp,'summer');await lazy.close();results.lazyLoading=true;
 const c=await b.newContext({viewport:{width:390,height:900},reducedMotion:'reduce'});await setup(c,'summer');const p=await c.newPage();await p.goto(base);await show(p);await ready(p,'summer');assert.deepEqual(await p.locator('.pillar-image__winter').evaluateAll(es=>es.map(e=>getComputedStyle(e).transitionDuration)),['0s','0s','0s']);await p.getByRole('switch').click();await ready(p,'winter');await c.close();results.slowAndFailedImageGroupRetention=true;results.retry=true;results.reducedMotion=true;
 const wb=await webkit.launch(),wc=await wb.newContext({viewport:{width:390,height:900}});await setup(wc,'summer');const wp=await wc.newPage();await wp.goto(base);await show(wp);await ready(wp,'summer');await instrument(wp);await wp.getByRole('switch').click();await ready(wp,'winter');results.webkit=await inspect(wp);await wb.close();assert.deepEqual(results.errors,[]);await b.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
})().catch(e=>{console.error(e);process.exit(1)});
