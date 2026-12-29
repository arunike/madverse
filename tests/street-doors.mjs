// Lists the street doors of the named shops, in world coordinates.
// Run with node tests/street-doors.mjs. No browser or network required.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {Campus} from '../src/geo.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';

const load=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const heights=load('height');
const world=new Campus(JSON.parse(load('campus')),new Int16Array(heights.buffer,heights.byteOffset,heights.length/2));
const doors=[];
for(const b of world.buildings){
  const batch=new Batch();
  batch.doors=[];
  building(batch,b,world,0);
  for(const d of batch.doors)if(d.name)doors.push({building:b[0],...d})
}
const round=v=>+v.toFixed(2)+0;
console.table(doors.map(({building,name,x,y,z,facing})=>({name,building,x:round(x),y:round(y),z:round(z),facing:facing.map(round).join(', ')})));

// The north side faces south. In particular, 334 has a west entrance
// and 318 has one between the two projecting shop windows.
for(const [name,x,z,south] of [
  ['State Street Brats',324.8,244.5,false],["RAISING CANE'S",363.4,245.3,false],
  ['Ru Yi',728,234.1,true],['Metric Forrest',737.3,234.3,true],
  ['Taiwan Little Eats',751.5,234.6,true],['Himali Chulo',755.1,234.7,true],
  ['Parthenon Gyros',763.9,234.8,true]
]){
  const d=doors.filter(d=>d.name===name);
  assert.equal(d.length,1,name+' needs one door');
  assert(Math.hypot(d[0].x-x,d[0].z-z)<.6,name+' has moved');
  assert(d[0].facing[1]*(south?1:-1)>.9,name+' should face State Street');
  // A visitor can stand in front of it.
  const X=d[0].x+d[0].facing[0]*1.6,Z=d[0].z+d[0].facing[1]*1.6;
  assert.notEqual(world.collide(X,Z,.32),'building',name+' is blocked');
  assert.equal(world.collide(d[0].x-d[0].facing[0]*.6,d[0].z-d[0].facing[1]*.6,.1),'building',name+' is not on its wall');
  assert(Math.abs(world.floor(X,Z)-d[0].y)<.5,name+' is off the sidewalk')
}
