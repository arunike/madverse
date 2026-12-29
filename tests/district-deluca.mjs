// The double flight faces Babcock. The lower five steps wrap the
// corner while the upper five end at the ramp's retaining wall.
import assert from 'node:assert/strict';
import * as T from 'three';
import {inPolygon} from '../src/geo.js';
import {Drone} from '../src/drone.js';
import {academicDoors} from '../src/directory-doors.js';
import {GLASS,IRON_SASH,STAIR,PAVING} from '../src/landmark-surfaces.js';
import {terrace} from '../src/deluca-east.js';
import {labId,axis,labPoint,delucaGround} from '../src/deluca-site.js';

export function checkDeluca(w,levels){
  assert.deepEqual(academicDoors[labId],[-1009,323.15,17]);
  const clear=p=>assert(!w.collide(...p,.39)&&!w.onLawn(...p),'blocked path '+p);
  const close=(v,gap=.006)=>assert(Math.abs(v)<gap,'height mismatch '+v);
  // The highest piers extend past the drone body's 0.9 m radius.
  // Check the actual facade outside the packed flat roof as well.
  const flight=new Drone(w);
  for(const a of [2.016,7.163])for(const d of [1.03,1.4])
    assert(flight.lowest(...labPoint(a,d))>35.19,'unprotected stone pier');
  const right=Math.atan2(3.2,6.3),u=Math.cos(right),v=Math.sin(right);
  const east=(a,d)=>[-952.75+a*u-d*v,347.4+a*v+d*u];
  for(const a of [-2.574,2.574])assert(flight.lowest(...east(a,1.412))>35.19);
  const ray=new T.Raycaster();
  for(const [lod,mesh] of levels.entries()){
    assert(mesh.geometry.index.count<=[6550,504,320][lod]*3);
    const hit=([x,z],y,dx=0,dz=0)=>{
      ray.ray.origin.set(x,y,z);ray.ray.direction.set(dx,dx||dz?0:-1,dz);
      const h=ray.intersectObject(mesh,false)[0];
      assert(h,'gap '+[x,z,lod]);return [h,mesh.geometry.attributes.tile.getX(h.face.a)]
    };
    // The west wall has seven single bays. Each of the seven pairs
    // along the south wall has two upper and two lower windows.
    const windowAt=(x,z,a,s)=>{
      const u=Math.cos(a),v=Math.sin(a);
      for(const height of [11.83,24.04]){
        const [h,tile]=hit([x+u*s-v*2,z+v*s+u*2],height,v,-u);
        assert.equal(tile,IRON_SASH);
        close(h.distance-1.924,.045)
      }
    };
    for(let i=0;i<7;i++){
      windowAt(-1017.8,292.2,Math.atan2(29,-.1),2.76+(i+.5)*23.48/7);
      for(const d of [-.749,.749])
        windowAt(-1006.1,328.1,Math.atan2(20.4,48.8),3.04+(i+.5)*46.812/7+d)
    }
    // Cast from the landing between the handrails toward each door.
    for(const a of [4.12,5.08]){
      const [door,tile]=hit(labPoint(a,2.58),11.4,Math.sin(axis),-Math.cos(axis));
      close(door.distance-2.413,.081);
      if(!lod)assert.equal(tile,GLASS)
    }
    for(const a of [-.48,.48]){
      const [door,tile]=hit(east(a,2.58),11.4,v,-u);
      close(door.distance-2.409,.045);
      assert.equal(tile,lod?IRON_SASH:GLASS)
    }
    for(const p of [east(0,1.4),terrace(56.55,2.88),[-948.71,353.4],[-944.2,353.44],[-938.71,353.4],
      labPoint(4.59,1.78),labPoint(4.59,6.05),[-1021.51,322.81],[-1014.47,322.92],
      [-1021.38,294],[-1021.47,302.83],[-1021.5,319.64]]){
      const [h,tile]=hit(p,10.26);
      assert.equal(tile,PAVING);
      close(h.point.y-w.floor(...p));
      assert(w.altitude(...p)<h.point.y)
    }
    if(!lod){
      const tread=(p,y)=>{
        const [h,tile]=hit(p,10.3);
        assert.equal(tile,STAIR);
        close(h.point.y-y);close(w.floor(...p)-y);
        assert(w.altitude(...p)<y-.01,'terrain above tread '+p)
      };
      for(let i=1;i<4;i++)for(const a of [52.37,56.55,59.754]){
        tread(terrace(a,.65+(i-.5)*.34),9.72-i*.139);
        tread(terrace(a,3.62+(i-.5)*.34),9.164-i*.139)
      }
      // At the east return, the three treads also run north.
      // Keep the two-metre survey grid below the raised bed.
      for(let i=1;i<4;i++)tread([-950.05+(i-.5)*.34,355.71],9.164-i*.139);
      for(let a=3;a<49.84;a+=.455)for(const d of [.226,1.84,3.04,4.79])
        assert(w.altitude(...terrace(a,d))<9.609,'terrain through raised bed');
      for(let i=1;i<5;i++){
        for(const a of [1.61,4.59,8.21]){
          tread(labPoint(a,3.6+i*.32),9.72-i*.148);
          tread(labPoint(a,6.69+i*.32),8.98-i*.148)
        }
        tread([-1017.075-i*.32,326.17],8.98-i*.148)
      }
    }
    mesh.geometry.dispose()
  }
  // Both sides of the ramp, across the top, the three stair aisles,
  // and the exposed west return, with a bicycle's clearance.
  const traverse=(points,grade)=>{
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i];
      const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/.107);
      if(d<1e-6)continue;
      let y=w.floor(x,z);
      for(let j=0;j<=n;j++){
        const p=[x+(X-x)*j/n,z+(Z-z)*j/n];
        clear(p);const Y=w.floor(...p);
        close(y-Y,grade*d/n);y=Y
      }
    }
  };
  for(const a of [1.61,4.59,8.19])
    traverse([labPoint(a,10.35),labPoint(a,2.21),labPoint(4.59,2.21),labPoint(4.59,.57)],.467);
  traverse([[-1023.82,326.78],[-1019.64,326.22],[-1016.33,326.22],labPoint(1.54,5.94)],.467);
  for(const dx of [-.628,0,.628])
    traverse([[-1031.5,290.4],[-1021.4+dx,290.6],[-1021.5+dx,322.8],
      [-1014.5,322.9],labPoint(4.59,2.1),labPoint(4.59,.57)],.106);
  traverse([[-1025.8,324.8],[-1024,326.8],[-1022,328.4],[-1009.1,334.3]],.139);
  for(const p of [labPoint(3.07,4),labPoint(6.83,7),[-1022.76,308],[-1020.19,308],[-1016,325.03]])
    assert.equal(w.collide(...p,.13),'railing');
  assert.equal(w.collide(...labPoint(9.73,7.7),.12),'wall');
  assert.equal(w.collide(...labPoint(2.01,.776),.12),'wall');
  clear([-1011,324]);
  assert(w.onLawn(-1026,307),'west garden covered');
  // Cross the eastern flights and approach the same door from the
  // paved path at the foot of the ramp, including the turn at its head.
  const door=east(0,.716);
  traverse([terrace(56.55,7.61),door],.417);
  traverse([[-938.1,375.8],[-937.1,371.9],[-936.1,369],[-936,367.4]],.057);
  for(const offset of [-1.75,0,1.75]){
    const lane=[[-1011.7,340],[-937.1,371.9]];
    traverse(lane.map(([x,z])=>[x-.3932*offset,z+.9195*offset]),.033)
  }
  for(const d of [-.59,0,.59])
    traverse([[-936,367.4],[-936,353.46+d],[-948.79,353.46+d],[-948.79,350.53],
      [-951.83,350.48],door],.104);
  traverse([[-947,358.55],[-947,355.968],[-950.612,355.966],terrace(59.91,2.542)],.422);
  // The two-metre survey previously spread the retaining wall across
  // the sidewalk. Check all three tracks and the crossfall too.
  const walk=[[-1009.1,334.3],[-962.8,353.9],[-936,367.4]];
  for(const d of [-1,0,1])traverse(walk.map(([x,z])=>[x-.386*d,z+.923*d]),.06);
  for(let i=0;i<79;i++)traverse([terrace(i,6.96),terrace(i,7.96)],.084);
  for(const d of [5.74,8.31])traverse([terrace(2.94,d),terrace(49.87,d)],.087);
  for(const p of [terrace(54.371,2.32),[-946,352.1],[-942,355.18]])
    assert.equal(w.collide(...p,.08),'railing');
  assert.equal(w.collide(...terrace(29,5.08),.12),'wall');
  assert.equal(w.collide(...east(2.574,.861),.12),'wall');
  assert(!w.trees.some(t=>t[0]===-951&&t[1]===349));
  // County orthophoto well centres, with room for the difference
  // between the pit and its trunk. Check the walk on both sides.
  for(const a of [7.32,13.31,19.52,25.77,31.77,37.76,43.82]){
    const [x,z]=terrace(a,8.98);
    const found=w.treesGrid.get(x,z).filter(t=>Math.hypot(t[0]-x,t[1]-z)<.46);
    assert.equal(found.length,1,'expected one Babcock tree at '+a);
    const [tree]=found;
    assert.equal(w.trees[tree.id],tree);
    assert(!tree[3]&&!tree.shore&&tree[2]>=4&&tree[2]<=6);
    assert.equal(w.collide(tree[0],tree[1],.12),'tree');
    const wells=w.areasGrid.get(x,z).filter(([type,p])=>type===5&&inPolygon(p,x,z));
    assert.equal(wells.length,1,'missing Babcock well near '+a);
    assert(w.onLawn(...terrace(a-.34,8.82)),'Babcock tree pit covered at '+a);
    for(const side of [-1,1])clear(terrace(a+1.15*side,8.82))
  }
  clear(east(.981,1.651));
  // Unrelated fragments of the world pack must not acquire this apron.
  const unexpected=()=>assert.fail('incomplete DeLuca pack');
  delucaGround({bounds:w.bounds,buildings:[]},unexpected,unexpected);
  delucaGround({bounds:[-1012,320,0,550],buildings:w.buildings},unexpected,unexpected)
}
