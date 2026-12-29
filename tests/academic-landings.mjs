import assert from 'node:assert/strict';
import {gradeLandings} from '../src/academic-landings.js';

// Read both horizontal faces of the real stone step. The top and bottom
// must straddle the terrain. A collision-only height test misses holes at
// the low jamb and ground clipping through the high end of the sill.
export function checkLanding(w,id,front,m){
  const [x,z,a,len,t]=front,c=Math.cos(a),s=Math.sin(a);
  const half=Math.min(1.64,t-.55,len-t-.55)+.47;
  const {pos,ns}=m;
  let top,bottom;
  for(let i=0;i<pos.length;i+=3){
    const dx=pos[i]-x,dz=pos[i+2]-z;
    if(Math.abs(c*dx+s*dz-half)>.002||Math.abs(c*dz-s*dx-.765)>.002)continue;
    if(ns[i+1]>.999)top=pos[i+1];
    if(ns[i+1]<-.999)bottom=pos[i+1]
  }
  assert(top>bottom,'missing landing '+id);
  for(const step of [2,4]){
    const test=(X,Z)=>{
      const u=Math.floor(X/step)*step,v=Math.floor(Z/step)*step;
      const f=(X-u)/step,g=(Z-v)/step;
      const h=w.altitude(u+step,v),k=w.altitude(u,v+step);
      const y=f+g<=1?w.altitude(u,v)*(1-f-g)+h*f+k*g:
        w.altitude(u+step,v+step)*(f+g-1)+h*(1-g)+k*(1-f);
      assert(y<top-.003&&y>bottom+.003,'sill '+[id,X,Z,step,bottom,y,top]);
    };
    const local=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
    const p=[local(-half,0),local(half,0),local(half,.765),local(-half,.765)];
    // Every extremum is a corner, a grid vertex, or an intersection
    // between a slab edge and a triangle edge (x, z or x+z constant).
    for(let i=0;i<4;i++){
      const [X,Z]=p[i],[U,V]=p[(i+1)%4];
      test(X,Z);
      for(const [r,b] of [[X,U],[Z,V],[X+Z,U+V]]){
        const start=Math.floor(Math.min(r,b)/step)*step+step;
        for(let j=start;j<Math.max(r,b);j+=step){
          const h=(j-r)/(b-r);
          test(X+h*(U-X),Z+h*(V-Z))
        }
      }
    }
    for(let X=Math.ceil((x-3)/step)*step;X<=x+3;X+=step)
      for(let Z=Math.ceil((z-3)/step)*step;Z<=z+3;Z+=step){
        const u=(X-x)*c+(Z-z)*s,v=(Z-z)*c-(X-x)*s;
        if(Math.abs(u)<=half&&v>=0&&v<=.765)test(X,Z)
      }
  }
}

export function checkLandings(w){
  // Paved routes and the approach lanes around the centre. Averages
  // hide short grade spikes where adjacent survey triangles meet.
  for(const [x,z,X,Z,limit] of [
    [-492.92,238.71,-486.47,238.78,.082], // Sterling Hall
    [-2221.11,260.34,-2227.55,260.30,.082], // Forest Products
    [-428.30,86.60,-427.29,80.24,.082], // Sewell Social Sciences
    [-1193.44,90.40,-1199.87,88.96,.082] // Animal Science
  ]){
    const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/.08);
    for(const side of [-.9,-.45,0,.45,.9]){
      let y;
      for(let i=0;i<=n;i++){
        const a=x+(X-x)*i/n-(Z-z)*side/d,b=z+(Z-z)*i/n+(X-x)*side/d;
        const h=w.floor(a,b);
        if(i)assert(Math.abs(h-y)<limit*d/n,'steep entrance '+[a,b,(h-y)*n/d]);
        if(!side)assert(!w.collide(a,b,.35),'blocked approach '+[a,b]);
        y=h
      }
    }
  }
  const fail=()=>assert.fail('grading a clipped or absent outline');
  gradeLandings({buildingsGrid:w.buildingsGrid,bounds:[-486,238,-484,240]},fail);
  gradeLandings({buildingsGrid:{get:()=>[]},bounds:w.bounds},fail)
}
