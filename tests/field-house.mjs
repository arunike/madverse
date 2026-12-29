// Offline regression using the three real render meshes and the same
// 2017 roof points as scripts/campus-buildings.mjs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus} from '../src/geo.js';
import {building} from '../src/architecture.js';
import {Batch} from '../src/mesh.js';
import {TILE_ROOF} from '../src/building-masonry.js';
import {GLASS,LETTERS,PAINTED_SASH} from '../src/landmark-surfaces.js';

const read=p=>readFileSync(new URL('../'+p,import.meta.url));
const unpack=name=>gunzipSync(read('public/world/'+name+'.gz'));
const h=unpack('height');
const world=new Campus(JSON.parse(unpack('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const survey=JSON.parse(read('scripts/campus-buildings.json'));
const [index,id,,,,,,,points]=survey.buildings.find(row=>row[1]===175346220);
const b=world.buildings[index],outline=structuredClone(b[6]),base=b[3];
assert.equal(id,b[0]);
assert.equal(points.length,162);

const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial();
const bounds=[9150,1120,710];
for(let lod=0;lod<3;lod++){
  const batch=new Batch();
  building(batch,b,world,lod);
  assert.deepEqual(b[6],outline,'collision footprint changed');
  const mesh=batch.mesh(mat),triangles=batch.idx.length/3;
  const {position,normal,tile}=mesh.geometry.attributes;
  assert(triangles<=bounds[lod],'Field House triangle cost at LOD '+lod+': '+triangles);
  assert(position.array.every(Number.isFinite));
  for(let i=0;i<tile.count;i++){
    if(tile.getX(i)===TILE_ROOF)assert(normal.getY(i)>.2,'downward facing slope')
  }
  function roof(x,z){
    ray.ray.origin.set(x,base+60,z);
    ray.ray.direction.set(0,-1,0);
    const hit=ray.intersectObject(mesh,false)[0];
    return hit&&hit.point.y-base
  }
  let error=0;
  for(let i=0;i<points.length;i+=3){
    const [x,z,y]=points.slice(i,i+3);
    error+=Math.abs(roof(x,z)-y)
  }
  const mae=error/(points.length/3);
  assert(mae<.34,'Field House roof error at LOD '+lod+': '+mae);
  for(const z of [906,927,950]){
    assert(Math.abs(roof(-1032.32,z)-30.37)<.13,'continuous north-south ridge');
    for(const x of [-1062,-1003])assert(Math.abs(roof(x,z)-19.26)<.24,'low eaves');
    for(const x of [-1052,-1012])assert(Math.abs(roof(x,z)-22.1)<.36,'tile slope')
  }
  for(const z of [894.3,964.6])assert(Math.abs(roof(-1033,z)-32.75)<.11,'raised parapet cap');
  assert.equal(batch.tile.filter(t=>t===LETTERS).length,8,'cartouches at both ends');

  // Count the high openings independently of the fan triangulation,
  // looking for full-height glazing in the plane of each wall.
  const openings=[0,0,0,0];
  for(let i=0;i<tile.count;i++){
    if(tile.getX(i)!==PAINTED_SASH||Math.abs(position.getY(i)-base-7.782)>.04)continue;
    const x=normal.getX(i),z=normal.getZ(i);
    openings[x<-.9?0:x>.9?1:z<-.9?2:3]++
  }
  assert.deepEqual(openings,[24,24,10,10],'twelve windows on each flank, five on each end');
  if(!lod){
    // A false exit here would project into the adjoining Kellner Hall.
    for(const z of [899,900.55,902]){
      ray.ray.origin.set(-1000,base+5.4,z);
      ray.ray.direction.set(-1,0,0);
      const shared=ray.intersectObject(mesh,false)[0];
      assert(shared&&shared.distance<3&&tile.getX(shared.face.a)!==GLASS,'shared east wall')
    }
    for(const x of [-1052.65,-1042.85,-1033.05,-1023.25,-1013.45]){
      // Keep the three middle exits and both outer door groups open
      // to the walk across the south plaza. Probe inside a door leaf.
      for(let z=965.81;z<970;z+=.23)assert(!world.collide(x,z,.37),'approach at '+x);
      for(const z of [965.45,966.25,967.31]){
        const y=world.floor(x,z);
        ray.ray.origin.set(x,y+.209,z);
        ray.ray.direction.set(0,-1,0);
        const landing=ray.intersectObject(mesh,false)[0];
        assert(landing&&Math.abs(landing.point.y-y)<.093,'paved approach '+x)
      }
      ray.ray.origin.set(x+.46,world.floor(x,966)+1.412,966);
      ray.ray.direction.set(0,0,-1);
      const hit=ray.intersectObject(mesh,false)[0];
      assert(hit&&tile.getX(hit.face.a)===GLASS&&hit.distance>1&&hit.distance<1.4,'inset door '+x)
    }
  }
  console.log('Field House LOD',lod,triangles,'triangles, error',mae.toFixed(3),'m');
  mesh.geometry.dispose()
}
mat.dispose()
