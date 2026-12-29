// node tests/hamel.mjs. UW 701, closure of the three shells, south door,
// and raised exit walks. Measurements and evidence in hamel.md.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist} from '../src/geo.js';
import {TEACHING} from '../src/destinations.js';
import {academicDoors} from '../src/directory-doors.js';
import {arrivalBlocks} from '../src/arrival-blocks.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {GLASS,ENAMEL,IRON_SASH,CUT_STONE,LOUVRES,facadeDetail} from '../src/landmark-surfaces.js';
import {DistantShadow} from '../src/distant-shadow.js';
import {Street} from '../src/street.js';
import {Player} from '../src/player.js';
import {Drone} from '../src/drone.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height'),w=new Campus(JSON.parse(read('campus')),new Int16Array(raw.buffer,raw.byteOffset,raw.length/2));
const street=new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
const id=484383229,b=w.buildings.find(r=>r[0]===id),stop=TEACHING.find(p=>p.osm===id);
const angle=Math.atan2(1,51.8),s=Math.sin(angle),c=Math.cos(angle);
const plan=(u,v)=>[138.9+u*c-v*s,338.9+u*s+v*c];
const player=mode=>new Player(w,{mode},{step(){},ring(){}},()=>{});
const drone=new Drone(w,player('walk'));
assert.equal(stop.mapId,701);
assert(dist(...plan(25,61.287),...academicDoors[id])<.08);
assert(!w.collide(stop.x,stop.z,.34));
assert(arrivalBlocks(w,stop).some(r=>r.items.includes(b)));
const seats=[...street.tiles.near(stop.x,stop.z,22)].filter(p=>p.musicSeat);
assert.equal(seats.length,4);
for(const seat of seats){
  assert.equal(seat.kind,'bench');
  assert.equal(w.collide(seat.x,seat.z,.2),'furniture');
  const top=w.support(seat.x,seat.z,.219,seat.y+.5);
  assert(Math.abs(top-seat.y-.49)<.006);
  assert(!w.collide(seat.x,seat.z,.219,top));
  assert(!w.collide(seat.x,seat.z+1.1,.34))
}
const counts=[];
let cast;
for(const lod of [0,1,2]){
  const m=new Batch();
  building(m,b,w,lod);
  const triangles=m.idx.length/3;
  counts.push(triangles);
  assert(triangles<=[4650,565,218][lod]);
  if(lod===1)assert(!facadeDetail(m,lod).landmark,'medium mesh selected the near shader');
  for(const a of [m.pos,m.ns,m.uv])assert(a.every(Number.isFinite));
  for(let i=0;i<m.pos.length;i+=3){
    const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
    if(y>9)assert(drone.roof(x,z)>=y-.001,'roof exposed at '+[x,y,z])
  }
  const mesh=m.mesh(new T.MeshBasicMaterial()),ray=new T.Raycaster();
  const hit=(x,y,z,a,b,c)=>{
    ray.ray.origin.set(x,y,z);
    ray.ray.direction.set(a,b,c);
    const h=ray.intersectObject(mesh,false)[0];
    if(h)return {tile:m.tile[h.face.a],y:h.point.y,d:h.distance}
  };
  if(!lod)cast=hit;
  for(const [u,v,h] of [[3,20,14.889],[4,46,15.38],[42,44,18.43],[25,49,14.612],
    [25,57,14.775],[25,5,21.208],[25,20,22.822],[25,37,24.651],[25,42,19.8],
    [25,44,17.4],[9,15,24.156],[41,15,24.156]]){
    const [x,z]=plan(u,v);
    assert(Math.abs(hit(x,44,z,0,-1,0)?.y-h)<.11,'roof at '+[u,v,lod])
  }
  const front=(x,y)=>{
    const [X,Z]=plan(x,64);
    return hit(X,y,Z,s,0,-c)
  };
  for(let j=0;j<8;j++){
    const h=front(25+(j-3.5)*.951,7.111);
    assert.equal(h?.tile,lod?IRON_SASH:GLASS);
    assert(Math.abs(h.d-2.77)<.03)
  }
  if(!lod){
    assert.equal(front(12.1,10.216)?.tile,GLASS);
    assert.equal(front(-1.273,8.949)?.tile,GLASS);
    for(let k=0;k<5;k++){
      const x=42.64+(56.47-42.64)*k/5;
      assert.equal(front(x+.447,11.2)?.tile,LOUVRES);
      assert.equal(front(x+1.184,11.2)?.tile,CUT_STONE)
    }
    let name=0;
    for(let i=0;i<m.tile.length;i++)if(m.tile[i]===ENAMEL&&m.pos[3*i+1]>8.74&&
      m.pos[3*i+1]<9.49&&m.col[3*i]>.88&&m.col[3*i+1]<.13)name++;
    assert(name>300,'red channels missing')
  }
}
assert(drone.roof(...plan(25,55))<17,'low lobby inaccessible');
const shadow=new DistantShadow({altitude:w.altitude.bind(w),buildingsGrid:{near:()=>[b]},treesGrid:{near:()=>[]}},{});
shadow.rebuild(b.x,b.z,new T.Vector3(1,1,1),null);
assert.equal(shadow.scene.children.length,1);
const proxy=shadow.scene.children[0].geometry;
proxy.computeBoundingBox();
assert(proxy.boundingBox.max.y>24.95&&proxy.index.count<=3*135);

// Approach all eight leaves independently. Also check both ends of
// the sign at the actual teaching stop with a landscape field of view.
const camera=new T.PerspectiveCamera(64,16/9,.065,1000);
for(const [mode,r,h] of [['walk',.219,1.71],['bike',.302,1.62],['recumbent',.33,1.02]]){
  const p=player(mode),state=p.state;
  if(mode==='walk'){
    p.relocate(stop);p.camera(camera,true);
    for(const u of [20.48,29.52]){
      const [x,z]=plan(u,61.395),q=new T.Vector3(x,9.426,z).project(camera);
      assert(Math.abs(q.x)<.9&&Math.abs(q.y)<.9)
    }
  }
  for(let i=0;i<8;i++){
    const u=25+(i-3.5)*.951,[x,z]=plan(u,66.21);
    p.relocate({x,z,yaw:angle*180/Math.PI,pitch:0});
    p.keys.add('KeyW');
    for(let j=0;j<180;j++){
      p.tick(1/60);
      assert(!w.collide(state.x,state.z,r))
    }
    const gap=dist(state.x,state.z,...plan(u,61.287));
    assert(gap>.16&&gap<.39&&Math.abs(p.eye-state.foot-h)<.016);
    p.stop()
  }
}

// Follow the two mapped rear paths in either direction. Every raised
// sample must have a visible bearing surface. The eye tracks a smooth
// incline over each short flight, within one rise of the tread.
const paths=[[[175,338.63],[179,338.72],[191.16,339],[195.26,339.05]],
  [[191.16,339],[193.44,353.29],[193.25,360.69],[196.12,360.91]],
  [[137.32,345.45],[137.29,349.5],[136.22,358.7],[134.07,358.69]]];
for(const path of paths)for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],length=dist(x,z,u,v);
  let y=w.floor(x,z);
  for(let j=0;j<=100;j++){
    const a=x+(u-x)*j/100,d=z+(v-z)*j/100,top=w.floor(a,d);
    assert(!w.collide(a,d,.336));
    assert(Math.abs(top-y)<.63*length/100);
    if(top>w.altitude(a,d)+.001)assert(Math.abs(cast(a,top+.21,d,0,-1,0)?.y-top)<.184);
    y=top
  }
  for(const [X,Z,U,V] of [[x,z,u,v],[u,v,x,z]]){
    const p=player('walk'),q=p.state;
    p.relocate({x:X,z:Z,yaw:Math.atan2(U-X,Z-V)*180/Math.PI,pitch:0});
    p.keys.add('KeyW');
    for(let j=0;j<480&&dist(q.x,q.z,U,V)>.07;j++)p.tick(1/60);
    assert(dist(q.x,q.z,U,V)<.07,'walk stalled at '+[q.x,q.z,U,V])
  }
}
for(const [x,z,h] of [[138.29,349.47,5.67],[180.18,339.35,4.87],[193.25,353.37,4.115]]){
  assert(!w.collide(x,z,.219));
  assert(Math.abs(w.floor(x,z)-h)<.015)
}
// Sweep both edges for a discontinuity through the retaining walls or an
// uncovered path junction. A 10 cm move can gain 6.3 cm on the steepest
// treads and 0.7 cm on either ramp. Along the west ramp the adjacent
// planting bed retains its own cross slope below the curb.
for(const [a,b,c,d,limit] of [[135,139,346,361,.064],[175,195,337,341,.061],[190,195,341,361,.007]]){
  for(let x=a;x<b;x+=.1)for(let z=c;z<d;z+=.1){
    if(w.collide(x,z,.219))continue;
    const y=w.floor(x,z);
    for(const [X,Z] of [[x+.1,z],[x,z+.1]]){
      if(w.collide(X,Z,.219))continue;
      const h=w.floor(X,Z),step=Math.abs(y-h);
      assert(step<limit,'kink at '+[x,z]);
      if(x<139&&z>=349&&(y>w.altitude(x,z)||h>w.altitude(X,Z)))
        assert(step<.007,'west ramp kink at '+[x,z])
    }
  }
}
for(const [x,z] of [[135.61,349.5],[137.93,352.95],[137.34,355.86],[180.18,337.74],[193.64,340.19],[192.34,353.37]])
  assert.equal(w.collide(x,z,.23),'wall');
assert.equal(w.floor(137.976,354.49),w.altitude(137.976,354.49),'ramp crosses the planted bed');
console.log('Hamel Music Center',counts,'triangles, four door pairs, three modes, two rear walks');
