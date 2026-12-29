// node tests/rec-courts.mjs — ground, loaded fixtures, sidewalks and directions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerHooks} from 'node:module';
import * as T from 'three';
import {Campus,closest,inPolygon} from '../src/geo.js';
import {Street} from '../src/street.js';
import {buildGround} from '../src/ground.js';
import {at,west,east,hoops,sand,witte,lights,markCourts,recTile} from '../src/rec-courts.js';
import {drawNet} from '../src/rec-fixtures.js';
import {fieldFixture} from '../src/lakeshore-fixtures.js';
import {Batch} from '../src/mesh.js';

const asset=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url)));
const pack=JSON.parse(asset('campus')),h=asset('height');
const peaks=lights.map(([x,z,height])=>pack.trees.findIndex(t=>t[0]===x&&t[1]===z&&t[2]===height));
const short={trees:[],areas:pack.areas.filter(a=>a[0]===7)};
markCourts(short);
assert(!short.coleSurfaces&&!short.wittePits);
const w=new Campus(pack,new Int16Array(h.buffer,h.byteOffset,h.length/2),asset('backdrop'));
const street=new Street(new T.Scene(),w,{u:{}});
const group=[...street.tiles.cells.values()].flat();
const areas=[...w.coleSurfaces,...w.eastCourts,w.wittePits];
assert.deepEqual(areas.map(a=>a[0]),[7,8,7,7,8]);
for(const a of areas){
  for(const item of group)if(item.kind==='car')assert(!inPolygon(a[1],item.x,item.z));
  for(const [u,v] of w.trees)assert(!inPolygon(a[1],u,v))
}
for(const site of [west,east,hoops,sand,witte]){
  for(let u=1-site.width*.5;u<site.width*.5-.51;u+=1.51){
    for(let v=1-site.depth*.5;v<site.depth*.5-.51;v+=1.43){
      const [p,q]=at(site,u,v);
      assert(!w.onLawn(p,q),'Grass through a court');
      for(const [dx,dz] of [[.5,0],[0,.5]])
        assert(Math.abs(w.floor(p+dx,q+dz)-w.floor(p,q))<.013,'Abrupt rise within a playing surface at '+[p,q,dx,dz])
    }
  }
}
for(const i of peaks){
  const t=w.trees[i];
  assert.equal(t.id,i);
  assert(t[2]<6&&t[2]>4);
  for(const [,width,,,p] of w.street.near(t[0],t[1],6))
    assert(closest(p,t[0],t[1]).dist>width/2+1.8)
}
for(let x=279;x<=317;x+=.25){
  const delta=w.floor(x,666)-w.floor(x,668);
  assert(Math.abs(delta)<.176,'Bump at the Witte fence')
}

const tiles=[];
for(let z=-256;z<=896;z+=128)for(let x=-1536;x<=512;x+=128)
  if(recTile(w,x,z))tiles.push([x,z]);
assert.deepEqual(tiles,[[-1280,-128],[-1152,-128],[-1280,0],[-1152,0],[256,512],[256,640]]);
const pen=new Proxy({},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))});
globalThis.document={createElement:()=>({getContext:()=>pen})};
for(const [x,z] of [...tiles,[-1408,0],[128,640]])for(let lod=0;lod<4;lod++){
  const mesh=buildGround(w,{u:{}},x,z,lod);
  assert.equal(!!mesh.material.defines.REC_COURTS,recTile(w,x,z));
  assert.equal(mesh.children.length,0);
  mesh.geometry.dispose();mesh.userData.dispose()
}
delete globalThis.document;

const near=o=>(o.x>=-1290&&o.x<=-1133&&o.z>=-28&&o.z<=51)||
  (o.x>=265&&o.x<=324&&o.z>=622&&o.z<668);
const fields=group.filter(o=>o.kind==='sports-field'&&near(o));
const nets=fields.filter(o=>o.model==='net');
assert.equal(nets.filter(o=>o.detail.tennis).length,9);
const baskets=group.filter(o=>o.kind==='basketball'&&near(o));
assert.equal(baskets.length,4);
for(const u of hoops.centres)for(const end of [-1,1]){
  const [x,z]=at(hoops,u,hoops.mid+end*hoops.post);
  const o=baskets.find(o=>Math.hypot(o.x-x,o.z-z)<.01);
  assert(o&&w.collide(x,z,.14));
  assert(Math.abs(o.y-w.floor(x,z))<.018);
  const [a,b]=at(hoops,u,hoops.mid+end*(hoops.post-1.52));
  assert(Math.hypot(o.x-1.52*Math.sin(o.a)-a,o.z+1.52*Math.cos(o.a)-b)<.005)
}
assert.equal(nets.filter(o=>!o.detail.tennis).length,6);
assert.equal(group.filter(o=>o.kind==='bench'&&o.color&&near(o)).length,4);
for(const [,,h,x,z] of lights){
  assert(fields.some(o=>o.x===x&&o.z===z&&o.detail.h===h));
  assert(w.collide(x,z,.219))
}
for(const o of nets)for(const t of [-1,0,1]){
  const u=t*o.detail.r;
  assert(w.collide(o.x+u*Math.cos(o.a),o.z+u*Math.sin(o.a),.219))
}
const tris=[];
for(let lod=0;lod<3;lod++){
  const m=new Batch(),wire=new Batch();
  for(const o of fields){
    m.at(o.x,o.y,o.z,o.a);
    if(o.model==='net')drawNet(m,w,o,lod,lod<2?wire:null);
    else fieldFixture(m,w,o,lod,!lod||lod===1&&o.detail?.finish==='iron'?wire:null)
  }
  for(const b of [m,wire]){
    assert([b.pos,b.uv,b.ns].every(a=>a.every(Number.isFinite)));
    assert(b.idx.every(i=>i>=0&&i<b.tile.length))
  }
  if(!lod)for(const freq of [-1,0,10,25])assert(wire.tile.includes(freq));
  if(lod===2)assert.equal(wire.idx.length,0);
  tris.push((m.idx.length+wire.idx.length)/3)
}
assert(tris[0]>tris[1]&&tris[1]>tris[2]);
for(const [x,z,u,v] of [
  [-1280.2,19.8,-1268.5,19.8],[-1192,21,-1182,21],[-1192,-11.37,-1182,-11.37],
  [-1181.1,50.1,-1181.1,-26],[-1263.2,53.28,-1201.21,53.68],
  [-1183.43,-7.01,-1161.1,-7.01],[-1182.17,10.95,-1176.32,11.01],
  [-1182.3,44.32,-1175,44.32],[-1181.48,52.85,-1133,53.14],
  [268,668.9,322.7,669.7],[324.06,667,325.1,622],[285,633,313,633],[293.2,627,293.2,646.14]
]){
  for(let i=0;i<=180;i++)assert.equal(w.collide(x+(u-x)*i/180,z+(v-z)*i/180,.76),null,'Path blocked at '+[x,z,i])
}

const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  return next(url,context)
}});
const {Atlas}=await import('../src/atlas.js');
hooks.deregister();
const atlas=Object.assign(Object.create(Atlas.prototype),{world:w});
let routes=0;
for(const [x,z,u,v,max] of [
  [-1286.4,19.83,-1267.21,14.36,30],[-1244.5,-8.27,-1226.89,16.34,55],
  [-1270.45,-6.87,-1181.3,39.74,150],[-1256.02,43.9,-1234.92,28.61,43],
  [-1181.08,11.05,-1157.31,19.16,46],[-1181.31,44.77,-1172.23,38.54,31],
  [-1181.41,44.18,-1141.76,18.48,86],[-1148.12,-13.9,-1156.75,31.55,113],
  [-1181.15,-11.82,-1144.53,-17,54],
  [296.34,657.31,305.5,669.6,100],[322.49,669.32,308.5,645.3,96]
]){
  for(const mode of ['walk','bike','recumbent'])for(const [a,b,c,d] of [[x,z,u,v],[u,v,x,z]]){
    const {path,distance}=atlas.routeTo({x:c,z:d},{x:a,z:b,mode});
    assert(path.length>=2&&distance<max,'Detour at '+[x,z,mode,distance]);
    const points=path.map(([x,z])=>({x,z}));
    for(let i=1;i<points.length;i++)assert(atlas.paths.clear(points[i-1],points[i]));
    routes++
  }
}
console.log('Rec courts',tiles.length,'tiles,',nets.length,'nets,',routes,'routes, triangles',tris);
