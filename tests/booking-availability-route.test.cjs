const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), ts=require('typescript');
const code=ts.transpileModule(fs.readFileSync('src/app/api/hostaway/availability/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function fixture(statuses, {tokenStatuses=[],configured=true}={}) {
 const calls=[],logs=[],delays=[],exports={};
 vm.runInNewContext(code,{exports,URLSearchParams,AbortSignal,Date,Number,Response,process:{env:configured?{HOSTAWAY_ACCOUNT_ID:'fixture-account',HOSTAWAY_API_KEY:'fixture-key'}:{}},console:{error:(...args)=>logs.push(args)},setTimeout:(fn,ms)=>{delays.push(ms);fn();},require:name=>{assert.equal(name,'next/server');return {NextResponse:{json:(body,options)=>({body,...options})}};},fetch:async(url)=>{
  calls.push(url); const token=url.endsWith('/accessTokens'); const status=(token?tokenStatuses:statuses).shift()??200;
  if(status==='network')throw Error('fixture-key body must not be logged');
  return Response.json(token?{access_token:'fixture-token',expires_in:3600}:{result:[]},{status,headers:{'Retry-After':'1'}});
 }});
 return {calls,logs,delays,get:()=>exports.GET({nextUrl:new URL('http://local.test/api/hostaway/availability?listingId=455631&startDate=2026-12-01&endDate=2026-12-31')})};
}
test('calendar 503 then 200 succeeds and token is cached across requests',async()=>{
 const f=fixture([503,200,200]); assert.deepEqual((await f.get()).body.days,[]); await f.get();
 assert.equal(f.calls.filter(url=>url.endsWith('/accessTokens')).length,1); assert.equal(f.calls.length,4); assert.equal(f.delays[0],1000);
});
test('429 exhausted maps to rate_limited, logs only reason and status',async()=>{
 const f=fixture([429,429,429]); const result=await f.get(); assert.equal(result.status,429); assert.equal(result.body.reason,'rate_limited'); assert.equal(f.calls.length,4);
 assert.equal(JSON.stringify(f.logs),'[["Hostaway availability request failed",{"reason":"rate_limited","status":429}]]');
});
test('400 is never retried and network errors do not leak bodies',async()=>{
 const f=fixture([400]); assert.equal((await f.get()).status,502); assert.equal(f.calls.length,2);
 const network=fixture(['network','network','network']); assert.equal((await network.get()).body.reason,'upstream_error'); assert.doesNotMatch(JSON.stringify(network.logs),/fixture|body/);
});
test('token retries and calendar authorization refresh once',async()=>{
 const f=fixture([401,200],{tokenStatuses:[503,200,200]}); assert.ok((await f.get()).body.days); assert.equal(f.calls.filter(url=>url.endsWith('/accessTokens')).length,3);
 const denied=fixture([403,403]); assert.equal((await denied.get()).status,502); assert.equal(denied.calls.length,4);
});
test('missing configuration is explicit and makes no upstream calls',async()=>{
 const f=fixture([],{configured:false}); const result=await f.get(); assert.equal(result.status,503);assert.equal(result.body.reason,'not_configured');assert.equal(f.calls.length,0);
});
