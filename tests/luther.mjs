// Check the actual campus and the same batches used by the district worker.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus} from '../src/geo.js';
import {Drone} from '../src/drone.js';
import {Player} from '../src/player.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {CIVIC_STONE,TILE_ROOF} from '../src/building-masonry.js';
import {IRON_SASH,LETTERS,OAK,STAIR} from '../src/landmark-surfaces.js';
import {arrivalBlocks,blockRanges} from '../src/arrival-blocks.js';

const read=name=>readFileSync(new URL('../'+name,import.meta.url));
const load=name=>gunzipSync(read('public/world/'+name+'.gz'));
const h=load('height'),world=new Campus(JSON.parse(load('campus')),new Int16Array(h.buffer,h.byteOffset,h.byteLength/2));
const church=world.buildings.find(b=>b[0]===412588608);
const row=JSON.parse(read('scripts/campus-buildings.json')).buildings.find(b=>b[1]===church[0]);
const points=row.at(-1),base=church[3];
const a=Math.atan2(.2,12),skew=a*180/Math.PI;
const at=(u,v)=>[-281.2+u*Math.cos(a)-v*Math.sin(a),426.5+v*Math.cos(a)+u*Math.sin(a)];
const depth=({x,z})=>(z-426.5)*Math.cos(a)-(x+281.2)*Math.sin(a);
const state={mode:'walk'},player=new Player(world,state,{step(){},ring(){}},()=>{});
const drone=new Drone(world,player),cost=[];
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial({side:T.DoubleSide});
assert.equal(points.length,51);
const north=Math.floor(church.z/128)*128;
for(let lod=0;lod<3;lod++){
  const range=lod?blockRanges[lod-1]:0;
  const block=arrivalBlocks(world,{x:church.x,z:north-range}).find(item=>item.items.includes(church));
  if(lod===2)assert.equal(block,undefined);
  else assert.equal(block.lod,lod);
  const m=new Batch();
  building(m,church,world,lod);
  cost.push(m.idx.length/3);
  assert(cost[lod]<=[11500,2250,650][lod]);
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  for(const tag of [CIVIC_STONE,TILE_ROOF,OAK,IRON_SASH,STAIR])assert(m.tile.includes(tag));
  if(!lod)assert(m.tile.includes(LETTERS));
  const mesh=m.mesh(mat);
  function roof(x,z){
    ray.set(new T.Vector3(x,70,z),new T.Vector3(0,-1,0));
    const y=ray.intersectObject(mesh,false)[0]?.point.y;
    assert(Number.isFinite(y));
    return y-base
  }
  let error=0;
  for(let k=0;k<points.length;k+=3)error+=Math.abs(roof(points[k],points[k+1])-points[k+2]);
  assert(error*3/points.length<.53,'mean error on 17 lidar samples');
  for(const [u,v,y] of [[0,1.18,28.8],[.48,30,26.12],[12,36.51,23.07],[21,21,7.2]]){
    assert(Math.abs(roof(...at(u,v))-y)<.11)
  }
  for(const x of [-13.839,-9.401])for(const z of [41.776,46.464]){
    assert(Math.abs(roof(...at(x,z))-36.4)<.03,'pinnacle')
  }
  for(let i=0;i<m.pos.length;i+=3){
    const [x,y,z]=m.pos.slice(i,i+3);
    assert(drone.roof(x,z)>=y-.001,'clearance at '+[x,y,z])
  }
  if(!lod)for(let i=0;i<7;i++){
    const [x,z]=at(0,-2.28+.297*i);
    assert(Math.abs(roof(x,z)-(.21+.15*i))<.006);
    assert(Math.abs(world.floor(x,z)-base-roof(x,z))<.006)
  }
  mesh.geometry.dispose()
}

for(let u=-9;u<9;u+=.056)assert(!world.collide(...at(u,-3.17),.33),'open sidewalk');
for(const u of [-1.64,1.64])for(let v=-2.31;v<-.5;v+=.08)assert.equal(world.collide(...at(u,v),.055),'wall');
for(const mode of ['walk','bike','recumbent']){
  state.mode=mode;
  const [x,z]=at(0,-4.61);
  player.relocate({x,z,yaw:180+skew,pitch:0});
  player.keys.add('KeyW');
  for(let i=0;i<242;i++){
    const foot=state.foot;
    player.tick(1/90);
    assert(Math.abs(state.foot-foot)<.074,'smooth '+mode)
  }
  assert(depth(state)<-.21&&depth(state)>-.48,'closed entrance '+mode);
  assert(Math.abs(state.foot-base-1.11)<.009);
  player.stop();
  state.yaw=skew;player.keys.add('KeyW');
  for(let i=0;i<206;i++)player.tick(1/90);
  assert(depth(state)<-3.91,'descending '+mode);
  player.stop()
}

// Approach the roof at boost speed. A low pass stops before the cross
// and before the tower. A high pass must be able to continue over them.
for(const [u,start,stop,height] of [[0,-6,1.18,30],[-11.62,32,44.12,37]]){
  const [x,z]=at(u,start);
  for(const y of [height,40]){
    drone.land();drone.rest();
    Object.assign(drone,{x,z,y:y+base,yaw:180+skew,pitch:0,flying:true});
    player.keys.add('KeyW');player.keys.add('ShiftLeft');
    for(let k=0;k<23;k++){
      drone.tick(1/30);
      assert(drone.y>=drone.roof(drone.x,drone.z)+2.39)
    }
    assert(y===40?depth(drone)>stop:depth(drone)<stop);
    player.stop()
  }
}
console.log('Luther Memorial Church: 17 lidar samples per level, stairs, rails, cycle and drone routes. Triangles',cost);
