// Run from district-geometry to share the real campus and all three meshes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {DistantShadow} from '../src/distant-shadow.js';
import {Drone} from '../src/drone.js';
import {BUFF_BRICK,ENAMEL,IRON_SASH,GLASS,PAINTED_SASH,LOUVRES,STAIR} from '../src/landmark-surfaces.js';
import {rennebohmId,galleryPillars,point,post,step,garden,pier,rampPoint} from '../src/rennebohm-site.js';

export function checkRennebohm(w,levels){
  const b=w.buildings.find(b=>b[0]===rennebohmId);
  const data=JSON.parse(readFileSync(new URL('../scripts/campus-buildings.json',import.meta.url)));
  const probes=data.buildings.find(row=>row[1]===rennebohmId).at(-1);
  assert.equal(probes.length,72*3);
  assert.equal(levels.length,3);
  const flight=new Drone(w),ray=new T.Raycaster();
  const shadowMap=new DistantShadow({buildingsGrid:{near:()=>[b]},treesGrid:{near:()=>[]}},{});
  shadowMap.rebuild(b.x,b.z,new T.Vector3(1,1,1),null);
  const shadow=shadowMap.scene.children[0];
  assert(shadow.geometry.index.count/3<206);
  function hit(m,x,y,z,dx,dy,dz){
    ray.ray.origin.set(x,y,z);
    ray.ray.direction.set(dx,dy,dz).normalize();
    const h=ray.intersectObject(m,false)[0];
    assert(h,'Rennebohm open surface '+[x,y,z,dx,dy,dz]);
    return {tile:m.geometry.attributes.tile.getX(h.face.a),depth:h.distance,...h.point}
  }
  const top=(m,x,z)=>hit(m,x,56,z,0,-1,0).y;
  for(const [lod,m] of levels.entries()){
    assert(m.geometry.index.count/3<=[4482,231,194][lod]);
    let total=0;
    for(let i=0;i<probes.length;i+=3){
      const [x,z,h]=probes.slice(i,i+3),height=top(m,x,z);
      const e=Math.abs(height-b[3]-h);
      assert(e<1.52,'Rennebohm roof '+[lod,x,z,e]);
      assert(flight.lowest(x,z)>height+2.39,'roof clearance '+[lod,x,z]);
      total+=e
    }
    assert(total/72<(lod?.27:.18),'roof error '+[lod,total/72]);
    // The far cascade used to cast a 12 m shadow over the whole site.
    for(const [x,z,lo,hi] of [[-2331,-162,36.8,37.25],[-2295,-144,36.8,37.25],
      [-2304,-162,36.8,37.25],[-2340,-180,12,12.25]]){
      for(const mesh of [shadow,m]){
        const h=top(mesh,x,z);
        assert(h>lo&&h<hi,'shadow silhouette '+[lod,x,z,h])
      }
    }
    for(const z of [-129.99,-127.11,-125.09]){
      const joint=hit(m,-2344.5,8,z,1,0,0);
      assert(joint.x> -2342.58&&joint.x< -2342.45,'skywalk butt joint');
      assert.equal(joint.tile,ENAMEL);
      assert(Math.abs(top(m,-2342.4,z)-12.12)<.006,'absolute height at gallery return')
    }
    const base=hit(m,-2345,4.71,-151,1,0,0),window=hit(m,-2345,8.67,-151,1,0,0);
    assert.equal(base.tile,BUFF_BRICK);
    assert([IRON_SASH,PAINTED_SASH,ENAMEL].includes(window.tile));
    assert(base.x-window.x>1.4&&base.x-window.x<1.92,'gallery projection');
    if(lod){
      const tile=m.geometry.attributes.tile,uv=m.geometry.attributes.uv;
      assert.equal(Array.from(tile.array).filter((t,i)=>t===140&&uv.getX(i)===24&&uv.getY(i)===1).length,4)
    }else{
      // Four courses of 24 genuinely recessed openings above the columns.
      const [x,z]=point(0,0),[X,Z]=point(0,-1);
      for(let j=0;j<4;j++)for(let k=0;k<24;k++){
        const [u,v]=point(76.746*(k+.5)/24,1);
        const pane=hit(m,u,19.11+j*4.846,v,X-x,0,Z-z);
        assert.equal(pane.tile,PAINTED_SASH);
        assert(Math.abs(pane.depth-1.243)<.001)
      }
      const [u,v]=point(4.06,.6);
      assert.equal(hit(m,u,13.18,v,X-x,0,Z-z).tile,LOUVRES);
      assert.equal(hit(m,-2295.72,5.51,-117.19,-.04,0,-1).tile,GLASS);
      // Posts sit on the masonry coping and meet the projecting eave.
      for(const u of [2.68,8.82,14.26]){
        const [x,z]=rampPoint(.143,u);
        assert(Math.abs(hit(m,x,10,z,0,-1,0).y-8.234)<.001);
        assert(Math.abs(hit(m,x,10,z,0,1,0).y-12.654)<.001)
      }
      // Both runs reach the service door with no discontinuity in eye height.
      for(let i=0;i<=91;i++){
        const [x,z]=rampPoint(1.114,.59+i/10);
        const stair=hit(m,x,6.2,z,0,-1,0);
        assert([STAIR,ENAMEL].includes(stair.tile));
        assert(Math.abs(w.floor(x,z)-stair.y)<.089,'service tread '+[i,stair.y,w.floor(x,z)])
      }
    }
    m.geometry.dispose()
  }
  shadow.geometry.dispose();

  const walk=(...path)=>{
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[X,Z]=path[j],n=Math.ceil(Math.hypot(X-x,Z-z)*9);
      let last=w.floor(x,z);
      for(let k=0;k<=n;k++){
        const u=x+(X-x)*k/n,v=z+(Z-z)*k/n,y=w.floor(u,v);
        assert(!w.collide(u,v,.43),'Rennebohm clearance '+[u,v]);
        assert(!w.onLawn(u,v),'unpaved approach '+[u,v]);
        assert(Math.abs(y-last)<.068,'step or route discontinuity '+[u,v,y,last]);
        last=y
      }
    }
  };
  // Directory approach, plaza, and north and south directions on the
  // mapped footway. The crossing beyond the abutment is a separate site.
  const door=[-2296.17,-118.93],entry=[-2295.84,-112.25];
  walk([-2314.8,-107.9],[-2307.6,-110],[-2300.3,-111.2],entry,door);
  walk([-2286.4,-112.4],[-2291.1,-111.6],entry,door);
  walk([-2315.3,-114.42],[-2311.64,-117.53],[-2300.12,-118.18],door);
  walk([-2344.32,-195.8],[-2344.35,-165.4],[-2344.48,-133.2]);
  walk([-2344.48,-133.2],[-2344.32,-174],[-2344.32,-195.5]);
  walk([-2344.3,-133.12],[-2341.57,-133.12]);
  walk(point(6,-2),point(-.8,-2),[-2331.58,-199.17]);
  walk(rampPoint(1.11,11),rampPoint(1.11,.55));
  assert.equal(w.collide(-2296.2,-119.48,.25),'building');
  for(const p of [...galleryPillars,pier,garden,point(post+7*step,-1.1),rampPoint(2.18,3)])
    assert.equal(w.collide(...p,.13),'wall')
}
