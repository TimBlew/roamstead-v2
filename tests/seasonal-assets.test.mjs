import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

test('asset preparation verifies local bytes, fails closed and recovers approved public derivatives without credentials', () => {
 const root=mkdtempSync(join(tmpdir(),'roam-assets-'));
 try {
  for(const dir of ['scripts','config','public/images/seasons'])mkdirSync(join(root,dir),{recursive:true});
  writeFileSync(join(root,'scripts/prepare-seasonal-assets.mjs'),readFileSync('scripts/prepare-seasonal-assets.mjs'));
  const bytes=Buffer.from('approved derivative fixture');
  writeFileSync(join(root,'config/seasonal-assets.json'),JSON.stringify({version:'test',assets:[{file:'winter-mobile.webp',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}]}));
  const env={...process.env};
  const setSource=source=>{const file=join(root,'config/seasonal-assets.json');const m=JSON.parse(readFileSync(file));m.assets[0].source=source;writeFileSync(file,JSON.stringify(m));};
  const run=(extra={},args=[])=>spawnSync(process.execPath,[...args,join(root,'scripts/prepare-seasonal-assets.mjs')],{env:{...env,...extra},encoding:'utf8'});
  assert.notEqual(run().status,0,'missing assets must stop the build');
  const target=join(root,'public/images/seasons/winter-mobile.webp');
  writeFileSync(target,'corrupt');assert.notEqual(run().status,0);
  writeFileSync(target,bytes);assert.equal(run().status,0);
  rmSync(target);
  setSource('https://example.com/winter-mobile.webp');assert.notEqual(run().status,0,'unapproved origins are rejected');
  setSource('https://cdn.sanity.io/images/project/production/approved.webp');
  const mock=join(root,'fetch.mjs');
  writeFileSync(mock,`import assert from 'node:assert/strict';globalThis.fetch=async(url,options)=>{assert.equal(String(url),'https://cdn.sanity.io/images/project/production/approved.webp');assert.equal(options.headers,undefined);assert.equal(options.redirect,'error');return new Response(${JSON.stringify(bytes.toString())});};`);
  assert.equal(run({},['--import',mock]).status,0);
  assert.deepEqual(readFileSync(target),bytes);
  rmSync(target);writeFileSync(mock,"globalThis.fetch=async()=>new Response('wrong');");
  assert.notEqual(run({},['--import',mock]).status,0,'remote integrity failures stop the build');
 } finally {rmSync(root,{recursive:true,force:true});}
});
