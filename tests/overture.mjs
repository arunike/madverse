// node tests/overture.mjs, no browser or network.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus} from '../src/geo.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {GLASS,BUFF_BRICK,IRON_SASH,LETTERS} from '../src/landmark-surfaces.js';

const read=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=read('height'),world=new Campus(JSON.parse(read('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const b=world.buildings.find(b=>b[0]===98799451);
const base=b[3],cost=[],ray=new T.Raycaster(),material=new T.MeshBasicMaterial({side:T.DoubleSide});
const perimeter=structuredClone(b[6]);
assert.equal(perimeter[0].length,62);

// Medians of class 6 returns within 2.1 m of each sample, in metres
// above the building datum. These roofs lie beyond the UW survey grid.
const samples=[
  [845,257.8,19.89],[854,261,20],[857,267,19.68],[864,261,16.92],
  [872,271,20.33],[869,280,18.67],[881,262,14.67],[887,267,14.68],
  [894,263,14.91],[899,261,14.97],[905,261,15.16],[914,264,12.99],
  [919,262,20.58],[918,275,21.31],[931,259,13.86],[938,260,13.22],
  [941,276,18.89],[961,282,18.76],[881,288,22.86],[896,288,22.84],
  [901,296,22.66],[914,295,23.96],[919,308,26.94],[928,298,26.94],
  [935,310,24],[950,339,34.27],[970,346,34.14],[959,354,34.33],
  [984,332,31.69],[992,311,32.19],[997,303,32.01]
];

for(const lod of [0,1,2]){
  const m=new Batch();
  m.doors=[];
  building(m,b,world,lod);
  cost.push(m.idx.length/3);
  assert(cost[lod]<[7900,1740,770][lod]);
  assert(m.pos.every(Number.isFinite)&&m.ns.every(Number.isFinite));
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  for(const t of [BUFF_BRICK,GLASS,IRON_SASH])assert(m.tile.includes(t));
  assert.deepEqual(b[6],perimeter);
  const mesh=m.mesh(material);
  function cast(x,y,z,dx,dy,dz){
    ray.set(new T.Vector3(x,base+y,z),new T.Vector3(dx,dy,dz));
    return ray.intersectObject(mesh,false)
  }
  const height=(x,z)=>cast(x,60,z,0,-1,0)[0]?.point.y-base;
  const error=samples.reduce((total,[x,z,y])=>total+Math.abs(height(x,z)-y),0)/samples.length;
  assert(error<.49,'roof heights across all three venues');
  assert(height(946.64,270.23)>20,'glazed dome');
  assert(height(958,346)>34,'fly tower');
  assert(height(843.55,256.46)>19.5,'museum prow');
  for(let i=0;i<4;i++){
    const hit=cast(858+i*1.84,2.13,252,0,0,1)[0];
    assert(hit&&Math.abs(hit.point.z-255)<.21,'glazed entrance outside approach')
  }
  if(lod===0){
    const [door]=m.doors;
    assert.equal(door.name,'Madison Museum of Contemporary Art');
    assert(Math.hypot(door.x-860.8,door.z-255)<.11&&door.facing[1]<-.99);
    assert(Math.abs(door.y-world.floor(door.x,253.45))<.095);
    assert(m.tile.filter(t=>t===LETTERS).length>200,'two sides of museum blade');
    // Cast down through the middle of each run, behind the mullions.
    const lower=cast(850.38,5.81,257.93,0,-1,0)[0];
    const upper=cast(848.84,7.73,261.41,0,-1,0)[0];
    assert(lower&&Math.abs(lower.point.y-base-2.7)<.23,'lower flight');
    assert(upper&&Math.abs(upper.point.y-base-6.1)<.23,'return flight');
    for(const x of [845,846.1,847.95,849.7,851.1]){
      const hit=cast(x,17.64,251,0,0,1)[0];
      assert(hit&&Math.abs(hit.point.z-256.1)<.25,'upper curtain')
    }
  }
  mesh.geometry.dispose()
}
material.dispose();
for(const [x,z] of [[862,251.9],[867,247],[841.1,253],[860.8,253.5],[858.4,253.4],[845,252]])
  assert.equal(world.collide(x,z,.33),null,'walkable State Street at '+[x,z]);
for(let x=857;x<864.85;x+=.213)
  assert.equal(world.collide(x,255.24,.07),'building','museum door retains the original collision');
console.log('Overture Center and MMoCA, 31 lidar samples per level, State Street entrance, triangles',cost);
