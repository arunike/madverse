// node tests/union-court.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist,inPolygon} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Street} from '../src/street.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {polar,lip,rails,lights,vent} from '../src/union-court.js';
import {courtArt} from '../src/union-court-art.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height'),w=new Campus(JSON.parse(read('campus')),
  new Int16Array(raw.buffer,raw.byteOffset,raw.length/2));
const street=new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),u:{}});
const items=[...street.tiles.cells.values()].flat().filter(o=>o.kind==='union-court');
assert.equal(items.length,1);
const bed=w.trees.filter(([x,z])=>x> -681&&x< -670&&z>590&&z<606&&inPolygon([w.southCourt],x,z));
assert.deepEqual(bed.map(t=>t.slice(0,2)).sort(),[[-673.9,598],[-678.4,602.6],[-678.6,593.9]]);
for(const [x,z] of bed)assert(Math.abs(w.floor(x,z)-(x> -675?7.50:7.62))<.049);
for(const [x,z] of [...lights,vent])assert.equal(w.collide(x,z,.04),'furniture');
for(const [x,z,X,Z] of rails)assert.equal(w.collide((x+X)/2,(z+Z)/2,.04),'wall');
for(const [x,z] of [[-667.75,599.31],[-680.59,596.7],[-674.6,590.75]])assert.equal(w.collide(x,z,.08),'wall');
assert(w.onLawn(-660.75,620.2),'preserve the lawn beyond the stair rail');

// 2024 return medians within 38 cm across the middle of the stairs.
// Use fixed horizontal positions independent of the model's curved edges.
for(const [x,z,y] of [[-661.61,606.53,7.145],[-663.04,607.55,7.25],[-665.48,609.29,7.38],
  [-667.85,610.98,7.51],[-669.8,612.37,7.62],[-671.07,613.27,7.73]]){
  assert(Math.abs(w.floor(x,z)-y)<.031,'measured plateau '+[x,z,y]);
  assert(!w.collide(x,z,.35)&&!w.onLawn(x,z),'open paving '+[x,z])
}

const material=new T.MeshBasicMaterial({side:T.DoubleSide}),ray=new T.Raycaster();
function below(mesh,x,z,y){
  ray.ray.origin.set(x,y,z);ray.ray.direction.set(0,-1,0);
  return ray.intersectObject(mesh,false)[0]?.point.y
}
const facade=new Batch();building(facade,w.buildings.find(b=>b[0]===153660065),w,0);
const house=facade.mesh(material);
for(const [x,z] of [[-664,578],[-656,584],[-654,586],[-652,588],[-650,590],[-648,593],[-646,597]]){
  const deck=below(house,x,z,20);
  assert(Math.abs(deck-11.858)<.002&&w.altitude(x,z)<deck-.06,'exposed ground on terrace '+[x,z,deck])
}
let gap=0,treads=0,feet=0;
const counts=[];
for(const lod of [0,1,2]){
  const m=new Batch();courtArt(m,w,lod);
  assert(m.pos.every(Number.isFinite));
  counts.push(m.idx.length/3);
  const mesh=m.mesh(material);
  // Test the actual tessellated treads, including points near the
  // painted edges between mesh lines where chord error is largest.
  for(const a of [23.7,31.1,35.7,43.2,50.1])for(let i=0;i<5;i++){
    const h=7.26+.12*i;
    for(const offset of [.041,.287]){
      const [x,z]=polar(lip(i,a)+offset,a),under=below(mesh,x,z,h+.111);
      assert(Math.abs(under-h)<.001,'missing tread '+[lod,x,z,under,h]);
      assert(w.altitude(x,z)<h-.012&&!w.onLawn(x,z),'paving '+[x,z]);
      gap=Math.max(gap,Math.abs(under-w.floor(x,z)));
      treads++
    }
  }
  // The slab under a table or chair foot must be the visible upstairs
  // terrace, clear of the tall rear wing and its roof.
  if(!lod){
    const seen=new Set();
    for(let i=0;i<m.pos.length;i+=3){
      const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
      if(Math.abs(y-11.858)>.001)continue;
      const key=x.toFixed(1)+','+z.toFixed(1);
      if(seen.has(key))continue;
      seen.add(key);
      assert(Math.abs(below(house,x,z,20)-y)<.002,'chair leg '+[x,z]);
      feet++
    }
  }
}
assert(counts[0]<3200&&counts[1]<1050&&counts[2]<625);
assert(feet>=32);
assert(gap<.069,'step height gap '+gap);

// OSM 432707875 west walk, the terraced section of 432707858 and the
// flat approach. Include the outer tracks used by a turning bicycle.
const ramp=[[-679.8,584.8],[-681.6,589.7],[-682.4,595.3],[-682.5,599.2],
  [-682.2,603.7],[-681.2,608.2],[-679.4,612],[-676.7,615.7]];
const runs=[...ramp,[-662.5,605.8],[-655.3,600.6]];
let steep=0,step=0,trips=0;
const s={mode:'walk'},p=new Player(w,s,{step(){},ring(){}},()=>{});
for(let i=1;i<runs.length;i++){
  const [x,z]=runs[i-1],[u,v]=runs[i];
  const length=dist(x,z,u,v),n=Math.ceil(length/.08);
  for(const offset of [-.74,0,.74]){
    let last;
    for(let j=0;j<=n;j++){
      const a=x+((u-x)*j/n-(v-z)*offset/length);
      const b=z+((v-z)*j/n+(u-x)*offset/length);
      const y=w.floor(a,b);
      assert(!w.onLawn(a,b)&&!w.collide(a,b,.35),'paved route '+[a,b]);
      if(j&&i<ramp.length)steep=Math.max(steep,Math.abs(y-last)*n/length);
      last=y
    }
  }
  for(const mode of ['walk','bike','recumbent']){
    s.mode=mode;
    p.relocate({x,z,pitch:0,yaw:Math.atan2(u-x,z-v)*180/Math.PI});
    for(const [a,b] of [[u,v],[x,z]]){
      p.keys.add('KeyW');
      for(let j=0;j<1350&&dist(s.x,s.z,a,b)>.4;j++){
        const y=s.foot;p.tick(1/90,true);
        step=Math.max(step,Math.abs(s.foot-y));
        assert(!w.onLawn(s.x,s.z),'gap in path '+[s.x,s.z]);
      }
      assert(dist(s.x,s.z,a,b)<.41,mode+' blocked '+[s.x,s.z,a,b]);
      p.stop();s.yaw+=180;trips++
    }
  }
}
assert(steep<.088,'ramp '+steep);
assert(step<.035,'abrupt step '+step);
console.log({trees:bed.length,counts,feet,gap,treads,steep,step,trips});
