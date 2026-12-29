// Run with node tests/educational-sciences.mjs. Exercise the actual player
// and street furniture as well as all three meshes at UW map stop 373.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist,inPolygon} from '../src/geo.js';
import {Drone} from '../src/drone.js';
import {Player} from '../src/player.js';
import {Street} from '../src/street.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {BUFF_BRICK,CUT_STONE,GLASS,IRON_SASH,LETTERS} from '../src/landmark-surfaces.js';
import {educationId,educationPiers,beds,lawnSign} from '../src/education-site.js';
import {TEACHING} from '../src/destinations.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const h=read('height'),w=new Campus(JSON.parse(read('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const b=w.buildings.find(b=>b[0]===educationId);
const stop=TEACHING.find(p=>p.osm===educationId);
assert.equal(stop.mapId,373);
assert.deepEqual([stop.x,stop.z,stop.yaw],[-290.54,605.47,1]);
assert(inPolygon(b[6],-259.33,558),'overhead slab retained');
const data=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
const points=data.buildings.find(row=>row[1]===educationId).at(-1);
assert.equal(points.length,108);
const s={mode:'walk'},player=new Player(w,s,{step(){},ring(){}},()=>{}),drone=new Drone(w,player);
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial(),cost=[];
for(let lod=0;lod<3;lod++){
  const m=new Batch();
  building(m,b,w,lod);
  cost.push(m.idx.length/3);
  assert(cost[lod]<=[5200,1090,610][lod],cost.join('/'));
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  const mesh=m.mesh(mat);
  function hit(x,y,z,dx,dy,dz){
    ray.ray.origin.set(x,y,z);
    ray.ray.direction.set(dx,dy,dz).normalize();
    const p=ray.intersectObject(mesh,false)[0];
    assert(p,'missing surface '+[x,y,z,dx,dy,dz]);
    return {tile:m.tile[p.face.a],x:p.point.x,y:p.point.y,z:p.point.z}
  }
  let sum=0;
  for(let i=0;i<points.length;i+=3){
    const [x,z,h]=points.slice(i,i+3),top=hit(x,67,z,0,-1,0).y;
    const error=Math.abs(top-b[3]-h);
    assert(error<.6,'roof '+[x,z,top,error]);
    sum+=error;
    assert(drone.lowest(x,z)>top+2.35,'flight clearance '+[x,z,top])
  }
  assert(sum/36<.135,'mean 3DEP error '+sum/36);
  // A tall uninterrupted brick shaft stands next to the paired windows.
  assert.equal(hit(-226,23,599,0,0,-1).tile,BUFF_BRICK);
  assert.equal(hit(-250.57,23,599,0,0,-1).tile,IRON_SASH);
  const doors=[
    [-290.02,603,0,-1],[-277.74,602,0,-1], // south lecture entrances
    [-265,576.66,-1,0],[-265,587.78,-1,0], // court entrances
    [-320,558.63,1,0],[-308.21,550,0,1],   // west and Johnson
    [-251.1,591.07,1,-1]                  // southwest tower corner
  ];
  for(const [x,z,u,v] of doors){
    const leaf=hit(x,b[3]+1.312,z,u,0,v);
    assert.equal(leaf.tile,lod?IRON_SASH:GLASS,'glazed door '+[x,z]);
    assert.equal(w.collide(leaf.x,leaf.z),'building')
  }
  if(lod===0){
    assert(m.tile.includes(LETTERS));
    const ceiling=hit(-259.33,7.24,558,0,1,0);
    assert.equal(ceiling.tile,CUT_STONE);
    assert(ceiling.y-w.floor(-259.33,558)>3.14);
    for(const [x,z] of educationPiers){
      assert.equal(w.collide(x,z),'wall');
      assert.equal(hit(x,w.floor(x,z)+1.34,z+1.24,0,0,-1).tile,BUFF_BRICK)
    }
  }
  mesh.geometry.dispose()
}

// Include the mapped trees, bike parking and tables when traversing the
// court. Near the tower, allow space for the swept width of a recumbent.
new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
assert(!w.collide(stop.x,stop.z,.82));
for(const [x,z] of [[-280,556],[-240,560],[-237,588],[-285,590],[-271,555.6]])
  assert.equal(w.collide(x,z),'building');
for(const [x,z] of beds){
  assert.equal(w.collide(x,z),'furniture');
  assert(!w.onLawn(x,z));
  assert(!w.collide(x,z-1.636,.721),'W Johnson sidewalk')
}
assert.equal(w.collide(...lawnSign.slice(0,2)),'wall');
const legs=[
  [-259.17,550.87,-259.59,580.4],
  [-267.01,571.64,-267.37,598.48],
  [-315.2,549.9,-210.1,551.76],
  [-320.8,551.92,-315.09,559.33],
  [-307.75,550.11,-307.89,552.48],
  [-251.36,603.12,-250.88,592.45],
  [-300,605.55,-269.16,605.48],
  [-259.38,569.62,-266.18,569.62]
];
// At the high end of the passage a full jump must still leave the
// camera below the underside of the slab. No raised landing is needed.
const camera=new T.PerspectiveCamera();
for(const [x,z] of [[-259.27,559.15],[-259.27,562.6],[-259.43,557.5]]){
  player.relocate({x,z,pitch:0,yaw:180});
  assert(player.jump());
  for(let i=0;i<120;i++){
    player.tick(1/90);
    player.camera(camera,true);
    assert(camera.position.y<b[3]+3.5,'underpass ceiling')
  }
  assert(!player.airborne);
  assert(Math.abs(s.foot-w.floor(x,z))<.001)
}
let maxStep=0,trips=0;
for(const mode of ['walk','bike','recumbent'])for(const [x,z,X,Z] of legs){
  s.mode=mode;
  player.relocate({x,z,pitch:0,yaw:Math.atan2(X-x,z-Z)*180/Math.PI});
  for(const [a,c] of [[X,Z],[x,z]]){
    player.keys.add('KeyW');
    for(let i=0;i<4300&&dist(s.x,s.z,a,c)>.423;i++){
      const old=s.foot;
      player.tick(1/90);
      maxStep=Math.max(maxStep,Math.abs(old-s.foot));
      assert(!w.onLawn(s.x,s.z),'pavement missing '+[s.x,s.z])
    }
    assert(dist(s.x,s.z,a,c)<.43,mode+' blocked '+[s.x,s.z,a,c]);
    player.stop();
    s.yaw+=180
  }
  trips++
}
assert(maxStep<.042,'grade discontinuity '+maxStep);
console.log({cost,trips,maxStep});
