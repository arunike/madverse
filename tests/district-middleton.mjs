// Run through tests/district-geometry.mjs so all districts share one
// world and the same worker-compatible builder and triangle budgets.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Raycaster} from 'three';
import {Drone} from '../src/drone.js';
import {resolveDestination} from '../src/destinations.js';
import {GLASS,IRON_SASH,GRANITE,BUFF_BRICK} from '../src/landmark-surfaces.js';
import {middletonId,entrance,lobby,supports,rack,benches} from '../src/district-middleton-site.js';

export function checkMiddleton(w,levels){
  const b=w.buildings.find(b=>b[0]===middletonId),base=b[3];
  const data=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
  const probes=data.buildings.find(r=>r[1]===middletonId).at(-1);
  assert.equal(probes.length,45);
  assert.equal(levels.length,3);
  const ray=new Raycaster(),flight=new Drone(w);
  const stop=resolveDestination('uw-434');
  assert.equal(stop.approach,'South entrance');
  assert.equal(stop.x,entrance[0]);
  assert.equal(stop.yaw,0);
  assert(Math.abs(stop.z-262.7)<.05);
  for(const [lod,mesh] of levels.entries()){
    const cast=(x,y,z,dx,dy,dz)=>{
      ray.ray.origin.set(x,y,z);ray.ray.direction.set(dx,dy,dz);
      const hit=ray.intersectObject(mesh,false)[0];
      assert(hit,'Middleton missing surface '+[lod,x,y,z,dx,dy,dz]);
      return {tile:mesh.geometry.attributes.tile.getX(hit.face.a),point:hit.point}
    };
    assert(mesh.geometry.index.count<=[3500,620,325][lod]*3);
    let error=0;
    for(let i=0;i<probes.length;i+=3){
      const [x,z,h]=probes.slice(i,i+3);
      const top=cast(x,base+18,z,0,-1,0).point.y;
      assert(top<flight.lowest(x,z)-2.35);
      error+=Math.abs(top-base-h)
    }
    assert(error/15<.074,'Middleton roof mean '+error/15);
    for(const [z,d,glass] of [[stop.z,-1,lobby.south],[228.7,1,lobby.north]]){
      const hit=cast(stop.x+.39,base+1.62,z,0,0,d);
      assert.equal(hit.tile,lod?IRON_SASH:GLASS);
      assert(Math.abs(hit.point.z-glass)<.12,'arcade door hidden');
      for(let i=0;i<15;i++){
        const x=-686.46+i*2.68;
        for(const y of [4.32,5.66,8,9.34]){
          const pane=cast(x,base+y,z,0,0,d);
          assert.equal(pane.tile,IRON_SASH,'office glass '+[x,y,z,lod]);
          if(!lod)assert(Math.abs(pane.point.z-(d===1?233.207:258.693))<.01)
        }
      }
    }
    for(const [x,z] of supports){
      const hit=cast(x,base+1.61,z+1.04,0,0,-1);
      assert.equal(hit.tile,GRANITE);
      assert(Math.abs(hit.point.z-z-.58)<.05,'pier footprint')
    }
    const garden=cast(-658,12.52,262,0,0,-1);
    assert.equal(garden.tile,BUFF_BRICK);
    assert(Math.abs(garden.point.z-259.3)<.01);
    const soffit=cast(-683.04,base+1.62,257,0,1,0);
    assert(Math.abs(soffit.point.y-base-2.84)<.01);
    mesh.geometry.dispose()
  }
  const clear=(x,z)=>{
    assert.equal(w.collide(x,z,.41),null,'Middleton arcade '+[x,z]);
    assert(!w.onLawn(x,z),'grass '+[x,z])
  };
  // Approach along the mapped campus paths. Both ends of the west
  // arcade are open at grade. The main concrete beams stay overhead.
  const lanes=[
    [[-697.25,262.7],[-678,262.7],[-678.2,276.5]],
    [[-690,228.7],[-647,229]],
    [[-697.85,217.4],[-643.5,218.1]],
    [[stop.x,stop.z],[stop.x,256.3],[-686.49,256.3],
      [-686.49,235.2],[-650.28,235.2]],
    [[stop.x,228.7],[stop.x,235.71]]
  ];
  for(const path of lanes)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,z]=path[i],n=Math.ceil(Math.hypot(x-a,z-b)/.12);
    for(let j=0;j<=n;j++)clear(a+(x-a)*j/n,b+(z-b)*j/n)
  }
  for(const [x,z] of supports){
    assert.equal(w.collide(x,z,.06),'wall');
    for(const dx of [-.742,.742])for(const dz of [-.742,.742])
      assert(Math.abs(w.floor(x+dx,z+dz)-base)<.055,'pier base');
  }
  for(const x of benches)assert.equal(w.collide(x,220,.06),'furniture');
  assert.equal(w.collide(rack.x,rack.z,.06),'furniture');
  for(const dx of [-.92,0,.92])for(let z=256.12;z<=262.71;z+=.092){
    clear(stop.x+dx,z);
    assert(Math.abs(w.floor(stop.x+dx,z)-base)<.17,'south landing grade')
  }
  assert.equal(w.collide(stop.x,lobby.south,.12),'building');
  assert.equal(w.collide(-675.58,261,.06),'wall');
  assert(w.floor(-670,262)<base-2.4,'sunken planting filled');
  assert.equal(w.collide(-665,260,.21),null);
  assert.equal(w.collide(-665.15,264.62,.13),'tree')
}
