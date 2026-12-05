const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),ts=require('typescript');
test('persistent root clears private themes and restores preference across client navigation, including denied storage',async()=>{
 const theme=await import('../src/lib/seasonal-theme.ts');
 for(const denied of[false,true]){
 let pathname='/',effects=[],ref={current:undefined},events=0;
 const root={dataset:{season:'winter'}},exports={};
 const code=ts.transpileModule(fs.readFileSync('src/components/seasonal/SeasonalRouteBoundary.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
 vm.runInNewContext(code,{exports,document:{documentElement:root},localStorage:{getItem(){if(denied)throw Error('denied');return 'winter'}},window:{dispatchEvent(){events++}},Event,Date,require(name){if(name==='react')return {useLayoutEffect:f=>effects.push(f),useRef:()=>ref};if(name==='next/navigation')return {usePathname:()=>pathname};if(name==='@/lib/seasonal-theme')return theme;throw Error(name)}});
 const navigate=p=>{pathname=p;exports.SeasonalRouteBoundary();effects.splice(0).forEach(f=>f())};
 navigate('/');assert.equal(root.dataset.season,'winter');
 for(const path of['/admin','/admin/analytics','/internal']){navigate(path);assert.equal(root.dataset.season,undefined);navigate('/properties');assert.equal(root.dataset.season,'winter')}
 assert.equal(events,7);
 }
});
