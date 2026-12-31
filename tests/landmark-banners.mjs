// The banners between Bascom Hall's columns: when they change, and that the
// cloth hangs clear of the stone. No browser.
import assert from 'node:assert/strict';
import test from 'node:test';
import {madisonDate} from '../src/madison-time.js';
import {PORTICO} from '../src/landmark-bascom.js';
import {designs} from '../src/landmark-banner-art.js';
import {CENTERS,PANEL,bannerFor,bannerGeometry} from '../src/landmark-banners.js';

// The widest part of a shaft, just above its base.
const SHAFT=.438;
const RAILING_TOP=8.05,CEILING=14.2;

test('all four designs hang within any four days',()=>{
  for(let day=1;day<=31;day++){
    const run=Array.from(designs,(_,i)=>bannerFor(madisonDate(2026,12,day+i,12)));
    assert.deepEqual(run.sort(),[...designs].sort(),'December '+day)
  }
});
test('the change comes at midnight in Madison',()=>{
  const evening=bannerFor(madisonDate(2026,12,31,23.9));
  assert.equal(evening,bannerFor(madisonDate(2026,12,31,.1)));
  assert.notEqual(evening,bannerFor(madisonDate(2027,1,1,.1)))
});
test('each panel fits between its columns, above the railing',()=>{
  const shafts=PORTICO.columns.flatMap(u=>[-u,u]);
  for(const center of CENTERS)for(const shaft of shafts){
    assert(Math.abs(center-shaft)>PANEL.width*.5+SHAFT,center+' '+shaft)
  }
  assert(PANEL.bottom>RAILING_TOP&&PANEL.top<CEILING)
});
test('the cloth faces down the hill and shows each panel once',()=>{
  const m=bannerGeometry(0),cloth=m.tile.map((tile,i)=>tile>=0?i:-1).filter(i=>i>=0);
  for(const i of cloth)assert(m.ns[i*3]>.98,'east');
  for(let panel=0;panel<3;panel++){
    const u=cloth.filter(i=>m.tile[i]===panel).map(i=>m.uv[i*2]);
    assert(Math.abs(Math.min(...u)-panel/3)<1e-9&&Math.abs(Math.max(...u)-(panel+1)/3)<1e-9)
  }
});
