import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { resolveSeason, seasonalPolicy, seasonalThemes, seasonalBootScript, seasonalHeroStyles, seasonalHeroSource } from '../src/lib/seasonal-theme.ts';

test('Denver boundaries are start-inclusive and end-exclusive, independent of UTC date', () => {
  for (const [date, expected] of [
    ['2026-11-15T06:59:59Z','summer'], ['2026-11-15T07:00:00Z','winter'],
    ['2027-04-15T05:59:59Z','winter'], ['2027-04-15T06:00:00Z','summer'],
    ['2027-01-01T00:00:00Z','winter'], ['2027-07-01T00:00:00Z','summer'],
  ]) assert.equal(resolveSeason(null,new Date(date),seasonalPolicy),expected,date);
  assert.equal(resolveSeason(null,new Date('2027-06-01T12:00:00Z'),{...seasonalPolicy,winterStart:'05-01',winterEnd:'08-01'}),'winter');
});
test('manual modes take precedence; invalid values use the seasonal calendar', () => {
  const now=new Date('2026-12-03T12:00:00Z');
  assert.equal(resolveSeason('summer',now,seasonalPolicy),'summer');
  assert.equal(resolveSeason('winter',new Date('2027-07-01'),seasonalPolicy),'winter');
  for (const v of ['',null,undefined,'fall','WINTER','<script>']) assert.equal(resolveSeason(v,now,seasonalPolicy),'winter');
});
test('pre-paint bootstrap works with denied or invalid storage and leaves private routes alone', () => {
  for(const path of ['/','/book/granary','/admin','/admin/analytics','/internal']) {
    const document={documentElement:{dataset:{}}};
    vm.runInNewContext(seasonalBootScript,{document,location:{pathname:path},localStorage:{getItem(){throw new Error('denied')}},Intl,Date});
    assert.equal(document.documentElement.dataset.season, /^\/(admin|internal)/.test(path)?undefined:resolveSeason(null,new Date(),seasonalPolicy));
  }
  const document={documentElement:{dataset:{}}};
  vm.runInNewContext(seasonalBootScript,{document,location:{pathname:'/'},localStorage:{getItem(){return 'summer'}},Intl,Date});
  assert.equal(document.documentElement.dataset.season,'summer');
});
test('four future themes map to exact existing logos and responsive derivative files', () => {
  assert.deepEqual(Object.keys(seasonalThemes),['winter','spring','summer','fall']);
  for(const theme of Object.values(seasonalThemes)) {
    assert.ok(fs.existsSync(`public${theme.logo}`));
    for(const width of [390,1440,1920])assert.match(seasonalHeroSource(theme.mode,width), /^https:\/\/a11jnypwklkikoae\.public\.blob\.vercel-storage\.com\/seasonal\/(?:v3-approved|paired-hero-v1)\//);
  }
  assert.ok(seasonalHeroStyles.includes('@media(max-width:639px)'));
});
