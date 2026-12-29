// Run via district-geometry so the campus and its models are built once.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {DistantShadow} from '../src/distant-shadow.js';
import {Drone} from '../src/drone.js';
import {angle,bed,bins,door,nielsenId,pier,point} from '../src/district-nielsen-site.js';
import {BUFF_BRICK,CUT_STONE,GLASS,LETTERS,LOUVRES,PAVING} from '../src/landmark-surfaces.js';

export function checkNielsen(w,levels){
  const b=w.buildings.find(b=>b[0]===nielsenId);
  const data=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
  const sample=data.buildings.find(r=>r[1]===nielsenId).at(-1);
  assert.equal(sample.length,3*125);
  assert.equal(levels.length,3);
  const flight=new Drone(w),ray=new T.Raycaster();
  // The far shadow previously used one flat roof that projected dark
  // stars onto the folded roofs when looking down from above 60 m.
  const shadowMap=new DistantShadow({buildingsGrid:{near:()=>[b]},treesGrid:{near:()=>[]}},{});
  shadowMap.rebuild(b.x,b.z,new T.Vector3(1,1,1),null);
  assert.equal(shadowMap.scene.children.length,1);
  const shadow=shadowMap.scene.children[0];
  assert(shadow.geometry.index.count/3<=210);
  for(const [lod,m] of levels.entries()){
    const {tile}=m.geometry.attributes;
    assert(m.geometry.index.count/3<=[3244,405,282][lod]);
    const peak=(x,z)=>{
      ray.ray.origin.set(x,34,z);
      ray.ray.direction.set(0,-1,0);
      const hit=ray.intersectObject(m,false)[0];
      assert(hit?.face.normal.y>.8,'roof plane '+[lod,x,z]);
      const far=ray.intersectObject(shadow,false)[0];
      assert(far&&Math.abs(hit.point.y-far.point.y)<.03,'shadow silhouette '+[lod,x,z]);
      assert(flight.lowest(x,z)>hit.point.y+2.39,'drone clearance '+[lod,x,z]);
      return hit.point.y-b[3]
    };
    let total=0;
    for(let i=0;i<sample.length;i+=3){
      const [x,z,h]=sample.slice(i,i+3),e=Math.abs(peak(x,z)-h);
      assert(e<.42,'Nielsen roof '+[lod,x,z,e]);
      total+=e
    }
    assert(total/125<.12,'2017 roof samples');
    for(const u of [-41,0,41])for(const v of [-79,-39]){
      assert(peak(...point(u,v))>12.9,'hall ridge');
      assert(peak(...point(u+18,v+18))<7.36,'low corner')
    }
    for(const u of [-20.5,20.1])assert(peak(...point(u,-5))>9.98,'wing ridge');
    assert(peak(...point(0,-6))<5.62,'lower lobby');
    const front=(u,y,v=14)=>{
      const [x,z]=point(u,v);
      ray.ray.origin.set(x,b[3]+y,z);
      ray.ray.direction.set(Math.sin(angle),0,-Math.cos(angle));
      const hit=ray.intersectObject(m,false)[0];
      assert(hit,'entrance sightline '+[lod,u,y]);
      return {v:v-hit.distance,tile:tile.getX(hit.face.a)}
    };
    for(const d of [-1,1]){
      // Looking across the recessed entry from a low side angle
      // must hit the inset wall just inside the opposite jamb.
      const [x,z]=point(d*3.8,1.51),[a,c]=point(-d*5.53,door);
      ray.ray.origin.set(x,b[3]+1.42,z);
      ray.ray.direction.set(a-x,0,c-z).normalize();
      const side=ray.intersectObject(m,false)[0];
      assert(side&&Math.abs(side.distance-Math.hypot(a-x,c-z))<.12,'jamb seam '+[lod,d]);
      const support=front(d*pier,1.42);
      assert(support.tile===CUT_STONE&&Math.abs(support.v-.08)<.02);
      const end=front(d*15.55,2.25);
      assert(end.tile===BUFF_BRICK&&Math.abs(end.v-5.72)<.05);
      for(const x of [d*.49,d*1.393,d*3.14]){
        const hit=front(x,1.47);
        assert(Math.abs(hit.v-door)<.22,'recessed threshold');
        if(!lod)assert.equal(hit.tile,GLASS)
      }
    }
    if(!lod){
      assert.equal(front(.18,5.053).tile,LETTERS,'stadium inscription');
      for(const [u,v,finish] of [[-2.04,10.21,LOUVRES],[1.38,8.12,LOUVRES],[-1.03,13.86,PAVING]]){
        const [x,z]=point(u+.08,v+.074);
        ray.ray.origin.set(x,3,z);
        ray.ray.direction.set(0,-1,0);
        const hit=ray.intersectObject(m,false)[0];
        assert.equal(tile.getX(hit.face.a),finish);
        const gap=hit.point.y-w.floor(x,z);
        assert(gap>.004&&gap<.024,'flush pavement detail')
      }
    }
    m.geometry.dispose()
  }
  shadow.geometry.dispose();
  // From Marsh Lane to all three openings. Follow the crossing,
  // not a straight cut through the eastern planting island.
  const walk=(...path)=>{
    for(let k=1;k<path.length;k++){
      const [x,z]=path[k-1],[X,Z]=path[k],n=Math.ceil(Math.hypot(X-x,Z-z)*8);
      let last=w.floor(x,z);
      for(let i=0;i<=n;i++){
        const u=x+(X-x)*i/n,v=z+(Z-z)*i/n,y=w.floor(u,v);
        assert(!w.collide(u,v,.413),'Nielsen approach '+[u,v]);
        assert(!w.onLawn(u,v),'paved approach '+[u,v]);
        assert(Math.abs(y-last)<.031,'approach grade '+[u,v]);
        last=y
      }
    }
  };
  walk([-2506.5,-229.1],[-2466.3,-229.3],[-2430.8,-228.2],[-2425.7,-228.1]);
  walk([-2489.7,-195.3],[-2486.8,-199.9],[-2484,-206.3],[-2480.6,-211.4],
    [-2475.3,-216.3],[-2471.7,-219.5],[-2468.8,-221.7],[-2466.31,-229.28],
    [-2466.46,-239.53],point(-.26,door+.52));
  for(const u of [-4,-1.18,1.18,3.74]){
    walk(point(u,15.62),point(u,door+.52));
    assert.equal(w.collide(...point(u,door+.05),.2),'building')
  }
  for(const d of [-1,1]){
    walk(point(d*10,8.87),point(d*32.78,8.87));
    for(const [x,z] of [[pier,-.21],[17.56,bed.front-.12]])
      assert.equal(w.collide(...point(d*x,z),.12),'wall')
  }
  for(const u of bins)assert.equal(w.collide(...point(u,5.45),.12),'furniture');
  assert(w.onLawn(...point(6.5,13.97)),'east planting island')
}
