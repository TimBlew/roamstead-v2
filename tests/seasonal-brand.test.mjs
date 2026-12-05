import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { officialPalettes, winterSemanticTokens, publicColorRoles } from '../src/lib/seasonal-brand.ts';
const luminance = hex => {const c=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722};
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
test('official seasonal base palettes remain exact and separate from derived roles',()=>{
 assert.deepEqual(Object.values(officialPalettes.winter),['#3D5A75','#6BA8D4','#9D7F6B']);
 assert.deepEqual(Object.values(officialPalettes.spring),['#5B9AA8','#9DDBFA','#6D9E5F']);
 assert.deepEqual(Object.values(officialPalettes.summer),['#7A9350','#4A8FC4','#E5A74D']);
 assert.deepEqual(Object.values(officialPalettes.fall),['#A83E3E','#D4915F','#D4A84F']);
});
test('winter body, heading, action, calendar and footer pairings meet normal-text AA',()=>{
 const t=winterSemanticTokens;
 for(const [fg,bg]of[['color-text-primary','color-bg-canvas'],['color-text-secondary','color-bg-surface'],['color-text-muted','color-bg-surface'],['color-brand-text','color-bg-surface'],['color-button-primary-text','color-button-primary-bg'],['color-text-dark-secondary','color-bg-second-surface']])assert.ok(contrast(t[fg],t[bg])>=4.5,`${fg} on ${bg}`);
 assert.ok(contrast(publicColorRoles.heading.winter,publicColorRoles['selection-tint'].winter)>=4.5);
});
test('winter vector variants change only the original fill, never geometry',()=>{
 for(const name of['roamstead-logo','roamstead-collective-logo'])assert.equal(fs.readFileSync(`public/${name}-winter.svg`,'utf8'),fs.readFileSync(`public/${name}.svg`,'utf8').replace('#4a6e56','#3D5A75'));
});

test('shared property hero uses a seasonal token while Senator preserves its base panel',()=>{
 const page=fs.readFileSync('src/app/properties/[slug]/page.tsx','utf8');
 assert.ok(page.includes('[background:var(--property-hero-panel)]'));
 assert.ok(page.includes('isSenator ? { background: "var(--property-hero-panel-base)" } : undefined'));
});
