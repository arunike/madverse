// Breese Terrace by Hoyt. Five open ramp levels, ochre concrete ribs,
// fluted screen, paired windows and dark gates visible in June 2025.
// https://api.panoramax.xyz/api/pictures/98ebadc9-5483-411c-8ef4-111f6b9d8400/sd.jpg
// https://api.panoramax.xyz/api/pictures/c4bc38b3-4fdc-43db-b876-a09af8806259/sd.jpg
// Returns, gate runs and curb follow the county ortho and UW game day
// map. Ramp pitch, interior depths and details under the deck estimated.
// https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer
// https://uwbadgers.com/feature/fb_gameday
import {fence,northReturn,southReturn} from './breese-site.js';
import {capitals,CUT_STONE,ENAMEL,GLASS,GRANITE,LOUVRES,PICKETS,STREET_BRICK} from './landmark-surfaces.js';
import {face,shelf} from './landmark-corridor-kit.js';

const cast=0xd9bb92,rake=0xe3c49b,trim=0xe6cca8,lip=0xaa9174,
      shade=0x5e574f,dark=0x383737,iron=0x393b40,claret=0x8c2631,
      rail=0x702d2d,ivory=0xf6eee2;

// The outer third of the seating rake is exposed to the street. Mitre
// its transverse beams to the same endpoints as the upper seats.
export function westBay(m,lod,s,x,h,H,a,b){
  const l=d=>-x+(a+x)*d/27.2,r=d=>x+(b-x)*d/27.2;
  const L=(d,y)=>[l(d),h+(25.492-h)*d/27.2+y,-d];
  const R=(d,y)=>[r(d),H+(25.492-H)*d/27.2+y,-d];
  m.quad(L(0,-1.27),R(0,-1.27),R(0,.54),L(0,.54),cast,GRANITE,4,1);
  m.quad(L(0,-1.27),L(.34,-1.27),R(.34,-1.27),R(0,-1.27),lip);
  if(lod===0){
    for(let j=0;j<12;j++){
      const d=.62+j*.777;
      m.quad(L(d,-.48),R(d,-.48),R(d,.01),L(d,.01),rake,CUT_STONE,4,.18);
      m.quad(L(d,-.48),L(d+.33,-.27),R(d+.33,-.27),R(d,-.48),lip)
    }
    if(Math.abs(s)>24)m.box(-x,h+1.09,.067,.075,3.42,.079,0xb4b5b2)
  }
  // Each bay shares the next bent. A deep web narrows towards the lip.
  const A=L(0,-1.23),B=L(6.9,-2.38),C=L(8.6,-3.35),D=L(8.6,.01),E=L(0,.01);
  const right=p=>[p[0]+.62,p[1],p[2]];
  m.quad(B,A,E,D,cast,GRANITE,3,.68);
  m.tri(C,B,D,cast,CUT_STONE);
  m.quad(A,B,right(B),right(A),rake,CUT_STONE,3,.25);
  m.quad(B,C,right(C),right(B),rake,CUT_STONE);
  if(lod<2){
    m.quad(right(D),right(E),right(A),right(B),cast,GRANITE,3,.68);
    m.tri(right(D),right(B),right(C),cast,CUT_STONE)
  }
  const outer=Math.abs(s)>60,w=outer?1.02:4.88;
  const front=l(8.6)+.31;
  m.box(front,(C[1]+8.82)*.5,-8.58-w*.5,.66,C[1]-7.38,w,cast,GRANITE,2.88,true);
  face(m,l(14)-.1,r(14)+.1,7.8,32.29,shade,CUT_STONE,-14);
  if(outer)return;
  // Shaded wall and recessed service openings behind the ironwork.
  // No public doors along this stretch of fence.
  const middle=(l(14)+r(14))*.5;
  face(m,l(14)+.25,r(14)-.25,9,20.61,0x655744,0,-13.92);
  face(m,l(14)+.25,r(14)-.25,19.48,21.78,0x463d33,0,-13.84);
  if(lod<2){
    m.panel(middle,15.08,-13.8,7.64,5.54,0x393937);
    m.panel(middle,17.57,-13.7,7.88,.23,lip);
    m.panel(middle,18.55,-13.78,4.2,.85,0x423f36,LOUVRES)
  }
  if(lod===0){
    for(const side of [-1,1]){
      m.box(middle+side*3.88,15,-13.73,.372,5.48,.53,0x998773,GRANITE,2,true);
      m.panel(middle+side*1.92,15.96,-13.721,3.49,2.61,0x524e46,LOUVRES);
      m.box(middle+side*1.92,14.55,-13.54,3.68,.23,.49,0x887964)
    }
    m.box(middle,15.96,-13.71,.186,2.86,.262,0x807363);
    m.box(middle,21.754,-11.64,1.78,.16,.42,0x4b4742);
    m.panel(middle,21.74,-11.421,1.52,.089,0xebd9b4)
  }
  // A recessed corridor beneath the fluted panels. Leave its underside
  // visible through the openings between the tall support walls.
  const u=l(8.5),v=r(8.5),d=v-u;
  face(m,u,v,26.19,30.11,rake,CUT_STONE,-8.5);
  shelf(m,u,v,26.19,-14,-8.5,lip,false);
  face(m,u,v,21.83,22.51,cast,CUT_STONE,-10.21);
  if(lod===2)return;
  m.panel((u+v)*.5,30.11,-8.424,d,.113,trim);
  shelf(m,u,v,21.83,-14,-10.21,shade,false);
  m.panel((u+v)*.5,23.07,-10.26,d,1.08,rail,PICKETS,Math.round(d*4.6));
  if(lod===0){
    const n=Math.round(d/.615);
    for(let i=1;i<n;i++){
      const q=u+i*d/n;
      m.panel(q,28.32,-8.278,.19,3.48,trim,GRANITE,.1,1.2);
      for(const k of [-1,1]){
        const t=q+k*.095;
        m.quad([t,26.58,-8.39+k*.112],[t,26.58,-8.39-k*.112],
          [t,30.06,-8.39-k*.112],[t,30.06,-8.39+k*.112],lip)
      }
    }
    for(const y of [19.18,23.75,29])m.panel(front,y,-8.561,.667,.042,lip);
    m.box(front,22.94,-8.425,.55,.217,.366,dark);
    m.panel(front,22.946,-8.231,.42,.132,ivory);
    m.box((u+v)*.5,25.78,-9.13,d,.177,.167,0xb7976b)
  }
}

function along(m,p,q){
  const dx=q[0]-p[0],dz=q[1]-p[1];
  m.at(p[0],0,p[1],Math.atan2(dz,dx));
  return Math.hypot(dx,dz)
}

// Each row climbs between the same two landings. The slabs are deep
// enough to see their shadowed undersides, even on a phone.
function ramp(m,lod,points){
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i],len=along(m,p,q);
    if(lod<2){
      const y=p[2]+(q[2]-p[2])*.47;
      m.box(len*.47,(y+8)*.5,-2.9,.715,y-8,.76,cast,GRANITE,2.97,true)
    }
    for(let j=0;j<5;j++){
      const h=p[2]-j*3.19,H=q[2]-j*3.19;
      const L=(y,z=0)=>[0,h+y,z],R=(y,z=0)=>[len,H+y,z];
      m.quad(L(-1.17),R(-1.17),R(0),L(0),cast,GRANITE,len/3,.47);
      if(lod<2||j===0){
        m.quad(L(-1.17),L(-1.17,-9),R(-1.17,-9),R(-1.17),lip,CUT_STONE,len/3,3);
        m.quad(L(-.03),R(-.03),R(-.03,-9),L(-.03,-9),0x9b9a96,CUT_STONE,len/3,3)
      }
      if(lod===0){
        m.quad(L(.277,-.04),R(.277,-.04),R(.338,-.04),L(.338,-.04),rail);
        for(let k=0;k<5;k++){
          const x=k*len/5;
          m.panel(x,h+(H-h)*k/5+.14,-.04,.048,.31,rail)
        }
        const z=-2.91;
        m.quad(L(-1.59,z),R(-1.59,z),R(-1.17,z),L(-1.17,z),shade);
        m.quad(L(-1.59,z),L(-1.59,z-.72),R(-1.59,z-.72),R(-1.59,z),lip)
      }
    }
  }
}

// Under the upper deck the approach is level with the fence. Posts
// are brick with stone caps, the double leaves steel. Interpolate
// between pier footings on the steeper south approach.
function gates(m,w,lod,p,q){
  const len=along(m,p,q),n=Math.max(1,Math.round(len/8.53));
  const step=len/n;
  const floor=x=>{
    const [u,,v]=m.point(x,0,0);
    return w.altitude(u,v)
  };
  const high=2.958;
  for(let i=0;i<n;i++){
    const a=i*step,b=a+step,y=floor(a),Y=floor(b);
    const L=(h,d=0)=>[a,y+h,d],R=(h,d=0)=>[b,Y+h,d];
    m.quad(L(-.08),R(-.08),R(high),L(high),0x4e5051,PICKETS,Math.round(step/.175),1);
    if(lod===2)continue;
    m.box(a,y+1.466,-.069,.469,3.34,.56,0xc9a982,STREET_BRICK,2,true);
    m.box(a,y+3.116,-.069,.533,.097,.61,trim);
    if(lod)m.panel((a+b)*.5,(y+Y)*.5+1.43,.031,.131,2.99,iron,ENAMEL);
    if(lod===0){
      m.box(a,y+.064,-.068,.506,.272,.59,lip,CUT_STONE,.75,true);
      m.box((a+b)*.5,(y+Y)*.5+1.52,-.024,.123,3.034,.178,iron,ENAMEL);
      for(const h of [.201,high-.29])m.quad(L(h,.064),R(h,.064),R(h+.069,.064),L(h+.069,.064),0x26272b);
      for(const x of [a+.28,b-.28])for(const h of [.41,2.53])m.panel(x,floor(x)+h,.093,.21,.121,0x606064,ENAMEL)
    }
  }
}

// Draw the white numerals on both sides of each small projecting sign.
function number(m,x,y,d,k){
  if(k===7){
    m.panel(x,y+.217,d,.328,.099,ivory,ENAMEL);
    m.quad([x-.055,y-.26,d],[x+.057,y-.26,d],[x+.156,y+.171,d],[x+.058,y+.171,d],ivory,ENAMEL);
    return
  }
  if(k===1){
    m.panel(x,y,d,.104,.519,ivory);
    m.panel(x-.059,y+.189,d+.002,.087,.09,ivory);
    return
  }
  for(const h of [-.21,0,.21])if(h||k!==0)m.panel(x,y+h,d,.262,.1,ivory);
  for(const side of [-1,1])for(const sign of [-1,1]){
    if((k===9&&side<0&&sign<0)||(k===6&&side>0&&sign>0))continue;
    m.panel(x+side*.116,y+sign*.106,d+.002,.098,.232,ivory)
  }
}
function marker(m,w,x,z,k){
  const y=w.altitude(x,z)+3.93;
  m.at(x,y,z,Math.PI*.5);
  m.box(0,0,.381,.132,1.174,.838,claret,ENAMEL);
  if(k!==8&&k!==9)m.box(0,-.676,-.03,.157,2.897,.153,iron,ENAMEL);
  for(const a of [0,Math.PI]){
    m.at(x-.381,y,z,a);
    capitals(m,'GATE',0,.32,.083,.64,.157,ivory);
    if(k===10){
      number(m,-.195,-.116,.088,1);number(m,.095,-.116,.088,0)
    }else number(m,0,-.116,.088,k)
  }
}

// The squat service booth by Gate 7 has four narrow lights. Gates 8
// and 9 have ticket windows, per UW Athletics' stadium access map.
function kiosk(m,w,lod,x,z,office){
  const y=w.altitude(x,z),d=office?5.29:6.44,h=office?4.56:6.91;
  const a=office?5.38:3.59;
  m.at(x,y,z,Math.PI*.5);
  m.box(0,h*.5-.36,-d*.5,a*2,h+.72,d,0xe0c69e,GRANITE,3.18,true);
  m.box(0,h,-d*.5,a*2+.149,.147,d+.12,0xb1aaa0);
  if(lod===2)return;
  m.panel(0,.146,.016,2*a,.3,0x9d9687,CUT_STONE);
  for(const q of [-a*.5,a*.5])m.panel(q,h*.5,.012,.027,h,0xa59987);
  for(const t of [1.86,2.39])m.panel(0,t,.018,a*2,.036,lip);
  if(office){
    m.box(0,3.17,.078,a*2-.24,.707,.216,claret,ENAMEL);
    capitals(m,'TICKETS',0,3.166,.211,2.67,.359,ivory)
  }else{
    m.panel(0,3.05,.026,1.682,1.04,claret,ENAMEL);
    m.panel(2.36,2.84,.026,.664,.638,claret,ENAMEL);
    if(lod===0){
      capitals(m,'WISCONSIN',0,3.18,.043,1.6,.147,ivory);
      capitals(m,'BADGERS',0,2.91,.043,1.29,.134,ivory)
    }
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    const u=s*2.27+t*(office?1.037:.449),b=office?1.604:.511;
    const v=office?1.72:1.55;
    m.panel(u,v,.042,b+.137,1.594,0x928b7b);
    m.panel(u,v,.064,b,1.448,0x41464a);
    m.panel(u,v,.078,b-.086,1.342,0xa4b5ba,GLASS);
    if(lod===0){
      m.box(u,v-.73,.067,b+.138,.079,.195,0xc2baa8);
      if(office){
        m.panel(u,v-.31,.087,b-.045,.057,0x4a4d4f);
        m.box(u,v-.677,.195,b+.194,.104,.432,0x908e89)
      }else m.panel(u+.12,v,.092,.048,1.362,0xb2b0ab)
    }
  }
}

export function breese(m,w,lod){
  // Short returns tie the open ramps back into the concourse.
  for(let i=0;i<5;i++){
    const y=28.84-i*3.19;
    m.at(-1109,y,712.5,.41);
    m.box(0,-.495,0,7.32,.926,5.56,cast,GRANITE,3.27);
    m.at(-1106,y,854,-.399);
    m.box(0,-.495,0,16.2,.926,6.38,cast,GRANITE,3.27)
  }
  // Highest flights at 26–29 m in the 2017 survey, outside the
  // footprint of the upper seats at both ends of the west stand.
  ramp(m,lod,[[-1100.3,676.1,26.38],[-1106.8,683.7,27.06],
    [-1112.89,693.6,27.88],[-1117.1,702.1,28.58],[-1120.1,709.5,29.04],
    [-1110.28,713.84,29.04]]);
  ramp(m,lod,[[-1112.2,850.68,29.04],[-1121.72,854.67,29.04],
    [-1117.93,863.11,28.18],[-1113.8,872.12,27.29],[-1109.92,879.85,26.42],
    [-1101.57,875.6,26.42]]);
  for(const run of [northReturn,southReturn])for(let j=1;j<run.length;j++){
    gates(m,w,lod,run[j-1],run[j])
  }
  gates(m,w,lod,fence[0],[-1122.45,717.45]);
  gates(m,w,lod,fence[1],[-1122.44,739.68]);
  gates(m,w,lod,[-1122.38,750.32],[-1121.84,832.41]);
  gates(m,w,lod,[-1121.79,843.05],fence[2]);
  gates(m,w,lod,fence[2],fence[3]);
  kiosk(m,w,lod,-1122.58,720.99,false);
  kiosk(m,w,lod,-1122.49,745,true);
  kiosk(m,w,lod,-1121.88,837.73,true);
  if(lod<2){
    for(const [x,z,k] of [[-1122.1,680.55,6],[-1122.37,708.42,7],
      [-1122.52,741.11,8],[-1121.94,841.66,9],[-1121.92,880.83,10]])marker(m,w,x,z,k)
  }
  m.at()
}
