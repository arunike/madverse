// Union South west gallery. The two stair runs bracket a landing
// above covered cycle parking. Measurements in tests/union-plaza.md.
import {gradePlaza} from './union-court.js';

export const galleryY=9.512;
export const gallery=[
  // Front rail and back edge, west to east. The back continues just
  // inside the stone wall to keep light out of the seam.
  [-697.9,578.031,-697.9,574.65],
  [-695.7,578.409,-695.7,574.72],
  [-686.2,580.17,-686.2,576.19],
  [-681.27,581.78,-681.27,577.36],
  [-678.593,582.84,-676.94,578.724]
];
// +v follows the descent. +u points toward the walk on the west
// stair and back toward the wall on the east stair.
function stairs([x,z,u,v],side,r,g,n){
  const width=Math.hypot(u-x,v-z);
  return {x,z,l:0,r,h:galleryY,g,n,width,c:side*(u-x)/width,s:side*(v-z)/width}
}
export const leftFlight=stairs(gallery[0],-1,4.91,6.687,17);
export const rightFlight=stairs(gallery.at(-1),1,5.27,7.045,15);
export const innerRail=f=>f===leftFlight?.475-f.width:f.width-.576;
export const runPoint=(f,u,v)=>[f.x+u*f.c-v*f.s,f.z+u*f.s+v*f.c];

function flight(f,x,z,ground){
  const d=-(x-f.x)*f.s+(z-f.z)*f.c;
  if(d<0||d>f.r+.64)return ground;
  const u=(x-f.x)*f.c+(z-f.z)*f.s;
  if(f===leftFlight?u>0||u< -f.width:u<0||u>f.width)return ground;
  if(d>f.r)return ground+(f.g-ground)*(1-(d-f.r)/.64);
  return f.h+(f.g-f.h)*d/f.r
}

export function galleryFloor(x,z,ground){
  if(x<leftFlight.x)return flight(leftFlight,x,z,ground);
  if(x>rightFlight.x){
    const X=x-rightFlight.x,Z=z-rightFlight.z;
    if(-X*rightFlight.s+Z*rightFlight.c>0)return flight(rightFlight,x,z,ground)
  }
  for(let i=1;i<gallery.length;i++){
    const [u,v]=gallery[i], [a,b]=gallery[i-1];
    if(x<=u)return z<=b+(x-a)*(v-b)/(u-a)?galleryY:ground
  }
  return z<=rightFlight.z?galleryY:ground
}

// Project the facade's upper returns out of the bare-earth grid. The
// grade should follow the curved walk and stay nearly level at the
// outdoor gathering space. Keep the surveyed heights beyond the walk.
export function unionCourt(w,b,apron,grade){
  const [a,n,c,s]=w.bounds;
  if(a> -717||n>568||c< -632||s<650||b[6][0][0]!==-706.7)return;
  const p=b[6][0];
  for(let x=-708;x<=-642;x+=2){
    let z0;
    for(let j=18;j<=42;j+=2){
      if(p[j]>=x&&x>=p[j+2]){
        z0=p[j+1]+(x-p[j])*(p[j+3]-p[j+1])/(p[j+2]-p[j]);break
      }
    }
    if(z0===undefined)continue;
    const y=x< -694?6.925+(x+694)*.030:x< -681?6.925+(x+694)*.01:
      x< -663?7.055-(x+681)*.004:6.983;
    const end=x< -706?576:x<= -694?580:x<= -684?582:
      Math.min(617,Math.ceil(z0*.5)*2+6);
    for(let z=Math.floor(z0*.5)*2-4;z<=end;z+=2)grade(x,z,y)
  }
  // The final leg turns almost at right angles. Sample across the
  // bend as well as along it so that even the 4 m grid clears the walk.
  for(let z=586;z<=618;z+=2){
    for(let j=20;j<=30;j+=2){
      if(z<p[j+3]||z>p[j+1])continue;
      const x=p[j]+(z-p[j+1])*(p[j+2]-p[j])/(p[j+3]-p[j+1]);
      const start=Math.floor(x*.5)*2-4;
      for(let u=start;u<=x+4;u+=2)grade(u,z,6.98)
    }
  }
  // Head of the paved route around the outside of the planted bed.
  // Keep the ramp from the higher library terrace to its south.
  grade(-686,584,7.185);
  grade(-684,584,7.106);
  grade(-684,586,7.296);
  grade(-684,588,7.429);
  grade(-682,586,7.178);
  grade(-682,588,7.246);
  // The approach to Dayton falls another 0.8 m. Blend the outer
  // path around the drop-off to the garage beside it.
  for(let z=636;z<=648;z+=2){
    const y=6.16+(650-z)*.0625;
    for(let x=-644;x<=-640;x+=2)grade(x,z,y)
  }
  apron([-716.19,573.22,-697.14,574.41,-683.31,576.21,-672.4,579.93,
    -665.93,585,-671.59,589.28,-681.64,589.7,-683.83,587.51,-682.86,585.34,
    -687.28,583.86,-692,582.59,-694.29,582.06,-708.81,580.3,
    -715.63,580.6]);
  const barrier=(a,b,c,d)=>{
    const len=Math.hypot(a-c,b-d),h=(b-d)*.094/len,k=(c-a)*.094/len;
    const p=[a+h,b+k,c+h,d+k,c-h,d-k,a-h,b-k];
    w.solid.extent({type:'railing',rings:[p]},p,.65)
  };
  for(const f of [leftFlight,rightFlight]){
    barrier(f.x,f.z,...runPoint(f,0,f.r));
    const t=innerRail(f);
    barrier(...runPoint(f,t,0),...runPoint(f,t,f.r))
  }
  for(let i=1;i<gallery.length;i++){
    const [x,z]=gallery[i-1],[a,b]=gallery[i];
    barrier(x,z,a,b)
  }
  gradePlaza(w,apron,grade)
}

// OSM 4044884388 indicates covered bicycle parking under the gallery.
// These fixtures are one storey below the player floor. Do not add
// collision discs or contact shadows to the landing overhead.
export function galleryRacks(w,tiles){
  if(!w.props?.some(o=>o[0]==='bicycle_parking'&&o[1]===-688.3&&o[2]===579.5))return;
  if(!w.buildings.some(b=>b[0]===153660065&&b[6][0].length===50))return;
  for(const [x,z,a,seed] of [[-693.444,577.292,.189,422],[-688.515,578.165,.207,104],[-683.684,579.462,.319,678]]){
    tiles.insert({kind:'bicycle_parking',x,z,a,seed,y:w.altitude(x,z),covered:true},x,z)
  }
}
