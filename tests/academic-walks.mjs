// Called from district-geometry.mjs with the decoded campus.
import assert from 'node:assert/strict';
import {academicWalks} from '../src/academic-walks.js';
import {academicDoors} from '../src/directory-doors.js';
import {buildings} from '../src/teaching-data.js';

export function checkAcademicWalks(w){
  // Tie each check to the real arrival and the rendered doorway. A
  // collision can mask a grass gap in onLawn, so check both.
  function route(mapId,...via){
    const site=buildings.find(row=>row[0]===mapId);
    const [x,z,wall]=academicDoors[site[2]];
    const ring=w.buildingsGrid.get(x,z).find(b=>b[0]===site[2])[6][0];
    const i=2*wall,j=(i||ring.length)-2;
    const a=Math.atan2(ring[j+1]-ring[i+1],ring[j]-ring[i]);
    const path=[site.slice(13,15),...via];
    path.push([x-.56*Math.sin(a),z+.56*Math.cos(a)]);
    assert(w.roadway(...path[0]),'missing sidewalk '+site[3]);
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i];
      const n=Math.ceil(Math.hypot(u-x,v-z)/.12);
      let h=w.floor(x,z);
      for(let k=0;k<=n;k++){
        const X=x+(u-x)*k/n,Z=z+(v-z)*k/n,y=w.floor(X,Z);
        assert(!w.collide(X,Z,.37)&&!w.onLawn(X,Z)&&Math.abs(h-y)<.05,
          site[3]+' approach at '+[X,Z]);
        h=y
      }
    }
  }

  for(const id of [342,344,353,373,376,392,419,426,454,464,538,549,618,703])route(id);
  // Both Bock paths around the tree bed, and the connector between
  // the two walks south of 1910 Linden.
  for(const x of [-910,-902.2])route(355,[x,215.65],[x,221.91],[-906.16,222.35]);
  route(538,[-1465.48,155.85],[-1460.24,155.83],[-1459.64,152.18]);
  // The second Educational Sciences door also has a paved connection.
  for(let d=.59;d<7.1;d+=.095){
    const x=-278.14-.01736*d,z=598.47+d;
    assert(!w.collide(x,z,.37)&&!w.onLawn(x,z),'second south approach at '+[x,z])
  }
  for(const [x,z] of [[-285,599.7],[-274,599.78],[-855.56,878.04],
    [-906.18,219.1],[-1462.8,151.9],[-1520,69.85]]){
    assert(w.onLawn(x,z),'planted area lost at '+[x,z])
  }

  // A clipped study pack can lack an outline or its street layer.
  const reject=()=>assert.fail('orphaned academic apron');
  const pack={...w,roadway:w.roadway.bind(w)};
  academicWalks({...pack,buildingsGrid:{get:()=>[]}},reject);
  academicWalks({...pack,bounds:[-913,213,-904,226]},reject);
  academicWalks({...w,roadway:()=>undefined},reject)
}
