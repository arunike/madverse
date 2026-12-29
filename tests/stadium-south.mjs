// Open seating is excluded from tests/roof-coverage.mjs. Exercise the
// south return against the actual terrain and all three scenery meshes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,closest,inPolygon} from '../src/geo.js';
import {terrainGeo} from '../src/ground.js';
import {Drone} from '../src/drone.js';
import {building} from '../src/architecture.js';
import {Batch} from '../src/mesh.js';
import {checkBreese} from './stadium-breese.mjs';
import {checkStands} from './stadium-stands.mjs';

const read=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=read('height');
const world=new Campus(JSON.parse(read('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const stadium=world.buildings.find(b=>b[0]===-21128419);
const outline=structuredClone(stadium[6]);
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial();
// Includes the complete west upper deck, lower bowl and north tunnel.
const cost=[18500,9050,2870];
// Compare the adjusted heights to the original delta-encoded rows.
// No changed 2 m triangle may reach the external walk, and the drone
// must still key its minimum altitude off the roof, not the hidden berm.
const raw=read('height'),drone=new Drone(world);
const [ox,oz]=world.bounds;
let changes=0;
for(let z=876;z<=900;z+=2){
  let y=0;
  for(let x=ox;x<=-1060;x+=2){
    y+=raw.readInt16LE((z-oz)*world.cols+x-ox);
    if(x< -1086||Math.abs(world.floor(x,z)-y*.01)<.001)continue;
    assert(inPolygon(outline,x,z)&&closest(outline[0],x,z,true).dist>2.83,'external grade at '+[x,z]);
    assert(drone.lowest(x,z)>y*.01+2.4,'drone clearance over patch');
    changes++
  }
}
assert.equal(changes,50);
assert.equal(world.floor(-1076,886),7.4);
assert(world.floor(-1076,899)<7.6);
// At the approach the coarser grids previously produced a 2–4 m high
// hump across the two windows. Test the same triangles seen in game.
for(const step of [2,4,8,16]){
  // The wall crosses a chunk boundary at z=896.
  const ground=[768,896].map(z=>new T.Mesh(terrainGeo(world,-1152,z,step,1),mat));
  for(let i=0;i<=40;i++){
    const x=-1078.8+i*.24,z=893.02+(x+1078.9)*.4;
    ray.ray.origin.set(x,34,z);
    ray.ray.direction.set(0,-1,0);
    const y=ray.intersectObjects(ground,false)[0]?.point.y;
    assert(y<9.6&&y>7.23,'exposed berm at '+[step,x,z,y])
  }
  ground.forEach(m=>m.geometry.dispose())
}
for(let lod=0;lod<3;lod++){
  const batch=new Batch();
  building(batch,stadium,world,lod);
  assert.deepEqual(stadium[6],outline,'collision outline changed');
  const mesh=batch.mesh(mat),triangles=batch.idx.length/3;
  assert(triangles<=cost[lod],'stadium geometry budget at LOD '+lod);
  function cast(x,y,z,dy,dz){
    ray.ray.origin.set(x,y,z);
    ray.ray.direction.set(0,dy,dz);
    return ray.intersectObject(mesh,false)[0]?.point
  }
  const top=(x,z)=>cast(x,52,z,-1,0)?.y;
  checkStands(lod,batch,world,top);
  checkBreese(lod,mesh,world,stadium,drone);
  // Use oblique bays of the surveyed stadium, excluding the Operations
  // building and the walk. Do not fill in any play space around them.
  let probes=0;
  for(let x=-1088.79;x<-1064.4;x+=.92)for(let z=879.06;z<897.8;z+=.79){
    if(!inPolygon(outline,x,z))continue;
    const roof=top(x,z);
    assert(roof>world.floor(x,z)+2.4&&roof<29.9,'uncovered return at '+[x,z,lod]);
    probes++
  }
  assert(probes>390);
  assert(top(-1076,886)>26.5,'west service roof');
  for(const x of [-1077,-1074,-1070,-1066.8]){
    for(const y of [9.4,14.2,20.7,23.9]){
      const p=cast(x,y,908,0,-1);
      assert(p&&p.z>893&&p.z<898.2,'open street wall at '+[x,y,lod])
    }
    for(let z=899;z<937;z++){
      assert(!world.collide(x,z,.39),'drive access at '+[x,z]);
      assert(!top(x,z),'roof in the lane at '+[x,z])
    }
  }
  // Straight banks on either side of the tunnel. A strip of open
  // terrace meets the gable below the arched windows of the Field House.
  for(const [z,lo,hi] of [[850,7,8.1],[856,9.5,10.2],[862,13.25,13.8],
      [871,16.9,17.7],[877,22.46,23.28],[880,23.8,24.4],[886,24.1,24.4]]){
    for(const dx of [-16.3,-7,7,16.3]){
      const y=top(-1032+dx,z);
      assert(y>lo&&y<hi,'tier at '+[dx,z,lod,y]);
      assert(y>world.floor(-1032+dx,z)+.48,'ground at '+[dx,z,lod])
    }
  }
  assert(top(-1032,849)<6.1,'tunnel');
  assert(top(-1032,834)<5.3,'south goal sightline');
  console.log({lod,triangles,probes})
}
