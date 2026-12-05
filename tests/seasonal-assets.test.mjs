import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { seasonalAssetSource, seasonalAssetOrigin } from '../src/lib/seasonal-assets.ts';
import { seasonalHeroSource, seasonalImageSource } from '../src/lib/seasonal-theme.ts';
const manifest=JSON.parse(fs.readFileSync('config/seasonal-assets.json','utf8'));

test('responsive selections resolve to the existing property library or pinned public derivatives',()=>{
 assert.equal(manifest.assets.length,21);
 assert.equal(new Set(manifest.assets.map(a=>a.source)).size,21);
 const used=new Set();
 for(const mode of ['winter','summer']){
  for(const width of [390,639,640,1440,1601,1920])used.add(seasonalHeroSource(mode,width));
  for(const slot of ['gather','activity','nature','collection'])for(const width of [390,1440])used.add(seasonalImageSource(slot,mode,width));
 }
 assert.deepEqual(used,new Set([...manifest.assets.filter(a=>a.file !== "winter-2400.webp" && !a.file.startsWith("gather-")).map(a=>a.source), "/images/lowell/dining.jpg", "/images/editorial/gather-winter-fireside-v1.webp"])); // Retain former hero/Gather derivatives for rollback.
 for (const file of ["public/images/lowell/dining.jpg", "public/images/editorial/gather-winter-fireside-v1.webp"]) assert.ok(fs.existsSync(file));
 for(const a of manifest.assets){const u=new URL(a.source);assert.equal(u.origin,seasonalAssetOrigin);assert.ok(u.pathname.includes(`/seasonal/${a.file.startsWith("winter-paired") ? "paired-hero-v1" : "v3-approved"}/${a.sha256}-`));assert.equal(seasonalAssetSource(a.file),a.source);assert.ok(a.bytes>0);}
 assert.throws(()=>seasonalAssetSource('original.jpg'),/Unregistered/);
});
test('standard build has no asset downloader, private credentials or preview photo switch',()=>{
 const pkg=JSON.parse(fs.readFileSync('package.json'));
 assert.equal(pkg.scripts.build,'next build');assert.equal(pkg.scripts.prebuild,undefined);
 assert.equal(fs.existsSync('scripts/prepare-seasonal-assets.mjs'),false);
 const theme=fs.readFileSync('src/lib/seasonal-theme.ts','utf8');assert.ok(!theme.includes('NEXT_PUBLIC_ROAMSTEAD_SEASONAL_PHOTOS'));assert.ok(!theme.includes('/images/seasons/'));
});
