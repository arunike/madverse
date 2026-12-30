// Run via tests/district-geometry.mjs so the world is decoded just once.
import assert from 'node:assert/strict';
import * as T from 'three';
import {contains} from '../src/geo.js';
import {Drone} from '../src/drone.js';
import {GLASS,CUT_STONE,PAINTED_SASH,STAIR,PAVING,ENAMEL,BRONZE} from '../src/landmark-surfaces.js';
import {medicalId,angle,at,flights,bow,rails,medicalGround} from '../src/medical-center-site.js';

export function checkMedicalCenter(w,levels,walk){
  const drone=new Drone(w),ray=new T.Raycaster();
  assert.equal(levels.length,3);
  const C=Math.cos(angle),S=Math.sin(angle);
  for(const [lod,model] of levels.entries()){
    const {geometry:g}=model;
    // Stay below the 8,500 triangle partition threshold for b-5_2.
    assert(g.index.count/3<=[4772,700,560][lod],'UW 429 triangle cost');
    function hit(x,y,z,i,j,k){
      ray.ray.origin.set(x,y,z);
      ray.ray.direction.set(i,j,k);
      const h=ray.intersectObject(model,false)[0];
      assert(h,'missing UW 429 surface '+[lod,x,y,z]);
      return {tile:g.attributes.tile.getX(h.face.a),y:h.point.y,d:h.distance}
    }
    function front(u,y,d=4){
      const [x,z]=at(u,d);
      return hit(x,y,z,S,0,-C)
    }
    for(const s of [-1,1]){
      const door=front(s*.334,11.846);
      assert(door.d>3.54&&door.d<3.914,'glazed entrance');
      if(lod)continue;
      assert.equal(door.tile,GLASS);
      assert.equal(front(s*1.397,12.134).tile,CUT_STONE);
      assert.equal(front(s*2.582,12.413).tile,BRONZE);
      for(const u of [4.48,7.47,11.14,14.79,18.56,22.19]){
        assert.equal(front(s*u,12.45).tile,PAINTED_SASH,'limestone wing '+s*u)
      }
    }
    // The projecting pavilion and the two southern towers keep their
    // stepped roof plates at distance. Check the actual flight bounds.
    for(const [x,z,min] of [[-639,346,41],[-570,346,41],[-602,335,37],[-601,356,15.88]]){
      const {y}=hit(x,51,z,0,-1,0);
      assert(y>min&&drone.lowest(x,z)>y+2.39,'UW 429 roof '+[x,z,lod])
    }
    if(lod===2){
      assert(g.attributes.tile.array.every(t=>t>=0&&(t<16||t>=100)),'heavy distant material')
    }
    if(!lod){
      for(const [x,y] of [[-639.3,36.89],[-568.81,36.89],[-602.438,26.689]]){
        const view=hit(x,y,361,0,0,-1);
        assert.equal(view.tile,PAINTED_SASH,'pavilion or tower window '+x)
      }
      for(const s of [-1,1]){
        const glass=hit(-601.61,36.81,s<0?344.78:345.75,s,0,0);
        assert.equal(glass.tile,PAINTED_SASH,'tower court face '+s)
      }
      const parapet=hit(-602.438,36.13,361,0,0,-1);
      assert(![GLASS,PAINTED_SASH,137].includes(parapet.tile),'windows in parapet');
      for(const [x,z,h] of [[-612,342,6.8],[-603,342,6.7],[-594,342,6.7],[-603,351,6.7],[-594,351,6.6]]){
        const {y}=hit(x,51,z,0,-1,0);
        assert(Math.abs(y-9.48-h)<.13,'USGS lower wing '+[x,z])
      }
      const tread=(u,d,tile,y)=>{
        const [x,z]=at(u,d);
        const surface=hit(x,y+.101,z,0,-1,0);
        assert.equal(surface.tile,tile,'tread or landing '+[u,d]);
        assert(Math.abs(surface.y-y)<.008&&Math.abs(w.floor(x,z)-y)<.079,'footfall '+[u,d]);
        assert(w.altitude(x,z)<y-.001,'terrain above step');
        assert(!w.onLawn(x,z),'grass on stairs')
      };
      for(const s of [-1,1])tread(s*10.5,8.3,PAVING,10.174);
      for(const [j,[l,r,h,b,n]] of flights.entries()){
        const offsets=j===1||j===2?[1.14,4.47]:[1.14];
        for(const u of offsets)for(let k=1;k<n;k++)for(const s of [-1,1])
          tread(s*u,l-bow(j,u)+(r-l)*(k-.5)/(n-1),STAIR,h-(h-b)*k/n);
        for(const u of rails){
          const d=(l+r)*.5-bow(j,Math.abs(u)),[x,z]=at(u,d);
          assert.equal(w.collide(x,z,.219),'railing');
          const rail=hit(x,12,z,0,-1,0);
          assert.equal(rail.tile,ENAMEL);
          assert(Math.abs(rail.y-w.floor(x,z)-.957)<.073)
        }
      }
    }
    g.dispose()
  }
  // The directory stop is shared by Medical Sciences Center and
  // Bardeen. Leave the separate Medical Sciences entrance at Linden.
  for(const p of [[-601.4,366.89],[-541.59,218.95]])assert(!w.collide(...p,.413));
  for(const s of [-1,1]){
    // The mapped beds used to send bushes up through the outer treads.
    for(const bed of w.gardensGrid.get(...at(0,16))){
      for(const d of [14,15,16,17,18])
        assert(!contains(bed,...at(s*5.43,d)),'shrubbery on bowed step')
    }
    walk(.413,at(s*1.18,32.06),at(s*1.18,7.25),at(0,5.16),at(0,.63));
    walk(.413,at(0,5.16),at(s*23.86,5.16));
    let h=w.floor(...at(0,5.16));
    for(let u=.1;u<23;u+=.1){
      const p=at(u*s,5.16),y=w.floor(...p);
      assert(!w.onLawn(...p)&&Math.abs(y-h)<.015,'side approach '+p);
      h=y
    }
    assert.equal(w.collide(...at(s*8.6,11.37),.219),'wall');
    assert.equal(w.collide(...at(s*3.18,22.45),.219),'wall')
  }
  const fail=()=>assert.fail('UW 429 outside available survey');
  medicalGround({buildingsGrid:w.buildingsGrid,bounds:[-610,358,-590,382]},fail,fail);
  medicalGround({buildingsGrid:{get:()=>[]},bounds:w.bounds},fail,fail);
  assert(w.buildings.some(b=>b[0]===medicalId))
}
