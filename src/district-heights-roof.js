// The gym and eastern roof lantern are both over 10 m high. The
// adjoining roof planes fall to eaves at only 3–4 m. Ridges measured
// from the 2017 USGS 3DEP returns and the 2026 Dane County ortho.
// https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer
import {hipRoof} from './landmark-kit.js';
import {BUFF_BRICK,ENAMEL,GLASS,IRON_SASH} from './landmark-surfaces.js';

const shingle=0xd2c7c5,cap=0xb8ada7,fascia=0x443831,soffit=0x776053;

// A rectangle with independently measured ridge ends. Resolve even the
// triangular hip faces with their cross-slope shingle direction.
function span(m,l,r,n,s,h,u,a,b,y,k=shingle){
  const A=[l,h,n],B=[r,h,n],C=[r,h,s],D=[l,h,s];
  const p=[u,y,a],q=[u,y,b];
  m.quad(A,D,q,p,k,13,(s-n)/3,(u-l)/3);
  m.quad(C,B,p,q,k,13,(s-n)/3,(r-u)/3);
  m.tri(B,A,p,k,13,(r-l)/3,(a-n)/3);
  m.tri(D,C,q,k,13,(r-l)/3,(s-b)/3)
}

function eaves(m,l,r,n,s,h,depth=.23){
  // Slightly smaller than the shingle edge to leave a drip line.
  m.box((l+r)/2,h-depth/2+.005,(n+s)/2,r-l-.077,depth,s-n-.077,fascia,ENAMEL)
}

function lantern(m,lod){
  const x=46.82,z=-16.86;
  // Square clerestory with a shallow pyramidal cap. There is an
  // uninterrupted glazed strip in the north face above the play yard.
  m.box(x,8.384,z,8.13,3.03,7.54,0x614736);
  for(const sign of [-1,1]){
    const d=z+sign*3.79;
    m.panel(x,8.94,d,sign*5.76,1.114,0x312f2c);
    m.panel(x,8.94,d+sign*.018,sign*5.57,.977,0xbad4d8,IRON_SASH,6,1);
    if(lod)continue;
    for(let j=-2;j<=2;j++)m.panel(x+j*.928,8.94,d+sign*.066,sign*.062,1.063,0x43372f);
    for(const y of [8.34,9.539])m.panel(x,y,d+sign*.064,sign*5.91,.11,fascia,ENAMEL);
    for(const t of [-3.79,-3.48,-3.17,3.17,3.48,3.79])
      m.panel(x+t,8.64,d,.039*sign,2.337,0x483429)
  }
  m.box(x,9.849,z,9.25,.262,8.911,fascia);
  hipRoof(m,x,9.963,z,9.36,9.04,1.41,shingle,13,1)
}

export function heightsRoof(m,lod){
  // Low changing and service wing around the much taller gym.
  eaves(m,-.69,19.52,-33.46,.44,2.98);
  span(m,-.69,19.52,-33.46,.44,2.98,14.3,-28.16,-7.07,5.52,cap);
  m.box(4.03,3.774,-30.59,3.878,1.884,2.741,0x766e67);
  m.box(14.43,5.02,-18.45,21.41,4.01,21.02,0xac795e,BUFF_BRICK);
  eaves(m,3.18,25.99,-29.78,-7.54,7.024,.283);
  span(m,3.18,25.99,-29.78,-7.54,7.024,14.68,-24.76,-11.96,10.642);
  m.box(22.5,4.573,-3.73,6.68,1.338,7.393,0x8c8078);
  // The raised rear bay intersects the gym pitch under a short hip.
  m.box(19.3,5.813,-29.69,12.34,2.764,6.38,0xa2755f,BUFF_BRICK);
  eaves(m,12.46,26.12,-33.33,-25.29,7.215);
  span(m,12.46,26.12,-33.33,-25.29,7.215,19.43,-31.31,-27.06,9.198,cap);

  // Front hipped roof, the cross wing and the rounded eastern return.
  eaves(m,18.83,53.51,-33.42,13.677,3.868,.333);
  span(m,18.83,53.51,-33.42,13.677,3.868,36.79,-18.41,-4.53,9.57);
  const l=21.43,r=54.06,n=-33.45,s=-3.61,t=-19.13;
  const A=[l,4.051,n],B=[r,4.051,n],C=[r,4.051,s],D=[l,4.051,s];
  const a=[26.11,8.665,t],b=[40.22,8.665,t];
  m.quad(B,A,a,b,cap,13,9,5);
  m.quad(D,C,b,a,cap,13,9,5);
  m.tri(A,D,a,cap,13,8,2);m.tri(C,B,b,cap,13,8,4);
  eaves(m,l,r,n,s,4.051);

  const u=[51.9,8.74,-16.34],v=[47.3,8.74,-16.34];
  const edge=[[42.97,-2.98],[62.38,-2.98],[64.21,-3.31],[65.46,-4.44],
    [65.87,-5.91],[65.87,-25.56],[65.46,-27.31],[64.21,-28.58],
    [62.38,-29.1],[42.97,-29.1]];
  for(let i=0;i<edge.length;i++){
    const [x,z]=edge[i],[X,Z]=edge[(i+1)%edge.length];
    const P=[x,4.638,z],Q=[X,4.638,Z],R=[X,4.389,Z],S=[x,4.389,z];
    if(i===0)m.quad(P,Q,u,v,shingle,13,7,4);
    else if(i===8)m.quad(P,Q,v,u,shingle,13,7,4);
    else m.tri(P,Q,i===9?v:u,shingle,13,6,4);
    m.quad(S,R,Q,P,fascia,ENAMEL);
    if(!lod)m.tri(R,S,[52,4.389,-16],soffit)
  }
  // Short intersecting pitch on the west cheek of the lantern.
  m.tri([36.71,9.53,-18.39],[42.89,8.835,-14.92],[43.32,8.807,-20.61],shingle,13);
  m.tri([36.71,9.53,-18.39],[42.96,7.36,-10.64],[42.89,8.835,-14.92],shingle,13);
  m.tri([36.71,9.53,-18.39],[43.32,8.807,-20.61],[42.83,7.61,-23.11],shingle,13);
  lantern(m,lod);
  if(lod===2)return;
  // Low service chimney, two square roof lights and short vent stacks.
  m.box(1.17,2.525,-30.8,.941,5.15,.914,0xa67762,BUFF_BRICK);
  m.box(1.17,5.165,-30.8,1.09,.137,1.073,0xc4b9af);
  m.box(1.17,5.239,-30.8,.61,.04,.612,0x3b3532);
  for(const [x,z,y] of [[34.96,-9.89,9.974],[35.28,-20.61,9.28]]){
    m.box(x,y-.988,z,1.801,1.952,1.923,0xb9b8ae,ENAMEL);
    m.box(x,y,z,1.992,.151,2.129,0xe3e4dc);
    if(!lod)for(const sign of [-1,1])m.box(x+sign*.481,y+.091,z,.882,.038,1.966,0xe2f5fd,GLASS)
  }
  if(lod===0)for(const [x,z,y] of [[23.5,4.81,5.78],[33.54,3.9,7.37],
    [34.34,1.37,8.14],[39.17,2.08,7.94],[32.2,-4.77,8.55],[32.14,-2.25,8.63],
    [44.11,-3.32,7.58],[37.98,-22.14,8.59],[40.47,-22.15,8.59]]){
    m.box(x,y-.504,z,.194,1,.194,0x544e4c,0,0,true);
    m.quad([x-.146,y,z+.15],[x+.146,y,z+.15],[x+.146,y,z-.15],[x-.146,y,z-.15],0xafa99f)
  }
}
