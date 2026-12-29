// Check both levels of the Wendt approach with node tests/wendt.mjs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist} from '../src/geo.js';
import {wendtId,terrace,tunnel,entryX,entryZ,eastSteps,westSteps} from '../src/wendt-site.js';
import {TEACHING} from '../src/destinations.js';
import {Player} from '../src/player.js';
import {Street} from '../src/street.js';
import {Drone} from '../src/drone.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {BUFF_BRICK,GLASS,IRON_SASH,PAVING,STAIR,LETTERS} from '../src/landmark-surfaces.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height'),w=new Campus(JSON.parse(read('campus')),
  new Int16Array(raw.buffer,raw.byteOffset,raw.length/2));
const b=w.buildings.find(b=>b[0]===wendtId);
const stop=TEACHING.find(t=>t.osm===wendtId);
assert.equal(stop.mapId,489);
assert.deepEqual([stop.x,stop.z],[-696.86,580.15]);
const s={mode:'walk'},p=new Player(w,s,{step(){},ring(){}},()=>{}),drone=new Drone(w,p);
const data=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
const probes=data.buildings.find(row=>row[1]===wendtId).at(-1);
assert.equal(probes.length,48);
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial(),cost=[];
for(let lod=0;lod<3;lod++){
  const m=new Batch();
  building(m,b,w,lod);cost.push(m.idx.length/3);
  assert(cost[lod]<=[5000,260,65][lod]);
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  const mesh=m.mesh(mat);
  function hit(x,y,z,dx,dy,dz){
    ray.ray.origin.set(x,y,z);
    ray.ray.direction.set(dx,dy,dz).normalize();
    const q=ray.intersectObject(mesh,false)[0];
    assert(q,'missing face '+[x,y,z,dx,dy,dz]);
    return {tile:m.tile[q.face.a],...q.point}
  }
  let sum=0;
  for(let i=0;i<probes.length;i+=3){
    const [x,z,h]=probes.slice(i,i+3),y=hit(x,70,z,0,-1,0).y;
    // The sample at (-702,603) straddles the plant room's east wall.
    const error=Math.abs(y-b[3]-h);
    assert(error<(x===-702&&z===603?1.92:.28),'roof '+[x,z,error]);
    assert(drone.lowest(x,z)>y+2.35);
    sum+=error
  }
  assert(sum/16<.2);
  for(let i=0;i<m.pos.length;i+=3){
    const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
    if(y>b[3]+b[4])assert(drone.roof(x,z)>=y-.001,'unprotected roof '+[x,z])
  }
  if(lod<2){
    assert.equal(hit(-701,10,580,0,0,1).tile,BUFF_BRICK);
    assert.equal(hit(-724,8.64,610,1,0,0).tile,IRON_SASH);
    if(!lod){
      assert(m.tile.includes(LETTERS));
      assert.equal(hit(-708.247,9.56,586.1,0,0,1).tile,GLASS);
      assert.equal(hit(-711.368,9.56,586.1,0,0,1).tile,GLASS);
      const bay=hit(-681.81,13.92,618.77,-1,0,0);
      assert.equal(bay.tile,IRON_SASH);
      assert(bay.x< -686.3);
      assert(hit(-681.81,11.85,618.77,-1,0,0).x>bay.x+1.28);
      assert.equal(hit(-718.9,5.746,586.71,1,0,0).tile,GLASS);
      assert(Math.abs(hit(-719,42,607,0,-1,0).y-16.43)<.01);
      // A continuous wheel slope can differ from the horizontal
      // tread by up to half one riser. Ground must clear every tread.
      const tread=(x,z,h,allowance)=>{
        const pt=hit(x,h+.22,z,0,-1,0);
        assert([STAIR,PAVING].includes(pt.tile),'wrong surface '+[x,z,pt.tile]);
        assert(pt.y>w.altitude(x,z)+.002,'ground through tread '+[x,z]);
        assert(Math.abs(h-pt.y)<allowance,'height '+[x,z,h,pt.y])
      };
      for(const a of [-1.41,0,1.41])for(let k=1;k<=98;k++){
        const x=westSteps.l+(westSteps.r-westSteps.l)*k/99;
        const z=-eastSteps.r+(eastSteps.r-eastSteps.l)*k/99;
        tread(x,entryZ+a,w.floor(x,entryZ+a),.08);
        tread(entryX+a,z,w.floor(entryX+a,z),.076)
      }
      for(let x=-712.7;x< -694;x+=.51)tread(x,586.98,terrace,.001);
      tread(-714.51,entryZ,tunnel,.001)
    }
  }
  mesh.geometry.dispose()
}

// Check reachable floor changes in all directions, including the
// inside corner where the platform turns into the recessed entry.
new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
assert.equal(w.collide(-713.55,588.7,.16),'wall');
assert.equal(w.collide(-721.97,611,.16),'wall');
assert.equal(w.collide(-694.95,582.49,.16),'railing');
assert.equal(w.collide(-707,583.9,.16),'railing');
assert(!w.collide(stop.x,stop.z,.8));
for(let x=-724;x< -692;x+=.113)for(let z=581.54;z<591;z+=.113){
  if(w.collide(x,z,.21))continue;
  for(const [u,v] of [[x+.1,z],[x,z+.1]]){
    if(!w.collide(u,v,.21))
      assert(Math.abs(w.floor(x,z)-w.floor(u,v))<.059,'floor seam '+[x,z,u,v])
  }
}
const camera=new T.PerspectiveCamera();
for(const [x,z] of [[-707,586.35],[-714.77,586.16],[-697,583.57]]){
  p.relocate({x,z,pitch:0,yaw:180});
  assert(!w.collide(x,z,.25));
  assert(p.jump());
  for(let i=0;i<120;i++){
    p.tick(1/90);p.camera(camera,true);
    assert(camera.position.y<w.floor(x,z)+3.04)
  }
  assert(!p.airborne);
  assert(Math.abs(s.foot-w.floor(x,z))<.001)
}
const legs=[
  [-723.55,580.87,-697.07,580.94],
  [stop.x,stop.z,entryX,586.37],
  [-698.53,580.29,-698.41,586.69],
  [-695.44,581.12,-695.45,586.74],
  [entryX,586.71,-712.73,586.71],
  [-708.68,584.72,-708.68,589.21],
  [-711.93,584.72,-711.93,589.18],
  [-704.77,586.63,-682.24,589.52],
  [-724.28,581.78,-724.31,593.51],
  [-724.07,593.82,-724.5,623.83],
  [-723.41,entryZ,-714.5,entryZ],
  [-723.44,585.02,-714.5,585.02],
  [-723.48,587.46,-714.5,587.46]
];
let trips=0,maxStep=0;
for(const mode of ['walk','bike','recumbent'])for(const [x,z,X,Z] of legs){
  s.mode=mode;
  p.relocate({x,z,pitch:0,yaw:Math.atan2(X-x,z-Z)*180/Math.PI});
  for(const [a,c] of [[X,Z],[x,z]]){
    p.keys.add('KeyW');
    for(let i=0;i<2400&&dist(s.x,s.z,a,c)>.42;i++){
      const old=s.foot;
      p.tick(1/90);
      maxStep=Math.max(maxStep,Math.abs(old-s.foot));
      assert(!w.onLawn(s.x,s.z),'unpaved '+[s.x,s.z])
    }
    assert(dist(s.x,s.z,a,c)<.43,mode+' blocked '+[s.x,s.z,a,c]);
    p.stop();s.yaw+=180
  }
  trips++
}
assert(maxStep<.055,'abrupt step '+maxStep);
console.log({cost,trips,maxStep});
