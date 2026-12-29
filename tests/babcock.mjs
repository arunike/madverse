// The Dairy Store above Linden Drive and the academic stop east of it.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,RAD} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {ENAMEL,GLASS,IRON_SASH,LETTERS,STAIR} from '../src/landmark-surfaces.js';
import {VENUE_BY_ID} from '../src/dining.js';
import {nearbyCounter} from '../src/pocket.js';
import {academicDoors} from '../src/directory-doors.js';
import {TEACHING} from '../src/destinations.js';

const read=name=>readFileSync(new URL('../'+name,import.meta.url));
const load=name=>gunzipSync(read('public/world/'+name+'.gz'));
const h=load('height'),w=new Campus(JSON.parse(load('campus')),new Int16Array(h.buffer,h.byteOffset,h.byteLength/2));
const hall=w.buildings.find(b=>b[0]===38856035),school=TEACHING.find(p=>p.osm===hall[0]);
const data=JSON.parse(read('scripts/campus-buildings.json')).buildings.find(b=>b[1]===hall[0]).at(-1);
const shop=VENUE_BY_ID.get('babcock-dairy'),[X,Z]=academicDoors[hall[0]],c=-1117.51;
assert.equal(hall[6][0].length,42);
assert(shop.x<school.x-26&&shop.x>school.x-29);
assert(!w.collide(shop.x,shop.z,.66));
assert.equal(w.floor(shop.x,shop.z),7.26);
assert.equal(nearbyCounter({...school,mode:'walk'}),null);
for(let z=213.21;z<218.86;z+=.14)
  assert(!w.onLawn(school.x,z)&&!w.collide(school.x,z,.2),'academic entrance');
assert.equal(nearbyCounter({...shop,mode:'sail'}),null);
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial(),cost=[];
for(const lod of [0,1,2]){
  const m=new Batch();m.doors=[];
  building(m,hall,w,lod);
  cost.push(m.idx.length/3);
  assert(cost[lod]<=[5600,800,420][lod]);
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  for(const a of [m.pos,m.ns,m.uv,m.col,m.tile])assert(a.every(Number.isFinite));
  assert(m.idx.every(i=>Number.isInteger(i)&&i>=0&&i<m.tile.length));
  for(const tag of [IRON_SASH,ENAMEL,7,STAIR])assert(m.tile.includes(tag));
  if(!lod)for(const tag of [GLASS,LETTERS])assert(m.tile.includes(tag));
  const dairy=m.doors.find(p=>p.name===shop.name),academic=m.doors.find(p=>p.name===school.name);
  assert(dairy&&Math.hypot(dairy.x-c,dairy.z-226.25)<.83);
  assert(academic&&Math.hypot(academic.x-X,academic.z-Z)<.09);
  assert.equal(dairy.y,8.74);
  const mesh=m.mesh(mat);
  function height(x,z){
    ray.set(new T.Vector3(x,57,z),new T.Vector3(0,-1,0));
    const y=ray.intersectObject(mesh,false)[0]?.point.y;
    assert(Number.isFinite(y));
    return y
  }
  let error=0;
  for(let i=0;i<data.length;i+=3)error+=Math.abs(height(data[i],data[i+1])-hall[3]-data[i+2]);
  // The original scan predates reconstruction of the west end.
  assert(Math.abs(height(-1170,225)-hall[3]-14.4)<.017,'new west mechanical screen');
  assert(error*3/data.length<1.16,'roof sample mean');
  if(!lod){
    for(const [z,run,n,a,b] of [[213.58,.329,12,5.26,7.26],[221.26,.339,9,7.26,8.74]]){
      for(let i=0;i<n;i++)for(const x of [c-1,c,c+1]){
        const v=z+run*(i+.5),y=a+(b-a)*(i+1)/n;
        assert(Math.abs(height(x,v)-y)<.004,'missing tread');
        assert(Math.abs(w.floor(x,v)-y)<.004,'walking surface mismatch');
        assert(w.altitude(x,v)<y-.07&&!w.onLawn(x,v),'terrain or grass through stair')
      }
    }
    for(const eye of [1.08,1.52,1.73]){
      const yaw=shop.yaw*RAD,pitch=shop.pitch*RAD;
      const dir=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
      ray.set(new T.Vector3(shop.x,7.26+eye,shop.z),dir);
      const hit=ray.intersectObject(mesh,false)[0];
      assert(hit&&Math.hypot(hit.point.x-dairy.x,hit.point.z-dairy.z)<1.36,'storefront obscured')
    }
  }
  mesh.geometry.dispose()
}
for(let x=c-18;x<c+5;x+=.15)assert(!w.collide(x,212.34,.4),'Linden sidewalk');
for(const s of [-1,1])for(const [z,Z,r] of [[213.58,221.15,2.53],[221.26,225.8,1.69]])
  for(let i=z;i<Z;i+=.16)assert.equal(w.collide(c+s*r,i,.08),'wall');
const state={mode:'walk'},player=new Player(w,state,{step(){},ring(){}},()=>{});
for(const mode of ['walk','bike','recumbent'])for(const u of [-1,0,1]){
  state.mode=mode;
  player.relocate({x:c+u,z:212.25,yaw:180,pitch:0});
  for(const direction of [180,0]){
    state.yaw=direction;
    player.keys.add('KeyW');
    for(let i=0;i<660&&(direction||state.z>212.25);i++){
      const prev=state.foot;
      player.tick(1/90);
      assert(Math.abs(state.foot-prev)<.057,'step too large '+mode);
      if(state.z>=shop.z)assert.equal(nearbyCounter(state),shop,'out of reach')
    }
    if(direction){
      assert(state.z>225.83&&state.z<226.15,'closed shop door');
      assert.equal(state.foot,8.74)
    }else assert(state.z<212.31,'descent blocked');
    player.stop()
  }
}
console.log('Babcock Hall and Dairy Store, 21 treads, 9 return trips. Triangles',cost);
