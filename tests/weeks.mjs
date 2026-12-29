// Run node tests/weeks.mjs for the two entrances and the court at UW 389.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,inPolygon,dist} from '../src/geo.js';
import {weeksId,dayton,museumDoor,weeksTrees,weeksGround} from '../src/weeks-site.js';
import {TEACHING} from '../src/destinations.js';
import {Player} from '../src/player.js';
import {Street} from '../src/street.js';
import {Drone} from '../src/drone.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {BUFF_BRICK,GLASS,IRON_SASH,CUT_STONE,LETTERS} from '../src/landmark-surfaces.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height'),old=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2);
const w=new Campus(JSON.parse(read('campus')),old);
const b=w.buildings.find(b=>b[0]===weeksId);
const stop=TEACHING.find(t=>t.osm===weeksId);
assert.equal(stop.mapId,389);
assert.deepEqual([stop.x,stop.z],[-497.24,671.25]);
assert.equal(w.collide(...museumDoor),'building');
assert(inPolygon(b[6],-495,689));
assert(!inPolygon(b.groundRings,-495,689));

// Keep the repair local and off the surrounding roadway.
weeksGround({solid:{extent(){}}},{6:b[6]},()=>{},(x,z)=>{
  assert(x>=-524&&x<=-476&&z>=674&&z<=726,'grade outside Weeks '+[x,z]);
  const way=w.roadway(x,z);
  assert(!way||way[0]===0,'grade underneath street '+[x,z])
});
// Class 2 returns on the walk next to the light well. The old raster
// gave a local grade over 30% beside an unobstructed 5% descent.
for(const [z,h] of [[684,6.80],[690,6.51],[696,6.20],[704,5.83],[710,5.56]])
  assert(Math.abs(w.floor(-475.59,z)-h)<.148,'Charter sidewalk at '+z);
assert.equal(w.collide(-477.48,691.3),'wall');
assert.equal(w.collide(-490.2,755.003),'wall');
assert.equal(w.collide(-481.35,719.49),'building');
assert(!w.collide(-480.56,719.49,.389));
const trees=JSON.stringify(w.trees);
weeksTrees(w.trees);
assert.equal(JSON.stringify(w.trees),trees);
const s={mode:'walk'},p=new Player(w,s,{step(){},ring(){}},()=>{}),drone=new Drone(w,p);
const data=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
const probes=data.buildings.find(row=>row[1]===weeksId).at(-1);
assert.equal(probes.length,96);
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial(),cost=[];
for(let lod=0;lod<3;lod++){
  const m=new Batch();
  building(m,b,w,lod);
  cost.push(m.idx.length/3);
  assert(cost[lod]<=[3670,300,180][lod]);
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  // The brick bays project beyond a drone body's normal margin.
  for(let i=0;i<m.pos.length;i+=3){
    const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
    assert(drone.roof(x,z)>=y-.001,'exposed vertex '+[lod,x,y,z])
  }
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
    const e=Math.abs(y-b[3]-h);
    assert(e<.35,'roof '+[x,z,e]);
    assert(drone.lowest(x,z)>y+2.35,'flight clearance '+[x,z,y]);
    sum+=e
  }
  assert(sum/32<.11);
  // The visitor must see glass at the new pin and have an unobstructed
  // direct line to the recessed leaves, well beyond the roof outline.
  const [x,z]=dayton(3.02,7.63);
  const door=hit(stop.x,w.floor(stop.x,stop.z)+1.744,stop.z,x-stop.x,0,z-stop.z);
  assert.equal(door.tile,lod?IRON_SASH:GLASS);
  assert(dist(x,z,door.x,door.z)<.22);
  const east=hit(-475.51,6.856,719.25,-1,0,0);
  assert.equal(east.tile,lod?IRON_SASH:GLASS);
  assert(Math.abs(east.x+(lod?480.04:481.24))<.17);
  assert.equal(hit(-485.891,4.47,756,0,0,-1).tile,BUFF_BRICK);
  if(!lod)assert.equal(hit(-490.2,3.68,756,0,0,-1).tile,CUT_STONE);
  for(const d of [3.5,9.35]){
    const [u,v]=dayton(14.31,d);
    const ceiling=hit(u,10,v,0,1,0);
    assert.equal(ceiling.tile,CUT_STONE);
    assert(Math.abs(ceiling.y-b[3]-(d<6.57?15.67:10.62))<.01)
  }
  const [u,v]=dayton(3.56,8.17);
  assert(hit(u,10,v,0,1,0).y>w.floor(u,v)+3.1);
  assert.equal(hit(-509,19.894,674,0,0,1).tile,BUFF_BRICK);
  if(!lod)assert(m.tile.includes(LETTERS));
  mesh.geometry.dispose()
}

// Preserve the drop over the annex, and open sky above the central court.
assert(drone.roof(-488,749)<b[3]+11);
assert(drone.lowest(-514,697)<11);

// Traverse the actual street scene including the court bench and trees.
new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
assert(!w.collide(stop.x,stop.z,.82));
for(const [x,z] of [[-518,699],[-503,695],[-501,715],[-494,704],[-496,690]])
  assert(Math.abs(w.floor(x,z)-8.44)<.106,'missing court at '+[x,z]);
// The glass reveals, bridge and recess must also clear a jumping walker.
const camera=new T.PerspectiveCamera();
for(const [x,z] of [dayton(3.56,8.17),dayton(14,8.16),[-480.61,719.94]]){
  p.relocate({x,z,pitch:0,yaw:180});
  assert(!w.collide(x,z,.231));
  assert(p.jump());
  for(let i=0;i<120;i++){
    p.tick(1/90);
    p.camera(camera,true);
    assert(camera.position.y<w.floor(x,z)+3.04)
  }
  assert(!p.airborne);
  assert(Math.abs(s.foot-w.floor(x,z))<.001)
}
const legs=[
  [stop.x,stop.z,-483.36,687.93],
  [-494,671.33,-494,714.64],
  [-518.39,694.51,-494,694.51],
  [-519,694.63,-519,701.45],
  [-519,701.45,-505.77,715.61],
  [-505.77,715.61,-493.57,715.61],
  [-513.88,671.18,-475.89,671.26],
  [-475.74,673.27,-475.21,753.32],
  [-475.52,716.92,-480.86,719.42],
  [-499.04,756.25,-482.11,756.74],
  [-484.25,756.64,-477.22,755.32]
];
let trips=0,maxStep=0;
for(const mode of ['walk','bike','recumbent'])for(const [x,z,X,Z] of legs){
  s.mode=mode;
  p.relocate({x,z,pitch:0,yaw:Math.atan2(X-x,z-Z)*180/Math.PI});
  for(const [a,c] of [[X,Z],[x,z]]){
    p.keys.add('KeyW');
    for(let i=0;i<3500&&dist(s.x,s.z,a,c)>.42;i++){
      const old=s.foot;
      p.tick(1/90);
      maxStep=Math.max(maxStep,Math.abs(old-s.foot));
      assert(!w.onLawn(s.x,s.z),'pavement '+[s.x,s.z])
    }
    assert(dist(s.x,s.z,a,c)<.43,mode+' blocked '+[s.x,s.z,a,c]);
    p.stop();s.yaw+=180
  }
  trips++
}
assert(maxStep<.014,'abrupt step '+maxStep);
console.log({cost,trips,maxStep});
