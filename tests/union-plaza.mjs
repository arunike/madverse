// node tests/union-plaza.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist} from '../src/geo.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {Player} from '../src/player.js';
import {Street} from '../src/street.js';
import {galleryY,gallery,runPoint,leftFlight,rightFlight,innerRail} from '../src/union-plaza.js';
import {STAIR,PAVING} from '../src/landmark-surfaces.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const raw=read('height'),w=new Campus(JSON.parse(read('campus')),
  new Int16Array(raw.buffer,raw.byteOffset,raw.length/2));
const b=w.buildings.find(o=>o[0]===153660065);
const streets=new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),u:{}});
const s={mode:'walk'},p=new Player(w,s,{step(){},ring(){}},()=>{});
// OSM way 295320003. Three tracks along the outdoor path to Dayton.
const centerline=[
  [-723.37,579.41],[-715.27,579.29],[-705.86,579.55],[-696.74,580.1],
  [-688.04,581.92],[-681.6,584],[-679.76,584.82],[-671.88,588.15],
  [-666.81,590.91],[-661.9,594.29],[-659.4,596.55],[-657.96,597.87],
  [-655.32,600.58],[-650.84,605.78],[-650.58,606.24],[-647.98,610.77],[-645.38,616.08],
  [-645.1,616.8],[-643.65,620.52],[-642.68,625.07],[-642.36,628.89],[-642.46,635.31],
  [-642.72,640.4],[-642.68,649.79]
];
assert(!w.onLawn(-682.15,586.32));
let peak=0,at;
for(let j=1;j<centerline.length;j++){
  const [x,z]=centerline[j-1],[u,v]=centerline[j];
  const len=dist(x,z,u,v),n=Math.ceil(len/.12);
  for(const off of [-.41,0,.41]){
    let last;
    for(let i=0;i<=n;i++){
      const a=x+(u-x)*i/n-(v-z)*off/len,d=z+(v-z)*i/n+(u-x)*off/len;
      const y=w.floor(a,d);
      assert(!w.collide(a,d,.35),'plaza lane '+[a,d]);
      assert(!w.onLawn(a,d),'unpaved '+[a,d]);
      if(i){
        const grade=Math.abs(y-last)*n/len;
        if(grade>peak){peak=grade;at=[a,d]}
      }
      last=y
    }
  }
}
assert(peak<.084,'steep spot on the outer route '+[at,peak]);

const ray=new T.Raycaster();
const m=new Batch();building(m,b,w,0);
const mesh=m.mesh(new T.MeshBasicMaterial());
function support(x,z,mat){
  const h=w.floor(x,z);
  ray.ray.origin.set(x,h+.135,z);ray.ray.direction.set(0,-1,0);
  const hit=ray.intersectObject(mesh,false)[0];
  assert(hit&&m.tile[hit.face.a]===mat,'missing tread '+[x,z]);
  assert(Math.abs(hit.point.y-h)<(mat===STAIR?.086:.002));
  assert(hit.point.y>w.altitude(x,z)+.002,'buried step '+[x,z]);
  ray.ray.direction.set(0,1,0);ray.far=2.91;
  assert(!ray.intersectObject(mesh,false).length,'low overhang '+[x,z]);
  ray.far=Infinity
}
for(let i=1;i<gallery.length;i++){
  const [x,z]=gallery[i-1],[u,v]=gallery[i];
  for(let t=.02;t<1;t+=.1){
    const a=x+(u-x)*t,d=z+(v-z)*t;
    assert.equal(w.collide(a,d,.08),'railing');
    for(const offset of [.51,1.55,2.62])if(!w.collide(a,d-offset,.27)){
      assert.equal(w.floor(a,d-offset),galleryY);
      support(a,d-offset,PAVING)
    }
  }
}
for(const f of [leftFlight,rightFlight]){
  const wall=innerRail(f);
  for(let i=1;i<=f.n;i++){
    const d=f.r*i/f.n;
    assert.equal(w.collide(...runPoint(f,0,d),.061),'railing');
    assert.equal(w.collide(...runPoint(f,wall,d),.061),'railing');
    for(const t of [.18,.49,.82]){
      const [x,z]=runPoint(f,t*wall,d-.017);
      assert(!w.collide(x,z,.34),'flight '+[x,z]);
      support(x,z,STAIR)
    }
  }
}

const stands=[...streets.tiles.near(-688,579,10)].filter(o=>o.covered&&o.kind==='bicycle_parking');
assert.equal(stands.length,3);
streets.update(-688,579,0,0);
let wheels=0;
for(const {x,z,y,wheels:rims} of stands){
  assert(rims.length>=2);
  wheels+=rims.length;
  assert.equal(y,w.altitude(x,z));
  assert.equal(w.floor(x,z),galleryY)
}
streets.contact.update(new Map([[0,{lod:0,items:stands}]]));
const pos=streets.contact.mesh.geometry.attributes.position;
assert.equal(pos.count,stands.length*3*17+wheels*4);
for(let i=0;i<pos.count;i++)
  assert(Math.abs(pos.getY(i)-w.altitude(pos.getX(i),pos.getZ(i))-.017)<.001);

const camera=new T.PerspectiveCamera();
for(const [x,z] of [[-699,576.21],[-689.3,576.34],[-678.4,580.24]]){
  p.relocate({x,z,pitch:0,yaw:180});
  assert(!w.collide(x,z,.25)&&p.jump());
  let max=0;
  for(let i=0;i<120;i++){
    p.tick(1/90);p.camera(camera,true);
    max=Math.max(max,camera.position.y)
  }
  ray.ray.direction.set(0,1,0);
  ray.ray.origin.set(x,w.floor(x,z)+.19,z);
  ray.far=max-ray.ray.origin.y+.075;
  assert.equal(ray.intersectObject(mesh,false).length,0);
  assert(!p.airborne);
  assert(Math.abs(s.foot-w.floor(x,z))<.001)
}

const R=rightFlight;
const legs=[
  ...centerline.slice(1).map(([x,z],i)=>[...centerline[i],x,z]),
  [-705.7,576.16,-697,576.4],
  [-697,576.4,-686.5,578.1],
  [-686.5,578.1,-677.8,581.03],
  [...runPoint(R,1.9,-1),...runPoint(R,1.9,7.1)]
];
let trips=0,maxStep=0;
for(const mode of ['walk','bike','recumbent'])for(const [x,z,X,Z] of legs){
  s.mode=mode;
  p.relocate({x,z,pitch:0,yaw:Math.atan2(X-x,z-Z)*180/Math.PI});
  for(const [a,c] of [[X,Z],[x,z]]){
    p.keys.add('KeyW');
    for(let i=0;i<2400&&dist(s.x,s.z,a,c)>.42;i++){
      const old=s.foot;
      p.tick(1/90);
      maxStep=Math.max(maxStep,Math.abs(old-s.foot));
      assert(!w.onLawn(s.x,s.z),'unpaved '+[s.x,s.z])
    }
    assert(dist(s.x,s.z,a,c)<.43,mode+' blocked '+[s.x,s.z,a,c]);
    p.stop();s.yaw+=180
  }
  trips++
}
assert(maxStep<.055,'abrupt step '+maxStep);
console.log({peak,trips,maxStep});
