// node tests/highland-link.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerHooks} from 'node:module';
import * as T from 'three';
import {Street} from '../src/street.js';
import {Campus,dist,contains} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Batch} from '../src/mesh.js';
import {districtSeed,openDistrict} from '../src/district-packets.js';
import {building} from '../src/architecture.js';
import {axis,highlandLink,middle,underside,half,crown,supports,start,end} from '../src/highland-link.js';
import {roofVolumes} from '../src/library-roof.js';
const unpack=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=unpack('height');
const w=new Campus(JSON.parse(unpack('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const b=w.buildings.find(b=>b[0]===highlandLink);
const env=openDistrict(structuredClone(districtSeed(w)));
assert.deepEqual(b.groundRings,[]);
for(const world of [w,env]){
  assert(world.buildings.some(a=>a[0]===highlandLink));
  for(const u of [3,13,21,33,47,50,64,77]){
    const [x,z]=axis(u,middle(u));
    assert(!world.solid.get(x,z).some(o=>o.b?.[0]===highlandLink));
  }
}
new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),u:{}});
for(const u of supports){
  for(const v of [-1,0,1])
    assert.equal(w.collide(...axis(u,middle(u)+v),.16),'wall')
}
// Sample the east wall joint at both outer faces and in between.
const school=w.buildings.find(q=>q[0]===107463313);
for(const d of [-half,-1,0,1,half]){
  const e=end(d);
  assert(contains(school[6][0],...axis(e,middle(e)+d)),'gap at the east end');
  assert(!contains(school[6][0],...axis(e-.34,middle(e-.34)+d)));
  assert(start(d)<1.1&&start(d)>-1.3)
}
const blocks=[];
roofVolumes(b,(rings,lo,hi)=>blocks.push({rings,lo,hi}));
for(const [u,measured] of [[3,14.08],[8,13.82],[23,13.11],[33,12.59],
  [38,12.35],[53,11.74],[63,11.27],[73,10.91]]){
  assert(Math.abs(crown(u)-measured)<.102);
  const active=blocks.filter(({rings})=>contains(rings[0],...axis(u,middle(u))));
  assert(active.length>=1);
  for(const {lo,hi} of active){
    assert(Math.abs(lo-underside(u))<.3);
    assert(Math.abs(hi-measured-.194)<.37)
  }
}
const counts=[];
for(let lod=0;lod<3;lod++){
  const a=new Batch(),c=new Batch();
  building(a,b,w,lod);building(c,b,env,lod);
  for(const key of ['pos','ns','tile','uv','idx','col']){
    assert(a[key].every(Number.isFinite),key);
    assert.deepEqual(a[key],c[key])
  }
  counts.push(a.idx.length/3);
  // Only the two tapered columns have vertices below the soffit.
  for(let i=0;i<a.pos.length;i+=3){
    const x=a.pos[i]+2406.85,z=a.pos[i+2]+80.45;
    const u=x*.809198768-z*.587534981;
    if(a.pos[i+1]<underside(u)-.078)
      assert(supports.some(s=>Math.abs(s-u)<.51),'wall under skywalk '+u)
  }
}
assert(counts[0]<1200&&counts[1]<72&&counts[2]<64);
// Parallel roadside paths, the two carriageways and Rennebohm's west walk.
const A=[[-2401.9,-96.4],[-2399.8,-93.1],[-2397.8,-89.5],[-2395.8,-86.1],[-2394.2,-83.1],[-2389.3,-73.2]];
const B=[[-2384,-109.4],[-2381.8,-105.8],[-2379.8,-102.5],[-2377.8,-99.2],[-2369.3,-81.6]];
const C=[[-2393.4,-112.3],[-2386.7,-101.8],[-2385,-98.7],[-2383.1,-95.3],[-2381.5,-92.5],[-2379.8,-89.5]];
const D=[[-2402.5,-108.6],[-2394.6,-96.8],[-2392.5,-93.2],[-2390.6,-89.9],[-2389.1,-87.2],[-2387.4,-84.3],[-2383.4,-75.5]];
const E=[[-2344.44,-140.2],[-2344.58,-111.93]];
let trips=0,step=0,min=Infinity,road=Infinity;
const state={mode:'walk'},player=new Player(w,state,{step(){},ring(){}},()=>{});
for(const points of [A,B,C,D,E]){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i];
    const n=Math.ceil(dist(x,z,u,v)*20);
    for(let j=0;j<=n;j++){
      const X=x+(u-x)*j/n,Z=z+(v-z)*j/n;
      assert.equal(w.collide(X,Z,.535),null,'obstruction '+[X,Z]);
      assert(!w.onLawn(X,Z),'missing road '+[X,Z]);
      const U=(X+2406.85)*.8092-(Z+80.45)*.587535;
      const V=(X+2406.85)*.587535+(Z+80.45)*.8092;
      if(Math.abs(V-middle(U))<half){
        const gap=underside(U)-w.floor(X,Z);
        min=Math.min(min,gap);
        if(points===C||points===D)road=Math.min(road,gap)
      }
    }
    for(const mode of ['walk','bike','recumbent']){
      state.mode=mode;
      for(const [X,Z,U,V] of [[x,z,u,v],[u,v,x,z]]){
        player.relocate({x:X,z:Z,pitch:0,yaw:Math.atan2(U-X,Z-V)*180/Math.PI});
        player.keys.add('KeyW');
        for(let j=0;j<1800&&dist(state.x,state.z,U,V)>.36;j++){
          const y=state.foot;
          player.tick(1/90,true);
          step=Math.max(step,Math.abs(state.foot-y))
        }
        assert(dist(state.x,state.z,U,V)<.38,mode+' blocked '+[state.x,state.z,U,V]);
        player.stop();trips++
      }
    }
  }
}
assert(step<.018);
assert(min>3.7&&min<4.1);
assert(road>5.72&&road<6.79);
const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  return next(url,context)
}});
const {Atlas}=await import('../src/atlas.js');
hooks.deregister();
const atlas=Object.assign(Object.create(Atlas.prototype),{world:w});
let routes=0;
for(const p of [A,B,C,D,E]){
  const [x,z]=p[0],[u,v]=p.at(-1);
  const max=dist(x,z,u,v)*1.148+.51;
  for(const mode of ['walk','bike','recumbent'])for(const [X,Z,U,V] of [[x,z,u,v],[u,v,x,z]]){
    const {path,distance}=atlas.routeTo({x:U,z:V},{x:X,z:Z,mode});
    assert(path.length>=2&&distance<max,'detour '+[mode,X,Z,U,V,distance]);
    const points=path.map(([x,z])=>({x,z}));
    for(let i=1;i<points.length;i++)assert(atlas.paths.clear(points[i-1],points[i]));
    routes++
  }
}
console.log({counts,trips,step,min,road,routes});
