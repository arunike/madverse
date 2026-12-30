// Regent to Bowen, through the drive below Clover Commons. Offline checks
// with the street objects and real terrain. See street-luckys.md for sources.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,inPolygon} from '../src/geo.js';
import {Street} from '../src/street.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {arrivalBlocks,blockRanges,detailLevel} from '../src/arrival-blocks.js';
import {facadeDetail,IRON_SASH,LETTERS,PICKETS,STREET_BRICK} from '../src/landmark-surfaces.js';
import {roofHeight} from '../src/drone-roof.js';
import {DistantShadow} from '../src/distant-shadow.js';

const read=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const h=read('height');
const world=new Campus(JSON.parse(read('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
new Street(new T.Scene(),world,{u:{}});
const b=world.buildings.find(b=>b[0]===323930568),outline=structuredClone(b[6]);
assert.equal(b[1],'Clover Commons');
assert(inPolygon(outline,-686.46,1045)&&!inPolygon(b.groundRings,-686.46,1045));
assert.equal(world.collide(-690.38,1056.3,.27),'wall','lower garage is closed');
assert.equal(world.collide(-690.07,1039.5,.28),'wall','west pier');
assert.equal(world.collide(-682.44,1040.3,.27),'building','east wall of passage');
assert.equal(world.collide(-668.41,1071,.31),'building');
const patio=[[-674.79,1064.36],[-671.58,1064.36],[-671.58,1067.02]];
for(const [x,z] of patio)
  assert.equal(world.collide(x,z,.27),'wall','patio '+[x,z]);
assert.equal(world.collide(-666.47,1095.23,.29),'building');
for(const [d,level] of [[114.9,0],[115.1,1],[327.9,1],[328.1,2]]){
  const cell=arrivalBlocks(world,{x:-662,z:1024-d}).find(o=>o.items.includes(b));
  assert.equal(cell?.lod??2,level);
  assert.equal(detailLevel(d,blockRanges),level)
}

// Independent samples from way 1293500710 and the linked surface ways,
// each straight walk traversable from both ends, including on a bike.
for(const x of [-691.95,-680,-659,-655,-641.75])assert(!world.onLawn(x,1033.13),'grass at curb '+x);
const stairs=[-683.48,-680.81,-670.84,-668.30,-657.84,-650.69];
const visits=[
  [[-696,1034.6],[-686.4,1034.64],[-638.6,1035.67]],
  [[-691,1098.7],[-640,1098.55]],
  [[-686.4,1034.64],[-686.43,1037.93],[-686.6,1062.29],[-686.68,1072.88],[-674,1072.97]],
  [[-658,1035.24],[-658,1038.56]],[[-671.34,1034.91],[-671.34,1038.27]],
  [[-674,1072.97],[-674,1065.69],[-670.58,1065.69]],
  [[-673.18,1065.69],[-673.18,1063.17]],
  ...stairs.map(x=>[[x,1098.71],[x,1095.33]]),
  [[-659.36,1098.6],[-659.38,1097.02],[-665.12,1097.02],[-665.12,1095.92],[-657.85,1095.88]]
];
let probes=0;
for(const points of visits)for(let i=1;i<points.length;i++){
  const [a,c]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(a-u,c-v)/.079);
  let last=world.floor(a,c);
  for(let j=0;j<=n;j++){
    const x=a+(u-a)*j/n,z=c+(v-c)*j/n,y=world.floor(x,z);
    assert.equal(world.collide(x,z,.46),null,'blocked '+[x,z]);
    assert(Math.abs(y-last)<.058,'abrupt step at '+[x,z]);
    assert(!world.onLawn(x,z),'gap in paving at '+[x,z]);
    last=y;probes++
  }
}

// Neighbourhood medians above the local building datum (metres).
const sample=[
  [-656,1037.76,5.98],[-649.1,1040.67,12.98],[-664,1040.7,13.05],[-681.3,1040.7,13],
  [-687,1046,16.78],[-678,1059,16.69],[-674,1047,16.74],[-658,1045.5,16.8],
  [-646,1059,16.71],[-653,1073,16.6],[-665.53,1079.44,16.6],[-657.48,1071.2,16.5],
  [-673.4,1091.9,13.08],[-680.8,1092.52,13.11],[-649.4,1089,13.02],
  [-644.6,1092,9.51],[-687.6,1091.8,9.48]
];
const ray=new T.Raycaster(),material=new T.MeshBasicMaterial();
const outside=new DistantShadow({buildingsGrid:{near:()=>[b]},treesGrid:{near:()=>[]}},{});
outside.rebuild(b.x,b.z,new T.Vector3(1,1,1),null);
const [shadow]=outside.scene.children;
assert(shadow.geometry.index.count/3<330);
const costs=[];
for(const lod of [0,1,2]){
  const m=new Batch();m.doors=[];
  building(m,b,world,lod);
  const cost=m.idx.length/3;
  costs.push(cost);
  assert(cost<[4000,1650,500][lod],'mesh budget at '+[lod,cost]);
  assert.deepEqual(facadeDetail(m,lod),{decorated:true,landmark:false});
  assert.deepEqual(b[6],outline,'do not replace the building on the map');
  assert(m.pos.every(Number.isFinite)&&m.ns.every(Number.isFinite));
  assert(m.tile.includes(STREET_BRICK)&&m.tile.includes(IRON_SASH));
  if(lod<2){
    assert(m.tile.includes(PICKETS));
    // The two red-and-dark layers of the street sign and the directional
    // blade facing the lane use separate glyphs. The apostrophe is a bar.
    const label=(X,Z,lo,hi)=>{
      let n=0;
      for(let i=0;i<m.tile.length;i++)if(m.tile[i]===LETTERS&&
        X*m.ns[3*i]+Z*m.ns[3*i+2]>.99&&m.pos[3*i]>lo&&m.pos[3*i]<hi)n++;
      return n/4
    };
    assert.equal(label(0,-1,-665,-658.7),2*'LUCKYS'.length);
    assert.equal(label(-1,0,-683,-682),'ENTER'.length)
  }
  for(let i=0;i<m.tile.length;i++){
    const j=3*i,x=m.pos[j],y=m.pos[j+1],z=m.pos[j+2];
    assert(x>-690.74&&x< -642.32&&z>1036.2&&z<1098,'lot '+[x,z]);
    assert(Math.abs(Math.hypot(m.ns[j],m.ns[j+1],m.ns[j+2])-1)<1e-4);
    if(y>b[3]+5)assert(roofHeight(world,x,z,.11,0)>=y-.001,'missing drone clearance at '+[x,y,z])
  }
  const mesh=m.mesh(material);
  function cast(x,y,z,a,c,d){
    ray.ray.origin.set(x,y,z);ray.ray.direction.set(a,c,d);
    return ray.intersectObject(mesh,false)[0]
  }
  let error=0;
  for(const [x,z,h] of sample){
    const hit=cast(x,36,z,0,-1,0);
    assert(hit,'missing roof at '+[x,z]);
    const far=ray.intersectObject(shadow,false)[0];
    assert(far&&Math.abs(hit.point.y-far.point.y)<.041,'shadow profile '+[lod,x,z]);
    const diff=Math.abs(hit.point.y-b[3]-h);
    assert(diff<.205,'roof error '+[lod,x,z,diff]);error+=diff
  }
  for(const x of [-687.85,-686.5,-684.92])for(let z=1038.61;z<1062.27;z+=.43){
    const hit=cast(x,world.floor(x,z),z,0,1,0);
    assert(hit&&hit.distance>3.53&&hit.distance<4.36,'passage clearance '+[x,z]);
    const side=cast(x,world.floor(x,z)+1.61,z,0,0,1);
    assert(!side||side.point.z>1078,'passage shut')
  }
  // The two-dimensional map outline includes the patio. Neither the
  // visible roof nor the sun occluder should close that patch of sky.
  const sky=cast(-673.18,world.floor(-673.18,1065.69)+1.56,1065.69,0,1,0);
  assert(!sky&&!ray.intersectObject(shadow,false).length,'roof over the patio');
  if(lod<2)for(const [x,z] of patio){
    const hit=cast(x,world.floor(x,z)+1.3,z,0,-1,0);
    assert(hit&&hit.distance>.41&&hit.distance<.56,'missing patio table '+[x,z])
  }
  // MPM's rear view shows the two stacks recessed above the patio.
  if(lod<2)for(const z of [1065.09,1078.43])for(const h of [6.06,9.545,13.03]){
    const rail=cast(-672,b[3]+h+.53,z,1,0,0);
    const door=cast(-672,b[3]+h+1.59,z,1,0,0);
    assert(rail&&door&&Math.abs(rail.distance-2.09)<.09&&door.distance-rail.distance>1.18,'balcony '+[z,h])
  }
  for(const [name,X,Z,d] of [["Lucky's 1313",-658.02,1039.08,-1],['13Thirteen',-671.34,1038.82,-1],['Clover Commons',-657.84,1094.78,1]]){
    const matches=m.doors.filter(o=>o.name===name);
    assert.equal(matches.length,1,name);
    const [{x,y,z,facing}]=matches;
    assert(Math.hypot(x-X,z-Z)<.155&&d*facing[1]>.995,name+' bearing');
    const near=z+d*.56;
    assert(!world.collide(x,near,.43),'blocked '+name);
    assert.equal(world.collide(x,z-d*.34,.13),'building');
    assert(Math.abs(world.floor(x,near)-y)<.056);
    assert(cast(x,y+1.4,near,0,0,-d)?.distance<.73,'missing door '+name)
  }
  if(lod<2)for(const x of stairs)for(let z=1095;z<1097.97;z+=.068){
    const hit=cast(x,2.24,z,0,-1,0);
    assert(Math.abs(Math.max(world.altitude(x,z),hit?.point.y??0)-world.floor(x,z))<.108,'step mismatch '+[x,z])
  }
  console.log('Clover Commons',lod,cost,'triangles',probes,'path samples',+(error/sample.length).toFixed(3),'m mean roof error');
  mesh.geometry.dispose()
}
assert(costs[0]>costs[1]&&costs[1]>costs[2]);
shadow.geometry.dispose();material.dispose()
