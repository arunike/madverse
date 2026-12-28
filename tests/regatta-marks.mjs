// The marks must be removable without disposing any of the game's sky,
// water, or light resources. Verify the instanced scene with no GL context.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Player} from '../src/player.js';
import {decodeVisitors} from '../src/visitor-library.js';
import {SailingBoat} from '../src/sailing-boat.js';
import {rings} from '../src/ripples.js';
import {COURSES,Regatta} from '../src/regatta.js';
import {RegattaMarks} from '../src/regatta-marks.js';

const labels=[],pen={save(){},restore(){},scale(){},translate(){},fillRect(){},fillText(s){labels.push(s)}};
globalThis.document={createElement(type){
  assert.equal(type,'canvas');
  return {getContext(){return pen}}
}};
const water=[0,0,0];
for(let i=1;i<=rings.count;i++)for(let j=0;j<rings.segments;j++){
  const a=j*2*Math.PI/rings.segments,r=i*rings.step;
  water.push(r*Math.cos(a),0,r*Math.sin(a))
}
const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(water,3));
const scene=new T.Scene(),camera=new T.PerspectiveCamera();
scene.add(camera);
for(const course of COURSES){
  const run=new Regatta(course),compact=course===COURSES[1];
  const sun={value:new T.Vector3(0,1,0)},light={compact,u:{sun},last:'cached'};
  const state={...course.start},settings={reduce:false};
  const game={scene,camera,state,light,settings,time:12,weather:{water:{geometry}}};
  const anchor=run.next.left;
  camera.position.set(anchor.x-1.42,1.18,anchor.z);
  labels.length=0;
  const marks=new RegattaMarks(game,run);
  const {mesh,ring,flags,print}=marks;
  assert.deepEqual(scene.children,[camera,mesh,ring]);
  assert.equal(mesh.count,course.gates.length*2);
  assert.equal(mesh.count,ring.count);
  assert(mesh.layers.isEnabled(1)&&!ring.layers.isEnabled(1));
  assert.equal(mesh.material.uniforms.sun,sun);
  assert.equal(light.last,null);
  assert(print.isCanvasTexture);
  assert.deepEqual(labels.filter(s=>s!=='MENDOTA CUP'),[...'12345678']);
  assert(print.image.width<=(compact?576:1024));
  let triangles=0;
  for(const m of [mesh,ring]){
    assert(m.isInstancedMesh);
    const g=m.geometry;
    triangles+=m.count*g.index.count/3;
    assert(Math.max(...g.index.array)<g.attributes.position.count);
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
  }
  assert(triangles<=20000);
  const pose=new T.Matrix4(),p=new T.Vector3();
  function check(t){
    marks.update(t);
    for(let i=0;i<mesh.count;i++){
      const g=course.gates[i>>1],q=i%2?g.right:g.left;
      mesh.getMatrixAt(i,pose);
      p.setFromMatrixPosition(pose);
      assert(Math.abs(p.x-q.x)<.0001&&Math.abs(p.z-q.z)<.0001);
      assert(Math.abs(p.y)<.06&&Math.abs(pose.determinant()-1)<1e-5);
      assert(mesh.boundingSphere.containsPoint(p)&&ring.boundingSphere.containsPoint(p));
      assert.equal(flags.getX(i),i>>1);
      assert.equal(flags.getY(i),i%2?1:-1);
      assert(Number.isFinite(flags.getW(i)));
      assert(flags.getZ(i)>=0&&flags.getZ(i)<=1)
    }
  }
  check(12);
  assert(Number.isFinite(marks.surface.at(anchor.x,anchor.z)));
  assert.equal(flags.getZ(0),1);assert.equal(flags.getZ(2),0);
  const snapshot=mesh.instanceMatrix.array.slice();
  check(12.07);
  assert.notDeepEqual(snapshot,mesh.instanceMatrix.array);
  run.index++;
  check(12.2);
  assert(flags.getZ(0)>0&&flags.getZ(0)<1&&flags.getZ(2)>0&&flags.getZ(2)<1);
  check(12.8);
  assert.equal(flags.getZ(0),0);assert.equal(flags.getZ(2),1);
  // Sweep a dinghy right over a mark. Its body must slide clear, keep
  // the printed line fixed and gradually return to the same anchor.
  const initial={...anchor};
  let previous=anchor.x;
  state.x=anchor.x;state.yaw=0;
  for(let k=0;k<=160;k++){
    const along=4-.05*k;
    state.z=anchor.z+along;marks.update(13+k/60);
    mesh.getMatrixAt(0,pose);p.setFromMatrixPosition(pose);
    if(Math.abs(along)<1.8)assert(Math.abs(p.x-state.x)>1.45);
    assert(Math.abs(p.x-previous)<.08);
    previous=p.x
  }
  Object.assign(state,course.start);
  for(let i=0;i<6;i++)marks.update(16+i);
  assert.deepEqual(anchor,initial);
  check(22);
  run.finished=true;run.index=course.gates.length;
  settings.reduce=true;
  check(23);
  assert.equal(flags.getZ(mesh.count-1),1);
  snapshot.set(mesh.instanceMatrix.array);
  check(24.77);
  assert.deepEqual(snapshot,mesh.instanceMatrix.array);
  assert.equal(marks.clock.value,0);
  run.finished=false;run.invalid=true;
  marks.update(25);
  assert(!mesh.visible&&!ring.visible);
  const resources=[mesh,mesh.geometry,mesh.material,ring,ring.geometry,ring.material,print];
  const counts=resources.map(()=>0);
  resources.forEach((r,i)=>r.addEventListener('dispose',()=>counts[i]++));
  light.last='cached';
  marks.dispose();marks.dispose();marks.update(40);
  assert.deepEqual(scene.children,[camera]);
  assert.equal(light.last,null);
  assert(counts.every(n=>n===1));
  console.log({course:course.id,buoys:mesh.count,draws:2,triangles,disposed:counts.length})
}
delete globalThis.document;

// Check the opening sightline against the actual mast and sail. Test
// both the helm and a centered stern camera with room for the controls.
const bytes=gunzipSync(readFileSync(new URL('../public/world/visitors.gz',import.meta.url)));
const visitors=decodeVisitors(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
const boat=new SailingBoat(scene,{u:{},visitors,sun:new T.Vector3(.65,.6,.46).normalize()});
const cloth=boat.root.children.find(m=>m.geometry===boat.fabric.geometry);
const player=new Player({collideWater:()=>null,floor:()=>0},{mode:'sail'},{},()=>{});
const {sail,state}=player,ray=new T.Raycaster(),v=new T.Vector3();
for(const {start,gates} of COURSES)for(const chase of [false,true]){
  assert(player.relocate(start));
  Object.assign(sail,{chase,look:chase?-32*sail.chaseSide:0,right:.24,strip:.125,inset:.269,top:.105});
  if(chase)state.pitch=-14;
  boat.sync(state,sail,sail.time,{helm:!chase,air:sail.air});
  boat.root.updateMatrixWorld(true);
  cloth.geometry.computeBoundingSphere();
  for(const aspect of [16/9,390/844]){
    camera.aspect=aspect;player.camera(camera,false);
    for(const p of [gates[0].left,gates[0].right]){
      ray.set(camera.position,v.set(p.x,.8,p.z).sub(camera.position).normalize());
      assert.equal(ray.intersectObjects([boat.hull,boat.boom,cloth]).length,0);
      v.set(p.x,.8,p.z).project(camera);
      assert(Math.abs(v.x)<.95&&Math.abs(v.y)<.95&&v.z<1)
    }
  }
}
boat.dispose();
