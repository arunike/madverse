// Run with node tests/nielsen-courts.mjs. No server or display required.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerHooks} from 'node:module';
import * as T from 'three';
import {Campus,inPolygon} from '../src/geo.js';
import {Street} from '../src/street.js';
import {buildGround} from '../src/ground.js';
import {at,nielsen,markCourts,courtPaths} from '../src/rec-courts.js';
import {drawNet} from '../src/rec-fixtures.js';
import {fieldFixture} from '../src/lakeshore-fixtures.js';
import {Batch} from '../src/mesh.js';

const asset=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const pack=JSON.parse(asset('campus')),h=asset('height');
const pitches=pack.areas.filter(([k,[p]])=>k===7&&p.length===8&&p[0]<-2400&&p[1]<-350&&p[0]>-2520&&p[1]>-356);
assert.equal(pitches.length,8);
const stadium=pack.buildings.find(b=>b[0]===38064535);
for(const [areas,buildings] of [[pitches.slice(1),[stadium]],[pitches,[]]]){
  const fixture={areas,buildings,trees:[]};
  markCourts(fixture);
  assert(!fixture.nielsenCourts)
}
const w=new Campus(pack,new Int16Array(h.buffer,h.byteOffset,h.length/2),asset('backdrop'));
const street=new Street(new T.Scene(),w,{u:{}});
assert.equal(w.nielsenCourts[0],7);
const pt=(u,v)=>at(nielsen,u,v);
const near=[...street.tiles.cells.values()].flat().filter(o=>o.x< -2397&&o.x> -2549&&o.z<-331&&o.z>-399);
assert(!near.some(o=>o.kind==='car'&&inPolygon(w.nielsenCourts[1],o.x,o.z)));
const props=near.filter(o=>o.kind==='sports-field');
const count=part=>props.filter(o=>(o.detail.part??o.model)===part);
for(const [part,n] of Object.entries({light:10,net:8,seat:16,deck:6,score:8,main:1}))
  assert.equal(count(part).length,n,part);
for(const u of nielsen.centres){
  const [x,z]=pt(u,0);
  assert(count('net').some(o=>Math.hypot(o.x-x,o.z-z)<.005&&o.detail.tennis));
  for(const x of [-6.4,0,6.4])assert.equal(w.collide(...pt(u+x,0),.2),'wall')
}
for(const o of [...count('light'),...count('seat')]){
  assert(w.collide(o.x,o.z,.18));
  assert(Math.abs(o.y-w.floor(o.x,o.z))<.01)
}
for(const v of [-17.44,19.08])for(const u of nielsen.centres)assert(w.collide(...pt(u,v),.16));
for(const u of [-67.05,67.05])assert(w.collide(...pt(u,0),.16));
for(let u=-66.25;u<=66.25;u+=1.23)for(let v=-16.9;v<=28.35;v+=1.16){
  const [x,z]=pt(u,v);
  assert(!w.onLawn(x,z),'lawn at '+[x,z]);
  const grade=1.873-.000096*(x+2467.43)+.00975*(z+367.62);
  assert(Math.abs(w.floor(x,z)-grade)<.013,'abrupt grade at '+[x,z])
}

const brush=new Proxy({},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))});
globalThis.document={createElement:()=>({getContext:()=>brush})};
for(const x of [-2688,-2560,-2432,-2304])for(const z of [-640,-512,-384,-256]){
  for(let lod=0;lod<4;lod++){
    const mesh=buildGround(w,{u:{}},x,z,lod);
    const expected=x>=-2560&&x<=-2432&&z>=-512&&z<=-384;
    assert.equal(!!mesh.material.defines.NIELSEN_COURTS,expected);
    assert(!mesh.material.defines.REC_COURTS);
    assert(!mesh.children.length);
    mesh.geometry.dispose();mesh.userData.dispose()
  }
}
delete globalThis.document;
const totals=[];
for(let lod=0;lod<3;lod++){
  const m=new Batch(),wire=new Batch();
  for(const o of props){
    m.at(o.x,o.y,o.z,o.a);
    if(o.model==='net')drawNet(m,w,o,lod,lod<2?wire:null);
    else fieldFixture(m,w,o,lod,!lod&&o.model==='rail'?wire:null)
  }
  for(const b of [m,wire]){
    assert([b.pos,b.uv,b.ns].every(a=>a.every(Number.isFinite)));
    assert(b.idx.every(i=>i>=0&&i<b.tile.length))
  }
  if(lod<2)assert(wire.tile.includes(25));
  else assert.equal(wire.idx.length,0);
  totals.push((m.idx.length+wire.idx.length)/3);
  assert(totals[lod]<[11000,3850,1600][lod]);
  // The bleachers and their rails cannot protrude into the indoor stadium.
  for(let j=0;j<m.pos.length;j+=3){
    const x=m.pos[j],z=m.pos[j+2];
    if(z> -347)assert(!inPolygon(stadium[6],x,z),'bleachers overlap the building at '+[x,z])
  }
}
const clear=(a,b,r)=>{
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*6);
  for(let i=0;i<=n;i++){
    const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;
    assert(!w.collide(x,z,r),'blocked walk at '+[x,z])
  }
};
courtPaths(w,(_,p)=>{
  if(p[0]> -2300)return;
  for(let j=2;j<p.length;j+=2)clear(p.slice(j-2,j),p.slice(j,j+2),.57)
});
for(const u of [-28.61,-27.77,-26.93])clear(pt(u,-21.54),pt(u,-14.25),.71);
clear([-2547.2,-344.7],[-2544.3,-388.2],.76);
clear([-2494.3,-388.5],[-2443.1,-388.3],.71);
// The narrow walk between the east screen and garage curls around
// an existing tree. It leads to the bleachers, not through the fence.
const eastWalk=[[-2394.84,-393.96],[-2395.08,-387.07],[-2395.53,-385.37],
  [-2397.29,-383.07],[-2397.64,-381.82],[-2398.64,-337.74],[-2398.64,-323]];
for(let i=1;i<eastWalk.length;i++){
  const [x,z]=eastWalk[i-1],[u,v]=eastWalk[i];
  clear([x,z],[u,v],.68);
  const n=Math.ceil(Math.hypot(u-x,v-z)*6);
  let h=w.floor(x,z);
  for(let j=1;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=w.floor(a,b);
    if(b<=-337.74)assert(!w.onLawn(a,b),'missing walk at '+[a,b]);
    assert(Math.abs(y-h)<.024,'abrupt step at '+[a,b]);
    h=y
  }
}
const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  return next(url,context)
}});
const {Atlas}=await import('../src/atlas.js');
hooks.deregister();
const atlas=Object.assign(Object.create(Atlas.prototype),{world:w});
let routes=0;
for(const [a,b,cap] of [
  [[-2547.2,-344.7],pt(-57.4,-7),146],[[-2443.2,-393.1],pt(57.4,13),186],
  [pt(-57.4,-8),pt(-57.4,8),39],[pt(57.4,11),pt(-57.4,-9),161],
  [[-2495,-391.3],pt(-24.6,12),52]
]){
  for(const mode of ['walk','bike','recumbent'])for(const [from,to] of [[a,b],[b,a]]){
    const {path,distance}=atlas.routeTo({x:to[0],z:to[1]},{x:from[0],z:from[1],mode});
    assert(path.length>=2&&distance<cap,'detour at '+[from,to,mode,distance]);
    for(let j=1;j<path.length;j++)clear(path[j-1],path[j],.394);
    routes++
  }
}
console.log('Nielsen courts',props.length,'fixtures,',routes,'routes, triangles',totals);
