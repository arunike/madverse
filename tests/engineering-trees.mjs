// Verify the five roof-edge corrections before and after adding furniture.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist,closest} from '../src/geo.js';
import {Street} from '../src/street.js';
import {ecbTrees} from '../src/ecb-site.js';
const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height'),data=JSON.parse(read('campus'));
const source=data.trees.map(t=>t.slice());
const snapshot=structuredClone(source);
ecbTrees(snapshot);
const moved=snapshot.flatMap((t,i)=>source[i].some((v,j)=>v!==t[j])?[i]:[]);
assert.equal(moved.length,5);
const restored=structuredClone(snapshot);
ecbTrees(restored);
assert.deepEqual(restored,snapshot);
const w=new Campus(data,new Int16Array(raw.buffer,raw.byteOffset,raw.length/2));
new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
for(const id of moved){
  const t=w.trees[id],[x,z,h,conifer]=t;
  assert.equal(t.id,id);
  assert.deepEqual(t.slice(),snapshot[id]);
  assert(!conifer&&h>6&&h<7.4);
  assert(x> -1052.7&&x< -1052&&z>458&&z<495);
  assert(w.treesGrid.get(x,z).includes(t));
  assert.equal(w.collide(x,z,.28),'tree');
  const [oldX,oldZ]=source[id];
  assert(!w.collide(oldX,oldZ,.385));
  assert(!w.onLawn(oldX,oldZ));
  assert(!w.roadway(x,z));
  for(const u of w.trees)if(t!==u)assert(dist(x,z,u[0],u[1])>5,'crowded tree bed');
  for(const o of w.buildingsGrid.get(x,z))assert(closest(o[6][0],x,z,true).dist>2.95,'too close to wall');
  for(const r of w.street.get(x,z))assert(closest(r[4],x,z).dist>r[1]*.5+1.82,'near street')
}
for(let z=429;z<506;z+=.2){
  const x=-1062.92-.015*(z-429);
  assert(!w.onLawn(x,z)&&!w.collide(x,z,.37),'loading court blocked at '+[x,z])
}
console.log('Engineering Drive planting strip,',moved.length,'retained tree IDs');
