// Local elevation primitives. Along the wall is +x, out toward the viewer
// is +z. Stone surrounds are continuous through jambs, arch and intrados.
import {CUT_STONE,ENAMEL,GLASS,IRON_SASH,LOUVRES,OAK} from './landmark-surfaces.js';
import {CIVIC_STONE,TILE_ROOF} from './building-masonry.js';

export const ashlar=0xf1d9b7,trim=0xffeacf,weather=0xb29b80,
  blue=0xb7cae0,green=0x93bfc7,bronze=0x463e37;

export function gabled(m,x,front,back,r,base,eave,peak,stone=ashlar){
  const A=[x-r,eave,front],B=[x+r,eave,front],C=[x,peak,front];
  const D=[x-r,eave,back],E=[x+r,eave,back],F=[x,peak,back];
  m.box(x,(eave+base)/2,(front+back)/2,r*2,eave-base,front-back,stone,CIVIC_STONE,3,true);
  m.tri(A,B,C,stone,CIVIC_STONE);
  m.tri(E,D,F,stone,CIVIC_STONE);
  m.quad(A,C,F,D,green,TILE_ROOF);
  m.quad(C,B,E,F,green,TILE_ROOF);
  if(m.buildingLod===2)return;
  m.box(x,peak,(front+back)/2,.19,.108,front-back,0x536e69,ENAMEL,0,true);
  for(const X of [x-r,x+r]){
    m.box(X,eave-.087,(front+back)/2,.172,.18,front-back,0x556158,ENAMEL)
  }
}

// Sample the two halves in the same direction so concentric bevels meet
// exactly. A pointed apex and a vertical tangent where the arch springs.
function point(x,y,r,h,z,t){
  const k=1-Math.abs(t);
  return [x+Math.sign(t)*r*(1-k*k),y+h*k*(1.12-.12*k),z]
}

export function arch(m,x,y,bottom,r,h,z,R,H,Z,tint,n=6){
  const inner=t=>point(x,y,r,h,z,t),outer=t=>point(x,y,R,H,Z,t);
  for(let i=-n;i<n;i++){
    const a=i/n,b=(i+1)/n;
    m.quad(inner(a),inner(b),outer(b),outer(a),tint,CUT_STONE)
  }
  if(y<=bottom)return;
  for(const s of [-1,1]){
    const l=s<0?outer(s):inner(s),u=s<0?inner(s):outer(s);
    m.quad([l[0],bottom,l[2]],[u[0],bottom,u[2]],u,l,tint,CUT_STONE)
  }
}

export function head(m,x,y,r,h,z,tint,material=GLASS,n=5){
  for(let i=-n;i<n;i++){
    const a=point(x,y,r,h,z,i/n),b=point(x,y,r,h,z,(i+1)/n);
    m.tri([x,y,z],b,a,tint,material)
  }
}

// The clerestory has three lights per window. The two gabled side
// porches and the paired belfry openings have their own proportions.
export function window(m,x,lo,hi,r,lights=3,bell=false){
  const depth=m.buildingLod;
  const h=r*1.12,y=hi-h,glass=bell?0x403b39:blue,d=.036;
  const surface=bell?LOUVRES:IRON_SASH;
  const pitch=2*r/lights;
  m.panel(x,(y+lo)/2,d,2*r,y-lo,glass,surface,lights,bell?4:3);
  head(m,x,y,r,h,d,glass,bell?ENAMEL:GLASS,depth===2?1:depth?2:5);
  if(depth===2)return;
  if(!depth){
    arch(m,x,y,lo,r-.019,h-.019,d,r+.12,h+.12,.125,weather,5);
    arch(m,x,y,lo,r+.12,h+.12,.125,r+.21,h+.21,.074,trim,5);
    m.box(x,lo-.059,.074,r*2+.38,.117,.21,trim,CUT_STONE,0,true)
  }
  for(let i=1;i<lights;i++){
    const ceil=y+h*Math.sqrt(1-Math.abs(i*2/lights-1));
    m.panel(x-r+i*pitch,(lo+ceil)/2,.083,.088,ceil-lo,ashlar,CUT_STONE)
  }
  if(!depth&&lights>1)for(let i=0;i<lights;i++){
    const X=x-r+pitch*(i+.5),w=pitch*.5;
    arch(m,X,y-.211,y-.211,w-.073,.231,.084,w+.008,.317,.101,trim,3)
  }
}

export function oakDoors(m,x,y,z,w,h){
  m.panel(x,y+h*.5,z,w,h,0x683c29,OAK,2,1);
  if(m.buildingLod===2)return;
  const pitch=w/7;
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const X=x+s*(.701+i)*pitch,r=pitch*.325;
      m.panel(X,y+h*.469,z+.019,r*2,h*.708,0x6f7c83,GLASS);
      if(m.buildingLod)continue;
      head(m,X,y+h*.823,r,r*1.64,z+.019,0x6f7c83,GLASS,3);
      arch(m,X,y+h*.823,y+h*.115,r,r*1.64,z+.02,r+.027,r*1.64+.034,z+.058,0x452819,3);
      m.panel(X,y+h*.785,z+.034,r*2,.036,0x33261c,OAK);
      m.panel(X,y+.337,z+.061,r*2+.048,.032,0x8e5940,OAK)
    }
    if(!m.buildingLod){
      m.box(x+s*.074,y+.932,z+.06,.038,.369,.059,0xc99f64,ENAMEL);
      for(const a of [.78,1.08])m.box(x+s*.074,y+a,z+.027,.073,.082,.075,bronze,ENAMEL)
    }
  }
  m.panel(x,y+h*.5,z+.03,.023,h,0x271b18,OAK)
}
