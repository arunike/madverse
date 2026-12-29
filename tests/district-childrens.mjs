// Reuse district-geometry's world and assembled batches. The two levels
// on Highland must stay separate and the drop-off must stay walkable.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {closest} from '../src/geo.js';
import {Drone} from '../src/drone.js';
import {GLASS} from '../src/landmark-surfaces.js';
import {childrensId,hub,polar,posts,canopyPosts,receptacle} from '../src/childrens-site.js';

export function checkChildrens(w,medical){
  const data=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
  const ray=new T.Raycaster(),flight=new Drone(w);
  const above=(mesh,x,z,y=88)=>{
    ray.ray.origin.set(x,y,z);
    ray.ray.direction.set(0,-1,0);
    return ray.intersectObject(mesh,false)[0]?.point.y
  };
  for(const [id,count,limit,worst] of [[childrensId,46,.33,2.1],[870590652,21,.105,.251]]){
    const points=data.buildings.find(row=>row[1]===id).at(-1);
    const b=w.buildings.find(row=>row[0]===id);
    assert.equal(points.length,count*3);
    assert.equal(medical.get(id).length,3);
    for(const [lod,mesh] of medical.get(id).entries()){
      let total=0;
      for(let i=0;i<points.length;i+=3){
        const [x,z,y]=points.slice(i,i+3);
        const h=above(mesh,x,z),error=Math.abs(h-b[3]-y);
        assert(error<worst,'Highland roof '+[id,lod,x,z,error]);
        assert(flight.lowest(x,z)>h+2.39,'Highland drone '+[id,lod,x,z,h]);
        total+=error
      }
      assert(total/count<limit,'3DEP mean error '+[id,lod,total/count]);
      if(id!==childrensId)continue;
      for(const angle of [-65,-31,7]){
        const edge=r=>above(mesh,...polar(angle,r),24.4);
        assert(Math.abs(edge(8.11)-21.4)<.091,'inside rim '+[lod,angle]);
        assert(Math.abs(edge(15.8)-23.28)<.104,'outside rim '+[lod,angle])
      }
      if(lod)continue;
      for(const h of [.29,.89,1.51]){
        ray.ray.origin.set(-2734.52,16.06+h,73.94);
        ray.ray.direction.set(7.77,0,-4.84).normalize();
        const hit=ray.intersectObject(mesh,false)[0];
        assert(Math.abs(hit.distance-9.274)<.041,'hospital lobby sightline');
        assert.equal(mesh.geometry.getAttribute('tile').getX(hit.face.a),GLASS)
      }
    }
  }

  for(const p of [...posts,receptacle,...canopyPosts,hub]){
    const [x,z]=p;
    assert(w.collide(x,z,.16),'missing support or curb guard '+p);
    assert(!w.onLawn(x,z));
    for(const road of w.street.near(x,z,8)){
      const gap=closest(road[4],x,z).dist-road[1]/2;
      assert(gap>(p===hub?2.45:.66),'entrance lane '+[x,z,gap])
    }
  }
  for(const p of [[-2756,67.01],[-2753,62],[-2757.19,48],[-2752.81,22.74]])
    assert.equal(w.collide(...p,.26),'wall','retaining wall '+p);

  // Vehicle and pedestrian centrelines plus the arcade passage, upper
  // barrier, lower crossing, and both sides of the covered drop-off.
  const routes=[
    [-2749.65,84.3,-2747.4,74.4],
    [-2747.4,74.4,-2743,67.9],
    [-2743,67.9,-2744.4,52.4],
    [-2744.4,52.4,-2743.9,22.37],
    [-2770,16.86,-2747.1,17.6],
    [-2758.4,22.8,-2760.8,59.3],
    [-2760.8,59.3,-2761.8,74.8],
    [-2755.07,18.17,-2755.07,65.25],
    [-2734.52,73.94,-2727.62,69.64],
    [-2733.8,83.26,-2733.8,73.5]
  ];
  for(const [x,z,X,Z] of routes){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.125);
    let last=w.floor(x,z);
    for(let i=0;i<=n;i++){
      const u=x+(X-x)*i/n,v=z+(Z-z)*i/n,y=w.floor(u,v);
      assert(!w.collide(u,v,.417),'Highland approach '+[u,v]);
      assert(!w.onLawn(u,v),'Highland paving '+[u,v]);
      assert(Math.abs(y-last)<.053,'Highland grade '+[u,v,y-last]);
      last=y
    }
  }
  assert(w.floor(-2744,22.31)-w.floor(-2747,17.61)>5.4);
  assert(w.floor(-2750,60)-w.floor(-2755,60)>6.5)
}
