// Union South's covered cycle parking and raised west gallery.
// See tests/union-plaza.md for the scale of the stair flights.
import {slope} from './district-steps.js';
import {ENAMEL,STAIR,CUT_STONE,PAVING} from './landmark-surfaces.js';
import {leftFlight,rightFlight,innerRail,gallery,galleryY} from './union-plaza.js';

const silver=0x9a9488,stone=0xbfac98,edge=0x776754,riser=0xad977c;
function guard(m,a,b,n){
  // In each flight's frame +z follows the descent. Use open tubes at
  // welded ends. Thin cables are double-sided and join the main posts.
  const at=(t,h)=>[a[0]+t*(b[0]-a[0]),a[1]+h+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
  m.tube(at(0,1.018),at(1,1.018),.039,.039,edge,6,ENAMEL);
  for(let j=0;j<n;j++)m.tube(at(j/n,-.096),at(j/n,1.013),.033,.033,silver,5,ENAMEL);
  for(let j=1;j<=5;j++){
    const h=j*.164,l=at(0,h-.01),r=at(1,h-.01),L=at(0,h+.01),R=at(1,h+.01);
    m.quad(l,r,R,L,silver,ENAMEL);
    m.quad(r,l,L,R,silver,ENAMEL)
  }
}

function stairs(m,f,lod){
  m.at(f.x,0,f.z,Math.atan2(f.s,f.c));
  const w=f===leftFlight?-f.width:f.width;
  slope(m,f,w/2,f.width,lod===0?0:2);
  // Solid return underneath the stair. Face the open walk.
  const a=[0,f.h+.046,0],b=[0,f.g+.046,f.r],u=[0,5.76,0],v=[0,5.76,f.r];
  if(w>0)m.quad(u,v,b,a,stone,CUT_STONE,2.6,1.4);
  else m.quad(v,u,a,b,stone,CUT_STONE,2.6,1.4);
  if(lod)return;
  // Inclined stone coping and stainless handrail.
  m.quad([-.115,f.h+.099,0],[-.115,f.g+.099,f.r],[.115,f.g+.099,f.r],[.115,f.h+.099,0],riser,STAIR);
  for(const s of [-1,1]){
    const x=s*.115,back=[x,f.h-.133,0],fore=[x,f.g-.133,f.r],hi=[x,f.h+.099,0],lo=[x,f.g+.099,f.r];
    if(s<0)m.quad(back,fore,lo,hi,edge,ENAMEL);
    else m.quad(fore,back,hi,lo,edge,ENAMEL)
  }
  m.panel(0,f.g-.017,f.r,.23,.232,edge,ENAMEL);
  guard(m,[0,f.h,0],[0,f.g,f.r],4);
  m.tube([0,f.g-.005,f.r],[0,f.g+1.03,f.r],.033,.033,silver,6,ENAMEL);
  const wall=innerRail(f);
  m.tube([wall,f.h+.905,0],[wall,f.g+.905,f.r],.035,.035,silver,6,ENAMEL);
  for(let i=0;i<=4;i++){
    const y=f.h+(f.g-f.h)*i/4;
    m.tube([wall,y-.097,f.r*i/4],[wall,y+.912,f.r*i/4],.026,.026,silver,5,ENAMEL)
  }
}

export function westGallery(m,lod){
  if(lod===2)return;
  m.at();
  const y=galleryY,b=y-.269;
  for(let i=1;i<gallery.length;i++){
    const [x,z,u,v]=gallery[i-1],[X,Z,U,V]=gallery[i];
    const a=[x,y,z],e=[X,y,Z],A=[x,b,z],E=[X,b,Z];
    m.quad(a,e,[U,y,V],[u,y,v],stone,PAVING,2.91,1.57);
    m.quad(A,E,e,a,edge,CUT_STONE,2.91,.21);
    m.quad(E,A,[u,b,v],[U,b,V],riser,CUT_STONE);
    if(!lod)guard(m,a,e,Math.ceil(Math.hypot(x-X,z-Z)/2))
  }
  if(!lod){
    // Outer columns under the deck, inside the low edge of the rack.
    for(const [x,z] of gallery.slice(1,-1)){
      m.box(x,7.707,z-.172,.212,3.13,.239,silver,ENAMEL,1.7,true)
    }
  }
  stairs(m,leftFlight,lod);
  stairs(m,rightFlight,lod);
  m.at()
}
