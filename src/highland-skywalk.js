// Highland Avenue glass skywalk. Station offsets, slopes and references
// are in tests/highland-link.md. Local +z faces the crossing to the south.
import {PAINTED_SASH,ENAMEL,CUT_STONE} from './landmark-surfaces.js';
import {axis,turn,middle,crown,underside,supports,half,start,end} from './highland-link.js';

const enamel=0xc1c5c7,cap=0xdadad8,steel=0x6a7173;

function support(m,u,lod){
  const v=middle(u),top=underside(u)+.058;
  const ground=u<50?2.284:1.291;
  const L=u-.435,R=u+.435;
  const outer=1.098;
  const base=[[L,ground,v-outer],[R,ground,v-outer],[R,ground,v+outer],[L,ground,v+outer]];
  const tip=[[L,top,v-2.051],[R,top,v-2.051],[R,top,v+2.051],[L,top,v+2.051]];
  for(let i=0,j=3;i<4;j=i++){
    m.quad(base[i],base[j],tip[j],tip[i],0xb2ada2,CUT_STONE,i%2?.625:1.47,2.47)
  }
  if(!lod){
    m.box(u,top-.097,v,.944,.235,4.165,0x958f84,CUT_STONE,1.973,true);
    for(const side of [-1,1]){
      const a=u+side*.439;
      m.quad([a,ground,v+side*.012],[a,ground,v-side*.012],
        [a,top,v-side*.012],[a,top,v+side*.012],0x756e63)
    }
  }
}

// Offset along the slope, against the east and west end walls.
const at=(u,h,d)=>[u,crown(u)+h,middle(u)+d];

function beam(m,l,r,b,t,d,color,tile=ENAMEL,cols=1,rows=1){
  const a=d>0?l:r,z=d>0?r:l;
  m.quad(at(a,b,d),at(z,b,d),at(z,t,d),at(a,t,d),color,tile,cols,rows)
}

export function highlandSkywalk(m,lod){
  const [x,z]=axis(0);
  m.at(x,0,z,turn);
  // A small change of gradient near the eastern road shoulder leaves
  // the glazed band continuous from one building to the other.
  for(const [a,b] of [[start,()=>32.2],[()=>32.2,end]]){
    const p=(u,h,d)=>at(u(d),h,d);
    m.quad(p(a,.038,half),p(b,.038,half),p(b,.038,-half),p(a,.038,-half),
      0x615f5c,10,8,1.08);
    m.quad(p(a,-4.26,-half),p(b,-4.26,-half),p(b,-4.26,half),p(a,-4.26,half),
      0xafa998,ENAMEL,6,1);
    for(const d of [-1,1]){
      const v=d*half;
      const l=a(v),r=b(v);
      const n=Math.round((r-l)/1.725);
      beam(m,l,r,-4.26,-3.118,v,enamel);
      beam(m,l,r,-.585,.181,v,cap);
      if(lod){
        beam(m,l,r,-3.118,-.585,v,[.647,.836,.91],PAINTED_SASH,n,3);
        continue
      }
      // Three rows of glass, pale mullions and broader division strips.
      for(let j=0;j<n;j++){
        const u=l+(r-l)*j/n,t=l+(r-l)*(j+1)/n;
        beam(m,u,t,-3.118,-.585,v,[.736,.916,1.036],PAINTED_SASH,1,3);
        if(j||l>0){
          if(j%4===0)beam(m,u-.089,u+.089,-3.122,-.569,v+d*.04,cap);
          beam(m,u-.015,u+.015,-4.25,-3.164,v+d*.021,steel);
          beam(m,u-.012,u+.012,-.569,.174,v+d*.021,steel);
          if(d>0)m.quad(at(u-.01,-4.266,-half),at(u+.01,-4.266,-half),
            at(u+.01,-4.266,half),at(u-.01,-4.266,half),0x827d73);
        }
      }
      // The sloping multi-light sash filters the silver pressure caps
      // in the distance. Use separate bars only at expansion joints.
      for(const h of [-4.222,-3.737,-3.144,.139])beam(m,l,r,h-.024,h+.024,v+d*.028,steel)
    }
  }
  // Close both skew cuts, including the short returns at the parapet.
  for(const d of [-1,1]){
    const edge=d===-1?start:end;
    const corner=(v,h)=>at(edge(v),h,v);
    const v=d*half;
    m.quad(corner(v,-4.26),corner(-v,-4.26),corner(-v,.181),corner(v,.181),enamel,ENAMEL)
  }
  for(const u of supports)support(m,u,lod);
  m.at()
}
