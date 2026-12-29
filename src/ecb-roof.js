// UW 376. Longitudinal roof frames follow the slight lean of the west
// wall. Lower end vaults terminate on diagonal gables, with a higher
// run of metal skin and an open plant trench between them.
import {LOUVRES,ENAMEL} from './landmark-surfaces.js';
import {SEAM_ROOF} from './building-masonry.js';
const roof=0xb9c1c2,drum=0xabaeab,dark=0x626360;
export const cornice=26.03;
const north=x=>440.42-(x+1119.4)*.077;
const south=x=>515.52+(x+1119.4)*.187;
// At the east shoulder the roof flares over the glass entry toward
// the southeast. A parallel extrusion misses the tip by over 2 m.
const flare=-1068.05;
const point=(x,y,z)=>x===flare?[-1073.92+.0731*(z-437),30.87-.0137*(z-437),z]:
  [x-.0143*(z-440),y,z];

function arch(m,p,front,rear,material){
  const ends=[];
  for(const [x,h] of p){
    const z=typeof front==='number'?front:front(x),v=typeof rear==='number'?rear:rear(x);
    const a=point(x,h,z),b=point(x,h,v);
    if(ends.length){
      const [c,d]=ends[ends.length-1];
      m.quad(c,d,b,a,material?0xf4f9fc:roof,material?SEAM_ROOF:0,(v-z)*.3,(x-c[0])*.29);
      // Stop each deep panel at the lobby glass. The projecting
      // portion is an eave, with a 24 cm fascia and a flat soffit.
      const panel=(l,r,front)=>{
        const thin=x===flare&&r[2]>506.91;
        const edge=thin?r.map((v,k)=>v+(l[k]-v)*(-1070.53-r[0])/(l[0]-r[0])):r;
        const wall=(a,b,h,H)=>m.quad(a,b,[b[0],H,b[2]],[a[0],h,a[2]],drum,material);
        if(front)wall(l,edge,25.74,25.74);
        else wall(edge,l,25.74,25.74);
        if(!thin)return;
        if(front)wall(edge,r,edge[1]-.24,r[1]-.24);
        else wall(r,edge,r[1]-.24,edge[1]-.24)
      };
      panel(c,a,true);panel(d,b,false)
    }
    ends.push([a,b])
  }
  const [first,last]=[ends[0],ends.at(-1)];
  const endWall=([x,h,z],[u,H,v],low,high)=>
    m.quad([x,h,z],[x,low,z],[u,high,v],[u,H,v],drum,material);
  endWall(first[0],first[1],25.74,25.74);
  // The southeast roof overhangs the glass. Terminate the deep panel
  // where it reaches the atrium, then use a thin metal edge and soffit.
  const [a,b]=last;
  if(p.at(-1)[0]!==flare||b[2]<506.91){
    endWall(b,a,25.74,25.74);
    return
  }
  const c=a[2]<506.9?point(flare,0,506.9):a;
  if(c!==a)endWall(c,a,25.74,25.74);
  endWall(b,c,b[1]-.24,c[1]-.24);
  const edge=([x,y,z])=>[x,y-.24,z];
  m.quad([-1070.56,c[1]-.24,c[2]],edge(c),edge(b),[-1070.56,b[1]-.24,b[2]],drum,material)
}

export function ecbRoof(m,close){
  if(!close){
    arch(m,[[-1119.4,27.3],[-1105,32.1],[-1087,34.53],[flare,30.14]],north,south,0);
    return
  }
  const shoulders=[[-1119.4,27.18],[-1114.3,28.77],[-1107,30.81],[-1098,32],
    [-1090,32.39],[-1083,32.14],[-1076,31.41],[flare,30.14]];
  arch(m,shoulders,north,445.03,ENAMEL);
  arch(m,shoulders,511.46,south,ENAMEL);
  arch(m,[[-1119.4,27.3],[-1115.31,27.72]],445.03,511.46,ENAMEL);
  arch(m,[[-1113.91,29.23],[-1109,31.26],[-1104,32.57],[-1099,33.45],
    [-1094,34.14],[-1091.75,34.35]],445.03,511.46,ENAMEL);
  arch(m,[[-1082.05,32.05],[-1076,31.35],[flare,30.14]],445.03,511.46,ENAMEL);
  m.at(-1091.75,0,445.03,Math.atan(.0143));
  m.quad([-.17,31.71,66.44],[9.92,31.71,66.44],[9.92,31.71,0],[-.17,31.71,0],dark,10,2.5,13);
  m.box(9.67,32.98,33.23,1.78,2.56,66.43,0x9da5a8,ENAMEL,2.54,true);
  // Short transverse supports and curbs frame the ventilation wells.
  for(let i=0;i<=9;i++){
    const z=i*7.38;
    m.box(5,34.36,z+.06,10.54,.23,.2,0xc4cbcb,ENAMEL);
    if(i<9){
      m.box(4,32.48,z+3.66,6.59,1.54,4.33,0x8d9495,ENAMEL,1,true);
      for(const u of [1.94,4.92]){
        const v=z+3.66;
        m.quad([u,33.26,v+1.74],[u+1.68,33.26,v+1.74],[u+1.68,33.26,v-1.74],
          [u,33.26,v-1.74],0x5f6868,LOUVRES)
      }
      m.box(8.64,35.11,z+3.6,1.07,1.54,1.12,0xb8bdbf,ENAMEL,1,true)
    }
  }
  m.at()
}

export function ecbShadow(m,b,volume){
  volume(m,b[6],8.3,cornice);
  ecbRoof(m,false)
}
