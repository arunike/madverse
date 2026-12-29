// UW 376, the two entrances, University Avenue stair and raised link.
// Run after node scripts/drone-roofs.mjs --write. See engineering-centers.md.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist} from '../src/geo.js';
import {Street} from '../src/street.js';
import {Player} from '../src/player.js';
import {Guide} from '../src/guide.js';
import {Drone} from '../src/drone.js';
import {TEACHING} from '../src/destinations.js';
import {academicDoors} from '../src/directory-doors.js';
import {arrivalBlocks} from '../src/arrival-blocks.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {districtSeed,openDistrict} from '../src/district-packets.js';
import {DistantShadow} from '../src/distant-shadow.js';
import {ENAMEL,GLASS,IRON_SASH,LETTERS,STAIR,facadeDetail} from '../src/landmark-surfaces.js';
import {northDoor,eastDoor,ecbId,skywalkId,stair,stepPoint,porchPoint} from '../src/ecb-site.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height'),world=new Campus(JSON.parse(read('campus')),new Int16Array(raw.buffer,raw.byteOffset,raw.length/2));
const ecb=world.buildings.find(b=>b[0]===ecbId),bridge=world.buildings.find(b=>b[0]===skywalkId);
const stop=TEACHING.find(t=>t.mapId===376);
const player=mode=>new Player(world,{mode},{step(){},ring(){}},()=>{});
const drone=new Drone(world,player('walk'));
assert.equal(stop.osm,ecbId);
assert(dist(stop.x,stop.z,-1072.95,420.26)<.01);
assert(dist(...academicDoors[ecbId].slice(0,2),-1073.2,426.05)<.01);
const blocks=arrivalBlocks(world,stop);
for(const b of [ecb,bridge])assert(blocks.some(r=>r.items.includes(b)));

// A link without a ground ring must remain in the skyline and the drone
// envelope. Neither the worker nor the game should infer a solid wall.
const seed=districtSeed(world);
seed.buildings=[ecb,bridge];
const packet=openDistrict(structuredClone(seed));
for(const w of [world,packet]){
  for(const z of [447,448.2,450.1]){
    assert(w.buildingsGrid?.get(-1057,z).includes(bridge)??w.buildings.some(b=>b[0]===skywalkId));
    assert(!w.solid.get(-1057,z).some(o=>o.b?.[0]===skywalkId))
  }
}
assert.deepEqual(bridge.groundRings,[]);
assert(!world.collide(-1057,448.7,.37));
assert(drone.lowest(-1057,448.7)>22.9);
assert(drone.roof(-1084,430)<27,'low north membrane obscured');

const material=new T.MeshBasicMaterial(),ray=new T.Raycaster(),counts=[];
let close;
for(const b of [ecb,bridge]){
  for(let lod=0;lod<3;lod++){
    const m=new Batch();
    building(m,b,world,lod);
    const n=m.idx.length/3;
    counts.push(n);
    assert(n<=(b===ecb?[2580,194,130]:[155,18,18])[lod]);
    if(lod===1)assert(!facadeDetail(m,lod).landmark);
    for(const a of [m.pos,m.ns,m.uv])assert(a.every(Number.isFinite));
    for(let i=0;i<m.pos.length;i+=3){
      const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
      if(y>9)assert(drone.roof(x,z)>=y-.001,'exposed roof at '+[x,y,z]);
      if(b===bridge)assert(y>=16.399&&y<=20.81)
    }
    const mesh=m.mesh(material);
    const hit=(x,y,z,dx,dy,dz)=>{
      ray.ray.origin.set(x,y,z);ray.ray.direction.set(dx,dy,dz);
      const h=ray.intersectObject(mesh,false)[0];
      if(h)return {tile:m.tile[h.face.a],y:h.point.y,d:h.distance}
    };
    if(b===bridge){
      assert(!hit(-1057,10.75,429,0,0,1));
      assert.equal(hit(-1057,18.48,429,0,0,1)?.tile,IRON_SASH);
      assert.equal(hit(-1057,18.48,466,0,0,-1)?.tile,IRON_SASH);
      assert(Math.abs(hit(-1057,9.1,448.6,0,1,0)?.y-16.4)<.015);
      continue
    }
    for(const [x,z,y] of [[-1075,431,26.03],[-1104,482,32.5],[-1097,491,33.8],[-1118.8,488,27.48],[-1077,514,31.42]])
      assert(Math.abs(hit(x,44,z,0,-1,0)?.y-y)<.65,'vault at '+[x,z,lod]);
    if(lod)continue;
    close=hit;
    assert(m.tile.filter(t=>t===LETTERS).length>=26*4);
    assert.equal(hit(-1072.87,10.62,422,0,0,1).tile,GLASS);
    assert.equal(hit(-1063,10.61,515.17,-1,0,0).tile,GLASS);
    assert.equal(hit(-1073.14,10.7,427,0,1,0).tile,0);
    assert.equal(hit(-1059,17.4,473.96,-1,0,0).tile,IRON_SASH);
    assert.equal(hit(-1068.67,10.51,514.62,0,1,0).tile,ENAMEL)
  }
}
for(const [b,lo,hi] of [[ecb,8,34.53],[bridge,16.4,20.68]]){
  const shadow=new DistantShadow({altitude:world.altitude.bind(world),buildingsGrid:{near:()=>[b]},treesGrid:{near:()=>[]}},{});
  shadow.rebuild(b.x,b.z,new T.Vector3(1,1,1),null);
  const proxy=shadow.scene.children[0].geometry;
  proxy.computeBoundingBox();
  assert(proxy.boundingBox.min.y>=lo-.01&&Math.abs(proxy.boundingBox.max.y-hi)<.01);
  assert(proxy.index.count<=3*93)
}

new Street(new T.Scene(),world,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
const modes=[['walk',.219],['bike',.302],['recumbent',.33]];
for(const [mode,r] of modes){
  const p=player(mode),s=p.state;
  function drive(x,z,u,v,door=false){
    p.relocate({x,z,yaw:Math.atan2(u-x,z-v)*180/Math.PI,pitch:0});
    p.keys.add('KeyW');
    const length=dist(x,z,u,v);
    for(let k=0;k<1470;k++){
      p.tick(1/60);
      assert(!world.collide(s.x,s.z,r));
      if(dist(x,z,s.x,s.z)>length-.05||door&&dist(s.x,s.z,u,v)<r+.025)break
    }
    const gap=dist(s.x,s.z,u,v);
    assert(gap<(door?r+.035:.19),mode+' stopped at '+[s.x,s.z]+' before '+[u,v]);
    p.stop()
  }
  for(const [a,b] of [[428,470],[470,428]])drive(-1057,a,-1057,b);
  for(const dx of [-.47,.47]){
    drive(stop.x+dx,stop.z,northDoor[0]+dx,northDoor[1],true);
    drive(-1059,eastDoor[1]+dx,eastDoor[0],eastDoor[1]+dx,true)
  }
  for(const v of [-1.9,1.45]){
    const a=stepPoint(-2,v),b=stepPoint(6.2,v);
    drive(...a,...b);
    drive(...b,...a)
  }
}
for(let i=0;i<=stair.count;i++){
  const u=stair.run*i/stair.count;
  for(const v of [-4,0,4])assert.equal(world.collide(...stepPoint(u,v),.219),'wall')
}
// The end of the planter used to bulge into the brick pavement.
assert.equal(world.collide(-1090.3,415,.219),'wall');
assert(Math.abs(close(-1089,10,415,-1,0,0).d-1)<.01);
for(let z=414;z<416.04;z+=.1){
  assert(!world.collide(-1089.66,z,.219));
  assert(Math.abs(world.floor(-1089.66,z)-9.13)<.09)
}
for(const x of [5.48,10.58])assert.equal(world.collide(...porchPoint(x,.13),.219),'wall');
for(const v of [-3.02,-1.9,1.49,2.96]){
  let y;
  for(let j=-36;j<84;j++){
    const u=j*.08,[x,z]=stepPoint(u,v),h=world.floor(x,z);
    if(y!==undefined)assert(Math.abs(h-y)<.05,'grade kink at '+[x,z]);
    y=h;
    assert(!world.collide(x,z,.37)&&!world.onLawn(x,z));
    if(u<=0||u>=stair.run)continue;
    const tread=close(x,h+.22,z,0,-1,0);
    assert.equal(tread?.tile,STAIR);
    assert(tread.y>world.altitude(x,z)-.01&&Math.abs(tread.y-h)<.09)
  }
}
for(const door of [northDoor,eastDoor]){
  const p=player('walk');
  const [x,z]=door===northDoor?[door[0],door[1]-.7]:[door[0]+.74,door[1]];
  p.relocate({x,z,yaw:0,pitch:0});
  assert(!world.collide(x,z,.37)&&!world.onLawn(x,z));
  p.jump();
  for(let i=0;i<121;i++)p.tick(1/60);
  assert(!p.airborne&&Math.abs(p.state.foot-world.floor(x,z))<.01)
}

// Exercise the original west raised walk and stair in the actual guide.
const loader=registerHooks({load(url,ctx,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  return next(url,ctx)
}});
const {Atlas}=await import('../src/atlas.js');
loader.deregister();
const atlas=Object.assign(Object.create(Atlas.prototype),{world});
for(const [mode] of modes){
  const p=player(mode),s=p.state,g=new Guide(p,atlas);
  p.relocate({x:-1112,z:424.37,yaw:90,pitch:0});s.target=stop;
  const route=atlas.routeTo(stop,s);
  assert(route.distance<43&&g.start());
  for(let i=0;i<590&&g.active;i++)g.tick(.066);
  assert.equal(g.reason,'arrived');
  assert(dist(s.x,s.z,stop.x,stop.z)<.015)
}
console.log('Engineering Centers and skywalk',counts,'doors, steps, road, guide and worker');
