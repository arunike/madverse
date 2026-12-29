// node tests/chemistry.mjs. Probe the *rendered* porticoes from the two
// sidewalks and walk the same routes with the three outdoor land modes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,inPolygon} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {GLASS,IRON_SASH,GRANITE,TERRACOTTA,ENAMEL,MILK_GLASS,LETTERS} from '../src/landmark-surfaces.js';
import {TEACHING,roomDestination} from '../src/destinations.js';
import {mills,west} from '../src/chemistry-site.js';
import {arrivalBlocks,blockRanges} from '../src/arrival-blocks.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const h=read('height');
const w=new Campus(JSON.parse(read('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const lab=w.buildings.find(b=>b[0]===153060482);
const stop=TEACHING.find(b=>b.osm===lab[0]);
assert.equal(stop.mapId,363);
assert.equal(stop.rooms.length,12);
assert.equal(stop.x,-350.57);
assert.equal(stop.yaw,180);
assert(stop.z>419.9&&stop.z<424.8);
assert(!w.collide(stop.x,stop.z,.79));
for(const room of stop.rooms){
  const p=roomDestination(stop,room.number);
  assert.equal(p.x,stop.x);
  assert.equal(p.z,stop.z);
  assert.equal(p.yaw,stop.yaw)
}
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial(),cost=[];
const entrances=[mills,west];
for(let lod=0;lod<=2;lod++){
  const north=Math.floor(lab.z/128)*128;
  const block=arrivalBlocks(w,{x:lab.x,z:north-(blockRanges[lod-1]??0)}).find(s=>s.items.includes(lab));
  assert.equal(block?.lod,lod<2?lod:undefined);
  const m=new Batch();
  building(m,lab,w,lod);
  cost.push(m.idx.length/3);
  assert(cost[lod]<=[9600,2220,690][lod],cost.join('/'));
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  const model=m.mesh(mat);
  function hit(x,y,z,dx=0,dy=0,dz=1){
    ray.set(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz));
    const p=ray.intersectObject(model,false)[0];
    assert(p,'missing surface '+[x,y,z]);
    return {tile:m.tile[p.face.a],x:p.point.x,y:p.point.y,z:p.point.z}
  }
  for(const {x,z} of entrances){
    const y=w.floor(x,z)+1.683;
    const door=hit(x+.437,y,424);
    assert.equal(door.tile,lod?IRON_SASH:GLASS);
    assert(Math.abs(door.z-z)<.11);
    assert(hit(x,y,z-2.5,0,1,0).y>19.3);
    assert(inPolygon(lab[6],x,z-1.3)&&!inPolygon(lab.groundRings,x,z-1.3));
    assert.equal(w.collide(x,z+.1),'building')
  }
  for(const x of mills.piers){
    assert.equal(hit(x,13,424).tile,GRANITE);
    assert.equal(w.collide(x,mills.row,.22),'wall')
  }
  assert.equal(w.collide(west.pier,west.row,.22),'wall');
  assert.equal(hit(west.pier,13,424).tile,GRANITE);
  assert.equal(hit(-378.6,16.8,424).tile,IRON_SASH);
  assert.equal(hit(-398.1,13,424).tile,IRON_SASH);
  if(!lod){
    assert(m.tile.includes(LETTERS));
    assert.equal(hit(-398.1,20.4,424).tile,TERRACOTTA);
    assert.equal(hit(mills.x,14,433.8,0,1,0).tile,ENAMEL);
    assert.equal(hit(-356.512,14,433.8,0,1,0).tile,MILK_GLASS);
    // The original Shain entrance still has its physical glazed leaves.
    assert.equal(hit(-458.6,12.24,499.86,1,0,0).tile,GLASS)
  }
  // The 2017 raster captures the demolished north wing. Measure the
  // current three roof planes instead, plus the top of the lobby screen.
  for(const [x,z,height] of [[-351,435,43.79],[-380,432,33.96],[-404,442,38.74],[-398,428,10.06]]){
    assert(Math.abs(hit(x,77,z,0,-1,0).y-lab[3]-height)<.025)
  }
  const yard=hit(-400.25,77,449.76,0,-1,0).y-lab[3];
  assert(Math.abs(yard-(lod===2?38.74:35.11))<.025,'mechanical yard');
  if(!lod){
    const vent=hit(-403.65,77,447.14,0,-1,0).y-lab[3];
    assert(vent>yard+2&&vent<38.74,'vent above screen or below yard')
  }
  model.geometry.dispose()
}
for(let x=-416;x< -343.7;x+=.104){
  const z=424.015+(x+414.4)*.009;
  assert(!w.collide(x,z,.394),'sidewalk obstruction');
  assert(!w.onLawn(x,z),'missing pavement');
  assert(Math.abs(w.floor(x+.1,z)-w.floor(x,z))<.012,'elevation jump')
}
const s={mode:'walk'},player=new Player(w,s,{step(){},ring(){}},()=>{});
let trips=0,max=0;
for(const mode of ['walk','bike','recumbent'])for(const entry of entrances)for(const d of [-.81,0,.81]){
  s.mode=mode;
  player.relocate({x:entry.x+d,z:424.26,pitch:0,yaw:180});
  player.keys.add('KeyW');
  for(let i=0;i<720;i++){
    const old=s.foot;
    player.tick(1/90);
    max=Math.max(max,Math.abs(s.foot-old));
    assert(!w.onLawn(s.x,s.z),'grass in a portico')
  }
  assert(s.z<entry.z-.207&&s.z>entry.z-.446,mode+' closed door');
  player.stop();
  s.yaw=0;
  player.keys.add('KeyW');
  for(let i=0;i<720&&s.z>424.26;i++)player.tick(1/90);
  assert(s.z<424.32,mode+' exit');
  player.stop();
  trips++
}
assert(max<.011);
console.log({cost,trips,maxStep:max})
