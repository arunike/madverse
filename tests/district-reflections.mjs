// node tests/district-reflections.mjs
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Campus} from '../src/geo.js';
import {facadeGrid,reflectionGrid,reflectionMap} from '../src/landmark-reflections.js';

const {W,H,S,ox,oz}=reflectionMap;
const file=n=>gunzipSync(readFileSync(new URL('../public/world/'+n+'.gz',import.meta.url)));
const h=file('height'),w=new Campus(JSON.parse(file('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const [x0,z0,x1,z1]=w.bounds;
assert(w.east&&ox+W*S>w.east.east+70);
assert(ox<=x0&&oz<=z0&&ox+W*S>x1&&oz+H*S>z1);
assert.equal(S,6);
assert(Number.isInteger((ox+1728)/S)&&Number.isInteger((oz+432)/S));

const tree=reflectionGrid(w),wall=facadeGrid(w);
const bytes=tree.image.data.byteLength+wall.image.data.byteLength;
assert(bytes<4.6*1024*1024);
assert.equal(tree.type,T.HalfFloatType);
assert.equal(wall.type,T.UnsignedByteType);
for(const t of [tree,wall]){
  assert.deepEqual([t.image.width,t.image.height],[W,H]);
  assert.equal(t.minFilter,T.NearestFilter);
  assert.equal(t.generateMipmaps,false)
}
const read=T.DataUtils.fromHalfFloat;
const old=(x,z)=>x>=-1728&&z>=-432&&x<576&&z<1296;
const trees=[0,0],walls=[0,0];
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=ox+(i+.5)*S,z=oz+(j+.5)*S,k=(j*W+i)*4;
  const ix=+!old(x,z),p=tree.image.data;
  if(wall.image.data[k+3])walls[ix]++;
  if(!p[k+3])continue;
  trees[ix]++;
  const X=x+read(p[k]),Z=z+read(p[k+2]),y=read(p[k+1]),h=read(p[k+3]);
  // Half-float rounds a 15 m offset by less than 8 mm. Check the
  // actual indexed trunk, base and signed height in each covered cell.
  assert(w.treesGrid.get(X,Z).some(([a,b,t,e])=>
    Math.abs(X-a)<.008&&Math.abs(Z-b)<.008&&
    Math.abs(y-w.altitude(a,b))<.032&&Math.abs(h-(e?-t:t))<.016),
    'bad reflected tree '+[X,Z,y,h])
}
for(const count of [trees,walls])assert(count[0]>1000&&count[1]>1000);
const sites=[[-2433,-60],[-2760,45],[-2985,-1230],[-2466,-235],[-857,243],[606,520],[869,240]];
for(const [x,z] of sites){
  const col=Math.floor((x-ox)/S),row=Math.floor((z-oz)/S);
  let leaf=0,building=0;
  for(let i=col-8;i<=col+8;i++)for(let j=row-8;j<=row+8;j++){
    const n=4*(i+j*W)+3;
    if(tree.image.data[n])leaf++;
    if(wall.image.data[n])building++
  }
  assert(leaf&&building,'missing reflected scenery at '+[x,z,leaf,building])
}

// At the corner (-17, 13), check the nearest segment, the first
// segment on ties, wrapping around zero, signed plane offsets in 5 cm
// units, eave heights, material and rejection beyond the search radius.
function probeWall(line){
  const b=[123,null,null,5,17,null,[line],'brick'];
  const t=facadeGrid({buildings:[b]});
  return (x,z)=>{
    const k=4*(Math.floor((z-oz)/S)*W+Math.floor((x-ox)/S));
    return Array.from(t.image.data.subarray(k,k+4))
  }
}
const sample=probeWall([-38,-9,-17,-9,-17,13,-38,13]);
assert.deepEqual(sample(-15,3),[128,168,21,44]);
assert.deepEqual(sample(-21,15),[192,168,21,44]);
assert.deepEqual(sample(-15,15),[128,168,21,44]);
assert.deepEqual(sample(-9,15),[0,0,0,0]);
assert.deepEqual(sample(-21,3),[128,48,21,44]);
assert.deepEqual(sample(-27,-3),[0,0,0,0]);
assert.deepEqual(sample(-39,9),[0,148,21,44]);
console.log({trees,walls,bytes});
