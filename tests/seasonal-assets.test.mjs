import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

test('asset preparation verifies local bytes, fails closed and authenticates missing-file recovery', () => {
 const root=mkdtempSync(join(tmpdir(),'roam-assets-'));
 try {
  for(const dir of ['scripts','config','public/images/seasons'])mkdirSync(join(root,dir),{recursive:true});
  writeFileSync(join(root,'scripts/prepare-seasonal-assets.mjs'),readFileSync('scripts/prepare-seasonal-assets.mjs'));
  const bytes=Buffer.from('approved derivative fixture');
  writeFileSync(join(root,'config/seasonal-assets.json'),JSON.stringify({version:'test',assets:[{file:'winter-mobile.webp',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}]}));
  const env={...process.env,ROAMSTEAD_ASSET_BASE_URL:'',ROAMSTEAD_ASSET_READ_TOKEN:'',VERCEL_OIDC_TOKEN:''};
  const run=(extra={},args=[])=>spawnSync(process.execPath,[...args,join(root,'scripts/prepare-seasonal-assets.mjs')],{env:{...env,...extra},encoding:'utf8'});
  assert.notEqual(run().status,0,'missing assets must stop the build');
  const target=join(root,'public/images/seasons/winter-mobile.webp');
  writeFileSync(target,'corrupt');assert.notEqual(run().status,0);
  writeFileSync(target,bytes);assert.equal(run().status,0);
  rmSync(target);
  assert.notEqual(run({ROAMSTEAD_ASSET_BASE_URL:'https://example.com/',ROAMSTEAD_ASSET_READ_TOKEN:'test'}).status,0,'credentials cannot be sent to other hosts');
  const mock=join(root,'fetch.mjs');
  writeFileSync(mock,`import assert from 'node:assert/strict';globalThis.fetch=async(url,options)=>{assert.equal(String(url),'https://test.private.blob.vercel-storage.com/v3/winter-mobile.webp');assert.equal(options.headers.Authorization,'Bearer test');assert.equal(options.redirect,'error');return new Response(${JSON.stringify(bytes.toString())});};`);
  assert.equal(run({ROAMSTEAD_ASSET_BASE_URL:'https://test.private.blob.vercel-storage.com/v3/',ROAMSTEAD_ASSET_READ_TOKEN:'test'},['--import',mock]).status,0);
  assert.deepEqual(readFileSync(target),bytes);
  rmSync(target);writeFileSync(mock,"globalThis.fetch=async()=>new Response('wrong');");
  assert.notEqual(run({ROAMSTEAD_ASSET_BASE_URL:'https://test.private.blob.vercel-storage.com/v3/',ROAMSTEAD_ASSET_READ_TOKEN:'test'},['--import',mock]).status,0,'remote integrity failures stop the build');
 } finally {rmSync(root,{recursive:true,force:true});}
});
