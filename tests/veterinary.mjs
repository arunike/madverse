// node tests/veterinary.mjs. Probe the actual three LOD meshes and drive
// the grade changes in both directions with street furniture present.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus,dist,inPolygon} from '../src/geo.js';
import {Player} from '../src/player.js';
import {Drone} from '../src/drone.js';
import {Street} from '../src/street.js';
import {Batch} from '../src/mesh.js';
import {building} from '../src/architecture.js';
import {GLASS,IRON_SASH,STAIR,LETTERS,TERRACOTTA} from '../src/landmark-surfaces.js';
import {TEACHING} from '../src/destinations.js';
import {vetNorth,hospital,hospitalTrees,emergency,galleryPosts,galleryX} from '../src/veterinary-site.js';

const read=k=>gunzipSync(readFileSync(new URL('../public/world/'+k+'.gz',import.meta.url)));
const h=read('height'),data=JSON.parse(read('campus'));
const original=data.trees.map(t=>t.slice());
const w=new Campus(data,new Int16Array(h.buffer,h.byteOffset,h.length/2));
const b=w.buildings.find(b=>b[0]===vetNorth),stop=TEACHING.find(p=>p.osm===vetNorth);
assert.equal(stop.mapId,721);
assert.equal(stop.x,-1733.6);
assert.equal(stop.z,145.04);
assert.equal(stop.yaw,86.2);
assert(inPolygon(b[6],-1724.6,81)&&!inPolygon(b.groundRings,-1724.6,81));
assert(inPolygon(b.groundRings,-1700,115),'ground floor below roof garden');
const s={mode:'walk'},player=new Player(w,s,{step(){},ring(){}},()=>{}),drone=new Drone(w,player);
const ray=new T.Raycaster(),mat=new T.MeshBasicMaterial(),cost=[];
for(let lod=0;lod<3;lod++){
  const m=new Batch();
  building(m,b,w,lod);
  cost.push(m.idx.length/3);
  assert(cost[lod]<=[8130,1464,860][lod],cost.join('/'));
  assert.deepEqual(m.point(0,0,0),[0,0,0]);
  const mesh=m.mesh(mat);
  function hit(x,y,z,dx=0,dy=0,dz=1){
    ray.set(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz));
    const p=ray.intersectObject(mesh,false)[0];
    assert(p,'missing surface '+[x,y,z,dx,dy,dz]);
    return {tile:m.tile[p.face.a],x:p.point.x,y:p.point.y,z:p.point.z}
  }
  const near=(n,expected,eps=.03)=>assert(Math.abs(n-expected)<eps,n+' vs '+expected);
  // West lobby and emergency room, then the southeast entrance under
  // the garage bridge. Test inside each door leaf, away from its frame.
  for(const [x,z,y,u,dir] of [[-1727,hospital[1]+.38,2.01,hospital[0],1],
    [-1726,81.18,2.52,-1723.25,1],[-1649,144.18,2.35,-1653.25,-1]]){
    const leaf=hit(x,y+1.347,z,dir,0,0);
    assert.equal(leaf.tile,lod?IRON_SASH:GLASS);
    near(leaf.x,u,.094);
    assert.equal(w.collide(u+.1*dir,z),'building')
  }
  assert.equal(hit(-1666.72,10,70).tile,IRON_SASH);
  assert.equal(hit(-1718.6,6.67,70).tile,TERRACOTTA);
  for(const [x,z,top] of [[-1666,100,21.87],[-1695,143,17.29],[-1721,142,12.31],
    [-1700.2,107.2,7.19],[-1638.35,144.59,12.6],[-1655.14,163.2,12.5]]){
    const roof=hit(x,60,z,0,-1,0).y;
    near(roof,top,.07);
    assert(drone.lowest(x,z)>=roof+2.399,'drone clipping '+[x,z]);
    assert(drone.lowest(x,z)<roof+3.4,'low wings blocked '+[x,z])
  }
  for(const [x,z] of [[-1638.35,144.59],[-1655.14,163.2]]){
    const ground=w.floor(x,z),below=hit(x,ground+1.8,z,0,1,0).y;
    assert(below-ground>4.4&&below-ground<5.7,'bridge clearance '+[x,z,below-ground])
  }
  if(!lod){
    assert(m.tile.includes(LETTERS));
    const {edge,center,north,start,top,base,run}=emergency;
    for(let i=0;i<4;i++){
      const x=edge+(i+.5)*run/4,step=hit(x,4.45,center,0,-1,0);
      assert.equal(step.tile,STAIR);
      near(step.y,base+(i+1)*(top-base)/4);
      near(w.floor(x,center),step.y,.092)
    }
    for(let z=start+.1;z<north;z+=.22)
      near(hit(-1724.6,4,z,0,-1,0).y,w.floor(-1724.6,z));
    const mid=(north+start)/2;
    for(const x of [edge-.05,emergency.door+.05])
      near(hit(x,4,mid,0,-1,0).y,(base+top)/2+.12);
    for(const z of galleryPosts)assert.equal(w.collide(galleryX(z),z,.09),'wall')
  }
  mesh.geometry.dispose()
}

const sample=original.filter(t=>t[0]>=-1736&&t[0]<-1650&&t[1]>=64&&t[1]<176);
const species=sample.map(t=>t[3]);
hospitalTrees(sample);
const once=structuredClone(sample);
hospitalTrees(sample);
assert.deepEqual(sample,once);
assert.deepEqual(sample.map(t=>t[3]),species);
assert.equal(sample.filter(t=>t[0]===-1721.8&&t[1]===158.6).length,1);

new Street(new T.Scene(),w,{solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{}});
assert(!w.collide(stop.x,stop.z,.82));
const legs=[
  [-1736,145.25,-1724.03,144.4],
  [-1736,81.57,-1723.25,81.57],
  [-1723.91,64,-1723.91,81.57],
  [-1645,94.8,-1652.9,94.8],
  [-1641.7,145,-1653.3,145],
  [-1654.7,176.95,-1654.7,152.57],
];
let maxStep=0,trips=0;
for(const mode of ['walk','bike','recumbent'])for(const [x,z,X,Z] of legs){
  s.mode=mode;
  player.relocate({x,z,pitch:0,yaw:Math.atan2(X-x,z-Z)*180/Math.PI});
  for(const [a,c] of [[X,Z],[x,z]]){
    player.keys.add('KeyW');
    for(let i=0;i<1320&&dist(s.x,s.z,a,c)>.423;i++){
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
assert(maxStep<.041);

// Existing footways and the service drive, including the turning
// loop. Check the wider swept path of a vehicle through the underpass.
function path(points,r){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],len=dist(x,z,X,Z);
    for(let j=0;j<=len;j+=.164){
      const a=x+(X-x)*j/len,c=z+(Z-z)*j/len;
      assert(!w.collide(a,c,r),'obstruction '+[a,c]);
      assert(!w.onLawn(a,c),'lawn '+[a,c])
    }
  }
}
path([[-1729.55,66.16],[-1727.11,76.19],[-1728.22,112.67],[-1728.34,149.64],[-1728.94,171.92]],.41);
path([[-1723.43,64.16],[-1638.2,65.1]],.41);
path([[-1647.61,65.17],[-1648.42,150]],.41);
path([[-1697,154.1],[-1654.7,154.1]],.41);
path([[-1638.2,65.1],[-1638.4,151]],1.11);
path([[-1740.45,68.16],[-1738.3,143.07],[-1738.63,147.45],[-1740.69,151.83],
  [-1736.66,154.33],[-1734.18,157.67],[-1734.67,163.85],[-1738.39,167.19]],1.11);
console.log({cost,trips,maxStep});
