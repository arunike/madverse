// Reuse district-geometry's campus instance. Compare the actual three
// mesh levels against the 28 classified 2017 3DEP samples at UW 1299.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {Drone} from '../src/drone.js';
import {point,angle,entry,row,posts,heightsId} from '../src/district-heights-site.js';

export function checkHeights(w,levels){
  const b=w.buildings.find(b=>b[0]===heightsId);
  const sample=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
  const probes=sample.buildings.find(r=>r[1]===heightsId).at(-1);
  assert.equal(probes.length,84);
  const ray=new T.Raycaster(),flight=new Drone(w),base=b[3];
  for(let lod=0;lod<3;lod++){
    const mesh=levels[lod];
    assert(mesh.geometry.index.count<=[4300,1290,735][lod]*3);
    const down=(x,z)=>{
      ray.ray.origin.set(x,base+20,z);ray.ray.direction.set(0,-1,0);
      return ray.intersectObject(mesh,false)[0]?.point.y-base
    };
    let total=0;
    for(let i=0;i<probes.length;i+=3){
      const [x,z,h]=probes.slice(i,i+3),error=Math.abs(down(x,z)-h);
      assert(error<.67,'roof error '+[lod,x,z,error]);
      total+=error
    }
    assert(total/28<.247,'mean roof error '+total/28);
    for(const [u,v,lo,hi] of [[entry,17,6.2,6.6],[14.7,-18.1,10.4,10.9],
      [47.31,-16.8,11,11.6],[32.66,-55.55,3.28,3.87],[51.23,-47.42,2.48,3.33]]){
      const [x,z]=point(u,v),top=down(x,z);
      assert(top>lo&&top<hi,'height '+[u,v,top,lod]);
      assert(flight.lowest(x,z)>base+top+2.39,'drone clearance '+[u,v,lod])
    }
    const [x,z]=point(entry,24);
    ray.ray.origin.set(x,base+1.63,z);
    ray.ray.direction.set(Math.sin(angle),0,-Math.cos(angle));
    const door=ray.intersectObject(mesh,false)[0];
    assert(door&&door.distance>11.67&&door.distance<12.3,'entrance hidden');
    for(const x of posts){
      const [X,Z]=point(x,24);
      ray.ray.origin.set(X,base+1.63,Z);
      const pillar=ray.intersectObject(mesh,false)[0];
      assert(pillar&&Math.abs(pillar.distance-(24-row-.36))<.04,'unmatched pier')
    }
    mesh.geometry.dispose()
  }
  // Follow each OSM route, then check both edges of the 1.8 m
  // frontage sidewalk under the canopy and the walk up to the doors.
  const clear=(x,z)=>assert(!w.collide(x,z,.385),'path blocked '+[x,z]);
  const paths=[
    [[-4.04,19.17],[2.23,18.87],[24.97,18.54],[43.83,19.16],[60.29,19.36]],
    [[-4.04,19.17],[-4.11,-8.66],[-1.71,-9.9],[-2.15,-27.27],[-10.63,-24.6]],
    [[43.83,19.16],[59.98,11.44],[72.6,1.4],[83.46,-11.68]]
  ];
  for(const path of paths)for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[U,V]=path[i],n=Math.ceil(Math.hypot(U-u,V-v)*4);
    for(let j=0;j<=n;j++)clear(...point(u+j*(U-u)/n,v+j*(V-v)/n))
  }
  for(let u=31;u<=46;u+=.25){
    const v=u<43.83?18.54+(u-24.97)*.62/18.86:19.16+(u-43.83)*.2/16.46;
    clear(...point(u,v-.9));clear(...point(u,v+.9))
  }
  for(const x of posts)assert.equal(w.collide(...point(x,row),.13),'wall');
  for(const u of [entry-1,entry,entry+1]){
    for(let v=12.3;v<20;v+=.195){
      const p=point(u,v);clear(...p);
      assert(!w.onLawn(...p),'apron');
      assert(Math.abs(w.floor(...p)-base)<.16,'threshold grade')
    }
    assert.equal(w.collide(...point(u,11.837),.126),'building')
  }
  assert.equal(w.collide(...point(17.411,-51),.15),'railing');
  clear(...point(17.8,-39.37));
  clear(...point(42.11,-51.4));
  clear(...point(42.11,-44.47));
  clear(...point(44.18,-43.66))
}
