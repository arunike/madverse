// Run node tests/art-lofts.mjs for UW 521 on North Frances Street.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist,inPolygon} from '../src/geo.js';
import {Player} from '../src/player.js';
import {DistantShadow} from '../src/distant-shadow.js';
import {Drone} from '../src/drone.js';
import {Street} from '../src/street.js';
import {TEACHING} from '../src/destinations.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {GLASS,COLUMN,PAVING,LETTERS} from '../src/landmark-surfaces.js';
import {loftsId,loftsGround,loftsPoint as pt,loftsTrees,ramps,landing,back,artEntrance} from '../src/art-lofts-site.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height');
const w=new Campus(JSON.parse(read('campus')),new Int16Array(raw.buffer,raw.byteOffset,raw.length/2));
const b=w.buildings.find(b=>b[0]===loftsId),stop=TEACHING.find(p=>p.osm===loftsId);
const s={mode:'walk'},p=new Player(w,s,{step(){},ring(){}},()=>{}),drone=new Drone(w,p);
assert.equal(stop.mapId,521);
assert.deepEqual([stop.x,stop.z],[324.45,864.62]);
assert(!w.roadway(stop.x,stop.z));
for(const [x,z] of [[325.81,852.93],[337.8,851.3],[334.22,858.17],[323.54,860.55]])
  assert(!w.onLawn(x,z),'gap at turning circle '+[x,z]);
const paved=(x,z)=>w.paved.get(x,z).some(a=>inPolygon(a[1],x,z));
for(const [x,z] of [[326,850],[408.6,841],[350,835.1],[382,842.9],[351.35,923.21],[377.17,929.51]])
  assert(paved(x,z),'gap outside door '+[x,z]);
assert(!w.onLawn(351.35,923.21),'south exit');
assert(!paved(385,843),'tree well');
assert.equal(w.collide(...artEntrance),'building');
assert(inPolygon(b[6],...pt(1.72,-2.85)));
assert(!inPolygon(b.groundRings,...pt(1.72,-2.85)));

const grid={extent(){}};
loftsGround({solid:grid,circle(){},paved:grid,areasGrid:grid},{6:b[6]},()=>{},(x,z)=>{
  assert(x>=332&&x<=352&&z>=862&&z<=886,'grade outside Art Lofts '+[x,z]);
  assert(!w.roadway(x,z),'grade on road or walk '+[x,z])
});
const trees=JSON.stringify(w.trees);
loftsTrees(w.trees);
assert.equal(JSON.stringify(w.trees),trees);
for(const [x,z] of [[333.74,914.52],[333.81,885.35]]){
  assert(w.trees.some(t=>t[0]===x&&t[1]===z));
  assert(!w.roadway(x,z));
  assert(!paved(x,z))
}

const survey=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
const probes=survey.buildings.find(row=>row[1]===loftsId).at(-1);
assert.equal(probes.length,213);
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial(),cost=[];
for(let lod=0;lod<3;lod++){
  const m=new Batch();
  building(m,b,w,lod);
  cost.push(m.idx.length/3);
  assert(cost[lod]<=[4409,141,187][lod]);
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  for(let i=0;i<m.pos.length;i+=3){
    const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
    assert(drone.roof(x,z)>=y-.001,'unprotected vertex '+[lod,x,y,z])
  }
  const mesh=m.mesh(mat);
  function hit(x,y,z,dx=0,dy=-1,dz=0){
    ray.ray.origin.set(x,y,z);
    ray.ray.direction.set(dx,dy,dz).normalize();
    const q=ray.intersectObject(mesh,false)[0];
    assert(q,'missing face '+[x,y,z,dx,dy,dz]);
    return {tile:m.tile[q.face.a],...q.point}
  }
  let sum=0;
  for(let i=0;i<probes.length;i+=3){
    const [x,z,h]=probes.slice(i,i+3),y=hit(x,70,z).y;
    const e=Math.abs(y-b[3]-h);
    assert(e<(lod?1.2:.35),'roof '+[x,z,e]);
    assert(drone.lowest(x,z)>y+2.35);
    sum+=e
  }
  assert(sum*3/probes.length<(lod?.42:.12));
  // The panes should be visible from the visit location through the
  // steel portal, on the actual entrance wall beyond the map outline.
  const eye=w.floor(stop.x,stop.z)+1.7;
  for(const u of [1.27,2.13]){
    const [x,z]=pt(u,back);
    const door=hit(stop.x,eye,stop.z,x-stop.x,4.47-eye,z-stop.z);
    assert.equal(door.tile,lod?0:GLASS);
    assert(dist(x,z,door.x,door.z)<.14)
  }
  // The floor agrees with both visible slopes and the shared landing.
  for(const r of ramps)for(const v of [-2.83,-.2,1.57,5.77,9.45,11.8]){
    const [x,z]=pt((r.left+r.right)/2,v),y=w.floor(x,z);
    assert(Math.abs(hit(x,y+1.1,z).y-y)<.003,'ramp '+[x,z,y]);
    if(v<0)assert.equal(y,landing)
  }
  for(const d of [2.55,8.13]){
    const [x,z]=pt(3.18,d);
    const deck=hit(x,30,z);
    assert.equal(deck.tile,lod?0:PAVING);
    assert(Math.abs(deck.y-landing)<.001,'filled open frame')
  }
  if(!lod){
    assert(m.tile.includes(COLUMN)&&m.tile.includes(LETTERS));
    for(const u of [4.93,13.56])for(let j=0;j<5;j++){
      const [x,z]=pt(u,back+.6),[a,d]=pt(u,back);
      const glass=hit(x,3.48+j*.566,z,a-x,0,d-z);
      assert.equal(glass.tile,GLASS,'sectional doors '+[u,j])
    }
    // The two corridor ends show double doors on the floor plan.
    for(const [x,z,i] of [[366.11,839.658,1],[351.35,922.33,-1]]){
      const exit=hit(x+.49,4.28,z-i*3,0,0,i);
      assert.equal(exit.tile,GLASS,'corridor end '+[x,z])
    }
    const [x,z]=pt(3.26,11.44);
    assert(hit(x,30,z).y>10.6)
  }
  mesh.geometry.dispose()
}
// No tall proxy cast over the lower roof or either of the two valleys.
// Use the same cached batch as other buildings, without an extra draw.
const shadow=new DistantShadow({buildingsGrid:{near:()=>[b]},treesGrid:{near:()=>[]}},{});
shadow.rebuild(b.x,b.z,new T.Vector3(1,1,1),null);
assert.equal(shadow.scene.children.length,1);
const cast=shadow.scene.children[0];
assert(cast.geometry.index.count/3<160);
for(let i=0;i<probes.length;i+=3){
  const [x,z,h]=probes.slice(i,i+3);
  ray.ray.origin.set(x,70,z);
  ray.ray.direction.set(0,-1,0);
  const y=ray.intersectObject(cast,false)[0]?.point.y;
  assert(Math.abs(y-b[3]-h)<.35,'shadow '+[x,z,y])
}
cast.geometry.dispose();
assert(drone.lowest(...pt(3.26,11.44))>13);
assert(drone.lowest(432,882)<9.85);

// Preserve the full drive, sidewalk and both slopes after furnishing.
new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
assert(!w.collide(stop.x,stop.z,.82));
for(const r of ramps)for(const u of [r.left,r.right])for(const v of [1.67,5.88,11.78])
  assert.equal(w.collide(...pt(u,v),.25),'wall');
for(const [u,v] of [[4.5,11.85],[4.54,8.83],[5.71,1.1],[6.51,4.91],[13.61,2.77]])
  assert.equal(w.collide(...pt(u,v),.25),'wall');
const camera=new T.PerspectiveCamera();
for(const [x,z] of [pt(1.19,5.13),pt(8.28,6.16),pt(1.26,-2.45)]){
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
  [[stop.x,stop.z],pt(1.855,-3.09)],
  [pt(1.25,15.34),pt(1.25,-2.86)],
  [pt(8.35,14.16),pt(8.35,-2.82)],
  [pt(13.42,-.46),pt(1.61,-.46)],
  [pt(3.19,-1.41),pt(3.19,7.32)],
  [[318.16,861.81],[331.24,861.23]],
  [[327.52,867.08],[327.19,918.66]],
  [[331.38,865.15],[331.57,880.78]],
  [[331.22,884.04],[331.12,914.71]]
];
let trips=0,maxStep=0;
for(const mode of ['walk','bike','recumbent'])for(const [[x,z],[X,Z]] of legs){
  s.mode=mode;
  p.relocate({x,z,pitch:0,yaw:Math.atan2(X-x,z-Z)*180/Math.PI});
  for(const [a,c] of [[X,Z],[x,z]]){
    p.keys.add('KeyW');
    for(let i=0;i<3300&&dist(s.x,s.z,a,c)>.42;i++){
      const old=s.foot;
      p.tick(1/90);
      maxStep=Math.max(maxStep,Math.abs(s.foot-old));
      assert(!w.onLawn(s.x,s.z),'pavement '+[s.x,s.z])
    }
    assert(dist(s.x,s.z,a,c)<.43,mode+' blocked '+[s.x,s.z,a,c]);
    p.stop();s.yaw+=180
  }
  trips++
}
assert(maxStep<.012,'abrupt step '+maxStep);
console.log({cost,trips,maxStep});
