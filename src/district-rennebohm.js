// School of Pharmacy. The teaching tower, pond gallery and lower lecture
// rooms occupy three different planes. See tests/district-rennebohm.md.
import {shade} from './mesh.js';
import {capitals,BUFF_BRICK,CUT_STONE,ENAMEL,IRON_SASH,LOUVRES,PAINTED_SASH} from './landmark-surfaces.js';
import {elevations,soffit} from './district-kit.js';
import {belt,doors,face,glazing,recess,shelf} from './landmark-corridor-kit.js';
import {handrail,slope} from './district-steps.js';
import {shrubs} from './landmark-planting.js';
import {rim,roof,ledge,pond,labs,shaft,screen,post,step,inset,basement,westWing,length,towerAngle,garden,stairAngle,pier,upper,lower} from './rennebohm-site.js';

const clay=0xc79875,pale=0xe3dfd4,concrete=0xc5b9a6,iron=0x53636c;
const steel=0xabada9,dark=0x303332,ceiling=0xafa896,membrane=0xc4c0b7;
const sky=[1.04,1.18,1.27],cool=[.81,.96,1.08];
const foot=-.5;
function wall(m,l,r,b,t,z=0){
  face(m,l,r,b,t,clay,BUFF_BRICK,z)
}
function edge(m,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  m.at(a[0],0,a[1],Math.atan2(dz,dx));
  return Math.hypot(dx,dz)
}

// The west windows are about 1.2 m square on 3.2 m centres. Keep the
// solid bands between rows even when the recessed reveals drop out.
function punched(m,l,r,b,t,cols,rows,y,rise,half=.608){
  const pitch=(r-l)/cols,far=m.buildingLod;
  let bottom=b;
  for(let j=0;j<rows;j++){
    const center=y+rise*j,sill=center-(far?1.089:half),head=center+(far?1.007:half);
    wall(m,l,r,bottom,sill);
    if(far){
      // One strip per row. A full-storey repetition gives the little
      // windows the proportions of three-metre French doors.
      m.panel((l+r)/2,(sill+head)/2,0,r-l,head-sill,[1.051,.831,.66],140,cols,1)
    }else{
      let at=l;
      for(let k=0;k<cols;k++){
        const x=l+pitch*(k+.5),a=x-half,h=x+half;
        wall(m,at,a,sill,head);
        recess(m,a,h,sill,head,.243,clay,BUFF_BRICK);
        glazing(m,a,h,sill,head,-.243,1,1,sky,PAINTED_SASH);
        at=h
      }
      wall(m,at,r,sill,head)
    }
    bottom=head
  }
  wall(m,l,r,bottom,t)
}

// Long white spandrels and pairs of dark blue lights. The outer metal
// grid has narrow bronze subdivisions inside the larger aluminium frames.
function ribbon(m,l,r,b,t,cols,rows,white=false){
  const d=(r-l)/cols,h=(t-b)/rows;
  if(m.buildingLod){
    glazing(m,l,r,b,t,0,cols,rows,sky,white?PAINTED_SASH:IRON_SASH);
    return
  }
  const color=white?pale:steel;
  for(let i=0;i<cols;i++){
    const x=l+i*d;
    glazing(m,x,x+d,b,t,0,1,rows,shade(sky,.905+((i*11)%7)*.022));
    if(i===0||i%2===0)face(m,x,x+.069,b,t,color,ENAMEL,.039)
  }
  for(let j=1;j<rows;j++)face(m,l,r,b+h*j-.036,b+h*j+.042,color,ENAMEL,.044);
  face(m,r-.067,r,b,t,color,ENAMEL,.041)
}

function pondGallery(m,w){
  // Front edge, then the two returns to the setback back wall.
  const a=westWing.slice(-2),b=westWing.slice(0,2);
  const span=edge(m,a,b),end=span-5.95;
  const low=5.86;
  face(m,0,end,low,6.36,pale,ENAMEL);
  // A white sash carries the continuous pressure caps across the basin.
  // Projecting every 6 cm strip as its own face produces broken lines at
  // walking distance. Split the sheet into smaller openings at short range.
  const bright=[1.06,1.29,1.404];
  face(m,0,end,11.79,pond,pale,ENAMEL);
  if(m.buildingLod)glazing(m,0,end,6.36,11.79,0,26,5,bright,PAINTED_SASH);
  else{
    let i=0;
    for(const count of [7,5,6,4,4]){
      const l=end*i/26,r=end*(i+count)/26;
      const tint=shade(bright,.96+((i*3)%7)*.014);
      glazing(m,l,r,6.36,6.98,0,count,1,tint,PAINTED_SASH);
      glazing(m,l,r,6.98,11.79,0,count,4,tint,PAINTED_SASH);
      i+=count
    }
    // The lowest light is half-height. The upper four have a common pitch.
    // Model the returns of the caps for visitors looking up from below.
    for(const y of [6.36,6.98,8.19,9.4,10.61,11.79]){
      shelf(m,0,end,y-.027,0,.087,steel,false,ENAMEL);
      shelf(m,0,end,y+.026,0,.087,pale,true,ENAMEL)
    }
    face(m,0,end,6.02,6.075,iron,ENAMEL,.019)
  }
  face(m,end,span,low,pond,pale,ENAMEL);
  const ret=edge(m,b,westWing.slice(2,4));
  face(m,0,ret,low,6.75,pale,ENAMEL);
  ribbon(m,0,ret,6.75,pond,13,4,true);
  const side=edge(m,westWing.slice(4,6),a);
  glazing(m,0,side,low,pond,0,3,5,sky);
  m.at();
  m.flat([westWing],pond,membrane,10,4.8);
  soffit(m,westWing,low,ceiling);
  // The plinth is set back about 1.6 m. The doors of the bridge open
  // into the upper gallery, leaving a clear footway below.
  const width=edge(m,basement.slice(-2),basement.slice(0,2));
  if(m.buildingLod)wall(m,0,width,foot,low);
  else{
    const d=width-7.56;
    punched(m,0,width-10,foot,low,12,1,3.43,0,.637);
    wall(m,width-10,width,foot,low);
    face(m,d-.63,d+.63,2.116,4.77,0x84674e,ENAMEL,.033);
    face(m,d-.54,d+.54,2.15,4.66,0xb39982,ENAMEL,.046);
    m.panel(d+.42,3.22,.074,.053,.21,iron,ENAMEL);
    m.box(d,2.115,.169,1.443,.167,.43,concrete,CUT_STONE,1.12,true);
    glazing(m,width-4.78,width-3.51,2.99,4.26,.02,1,1,cool);
    face(m,0,width,5.51,low,0xa27a5c,BUFF_BRICK,.014);
    // Small planted groups flank the service walk, set back from its path.
    for(const x of [9.6,26.3,41.8])shrubs(m,w,x,.593,.8,1,.663,452119+Math.round(x))
  }
  for(const i of [0,4]){
    const side=edge(m,basement.slice(i,i+2),basement.slice(i+2,i+4));
    wall(m,0,side,foot,low)
  }
  m.at()
}

// End walls carry a narrow vertical slot above the recessed lobby. The
// north end has the two-line metal inscription visible from the pond.
function endWall(m,a,north){
  const cut=north?a-inset:inset;
  const l=north?0:cut,r=north?cut:a;
  wall(m,l,r,foot,ledge);
  if(m.buildingLod){wall(m,0,a,ledge,rim);return}
  const x=a*.51;
  wall(m,0,a,ledge,18.27);
  wall(m,0,x-.421,18.27,rim);
  wall(m,x+.421,a,18.27,rim);
  recess(m,x-.421,x+.421,18.27,rim,.236,clay,BUFF_BRICK);
  glazing(m,x-.421,x+.421,18.27,rim,-.236,1,14,cool);
  if(north){
    const X=(l+r)*.5;
    capitals(m,'RENNEBOHM HALL',X,5.361,.056,2.97,.262,dark);
    capitals(m,'SCHOOL OF PHARMACY',X,4.959,.056,3.51,.259,dark);
    face(m,l,r,1.29,1.994,concrete,CUT_STONE,.017)
  }
}

function towerWest(m,a){
  const lod=m.buildingLod;
  punched(m,0,a,ledge,rim,24,4,19.11,4.846);
  if(!lod){
    for(const y of [21.56,26.39,31.24])face(m,0,a,y-.063,y+.038,0x987152,BUFF_BRICK,.017);
    face(m,0,a,rim-.14,rim+.014,steel,ENAMEL,.026)
  }
  // Soffit and dark glass behind the brick piers at 9.43 m centres.
  shelf(m,0,a,ledge,-inset,0,ceiling,false,CUT_STONE);
  glazing(m,0,a,foot,12.06,-inset,40,8,cool);
  face(m,0,a,12.06,ledge,0x4c4942,LOUVRES,-inset);
  for(let i=1;i<8;i++){
    const x=post+i*step,h=i===1||i>5?foot:pond;
    face(m,x-.5,x+.5,h,ledge,clay,BUFF_BRICK,-.17);
    if(lod)continue;
    for(const s of [-1,1]){
      const u=x+.5*s,z=s<0?-inset:-.17,v=s<0?-.17:-inset;
      m.quad([u,h,z],[u,h,v],[u,ledge,v],[u,ledge,z],clay,BUFF_BRICK)
    }
  }
  for(const x of [post,length-post]){
    if(lod===2)face(m,x-.45,x+.45,foot,ledge,pale,ENAMEL,-.71);
    else m.cyl(x,(ledge+foot)*.5,-.74,.501,ledge-foot,pale,lod?4:12,.501,ENAMEL,false)
  }
}

function entrance(m,a){
  const l=1.226,r=a-l;
  if(m.buildingLod){
    wall(m,0,a,foot,rim);
    if(m.buildingLod===1)glazing(m,l,r,3.85,13.2,.062,6,6,sky);
    return
  }
  wall(m,0,l,foot,rim);
  wall(m,r,a,foot,rim);
  wall(m,l,r,13.2,rim);
  glazing(m,l,r,foot,13.2,0,6,6,cool);
  const u=4.804;
  doors(m,u,3.844,.022,2,iron,0xcddee4);
  belt(m,l,r,6.329,6.551,.149,steel,ENAMEL);
  face(m,l,r,3.536,3.96,concrete,CUT_STONE,.021);
  glazing(m,a/2-.512,a/2+.512,15.08,36.99,.031,1,14,cool);
  m.box(u,3.813,.092,4.06,.151,.23,concrete,CUT_STONE,2,true)
}
function stairGlass(m,a,i){
  if(m.buildingLod){glazing(m,0,a,foot,rim,0,i===11?4:2,14,sky);return}
  const door=i===10;
  if(door){
    ribbon(m,0,a,foot,36.75,3,14);
    doors(m,a*.5,1.755,.022,1,steel,0xd6e7ee)
  }else ribbon(m,0,a,foot,36.75,i===11?4:2,14);
  face(m,0,a,36.75,rim,pale,ENAMEL);
  // Pale perimeter framing along the steel stair enclosure.
  for(const x of [.039,a-.039])face(m,x-.039,x+.039,1.66,36.77,pale,ENAMEL,.092);
  if(i!==11)return;
  for(let j=0;j<7;j++){
    const y=2.08+4.8*j;
    const up=j%2===0;
    const br=(x,h)=>[x,h,.064];
    const l=up?.77:a-.77,r=up?a-.77:.77;
    m.quad(br(l,y),br(r,y+3.68),br(r,y+3.83),br(l,y+.15),0x949287,ENAMEL);
    face(m,0,a,y-.148,y+.065,steel,ENAMEL,.077)
  }
}
function atrium(m,a){
  const b=15.857;
  if(m.buildingLod){glazing(m,0,a,11.14,rim,0,29,17,sky);return}
  face(m,0,a,11.14,b,0x44413d,LOUVRES);
  ribbon(m,0,a,b,36.39,29,15);
  face(m,0,a,36.39,rim,steel,ENAMEL);
  for(const h of [16.16,21.16,26.19,31.22,36.25])
    belt(m,0,a,h-.206,h+.186,.096,steel,ENAMEL);
  for(let j=0;j<5;j++)m.cyl(a*(j+.5)/5,13.651,-.196,.313,4.7,pale,8,.313,ENAMEL,false)
}

function tower(m){
  const lod=m.buildingLod;
  // Preserve both stair ends and the glass wall while skipping the
  // smaller steps in the plan where they meet the low lecture wing.
  const ids=lod?[0,1,2,3,4,5,6,8,9,10,11,13,14,17,19,20,21]:null;
  const body=ids?ids.flatMap(i=>shaft.slice(2*i,2*i+2)):shaft;
  elevations(m,body,0,(a,k)=>{
    const i=ids?ids[k]:k;
    if(i===0)return entrance(m,a);
    if(i===4||i===6)return endWall(m,a,i===6);
    if(i===5)return towerWest(m,a);
    if(i>=9&&i<=11)return stairGlass(m,a,i);
    if(i===14)return atrium(m,a);
    const base=i>12&&i<=20?10.58:foot;
    if(i===12||i===13||i===15||i===16)glazing(m,0,a,base,rim,0,2,15,cool);
    else wall(m,0,a,base,rim)
  });
  m.flat([body],lod?rim:roof,membrane,10,4.75);

  elevations(m,screen,0,a=>{
    if(lod){face(m,0,a,36.8,39.67,pale,ENAMEL);return}
    face(m,0,a,roof,39.67,pale,ENAMEL);
    m.panel(a/2,(39.67+roof)*.5,-.05,-a,39.67-roof,0x828078,ENAMEL);
    face(m,0,a,39.51,39.71,steel,ENAMEL,.022)
  });
  m.at(shaft[10],0,shaft[11],towerAngle);
  if(lod){
    // Open centre behind the screen, with just the two long banks
    // of air handlers visible at a distant oblique angle.
    for(const [x,z,L,W] of [[30.21,-9.24,18.71,6.71],[54.88,-14.36,23.38,4.61]]){
      shelf(m,x-L/2,x+L/2,39.99,z-W/2,z+W/2,0xb9b9b2);
      face(m,x-L/2,x+L/2,37.11,39.99,steel,ENAMEL,z+W/2);
    }
    m.at();
    return
  }
  for(const [x,z,w,d,h] of [[23.93,-10.95,4.8,5.89,40.14],[33.6,-13.31,3.1,6.17,40.3],
    [53.8,-12.86,4,5.1,40.6],[55.1,-20.02,6.41,2.97,40.75],[64.3,-15.94,4.23,8.23,40.45]]){
    m.box(x,(h+roof)/2,z,w,h-roof,d,0xadaea9,ENAMEL,2.3,true);
    face(m,x-w*.429,x+w*.429,h-1.06,h-.233,0x636664,LOUVRES,z+d*.5+.023)
  }
  for(const [x,l,z,h] of [[15.75,12.13,-8.22,39.07],[29.23,7.19,-8.31,39.57],
    [38.13,10.05,-8.64,39.7],
    [48.9,6.59,-12.77,39.72],[58.23,8.73,-12.38,39.27]])
    m.box(x,h-.517,z,l,1.034,1.23,0xc1c3be,ENAMEL);
  m.box(32.98,39.02,-9.67,1.1,.972,2.53,0xc1c3be,ENAMEL);
  m.box(10.37,37.448,-8.22,.42,1.26,.84,steel,ENAMEL,1,true);
  for(let j=0;j<6;j++){
    const z=-6.73-2.025*j;
    m.cyl(43.2,39.2,z,.672,4.73,steel,6,.672,ENAMEL,false);
    m.cyl(43.2,41.592,z,.679,.113,dark,5,.679,ENAMEL)
  }
  m.at()
}

// The two long elevations of the lecture wing meet the curved wall of
// the auditorium. Keep the ribbons of windows on the lower courses.
function bands(m,a,north=false){
  const cols=Math.max(2,Math.round(a/1.58));
  if(m.buildingLod){wall(m,0,a,foot,north?labs:pond);return}
  let lo=foot;
  for(const b of north?[2.74,7.86]:[3.571,8.25]){
    wall(m,0,a,lo,b);
    recess(m,0,a,b,b+1.39,.163,concrete);
    glazing(m,0,a,b,b+1.39,-.163,cols,1,cool);
    face(m,0,a,b-.115,b,steel,ENAMEL,.019);
    lo=b+1.39
  }
  wall(m,0,a,lo,north?labs:pond)
}

const eastTip=[-2239.08,-198.245];
function northWall(m,a){
  if(m.buildingLod){
    wall(m,0,a,foot,2.554);
    m.panel(a/2,6.023,0,a,6.938,[1.052,.824,.661],140,21,2);
    wall(m,0,a,9.492,labs);
    return
  }
  face(m,0,2.77,foot,labs,0x555450,LOUVRES);
  wall(m,2.77,4,foot,labs);
  // The lab service screen occupies the bottom part of five bays.
  punched(m,4,25.4,6.315,labs,6,1,8.62,0,.704);
  wall(m,4,25.4,foot,2.12);
  wall(m,4,25.4,4.46,6.315);
  wall(m,4,16.38,2.12,4.46);
  face(m,16.38,25.4,2.12,4.46,iron,LOUVRES);
  face(m,18.58,24.16,2.11,3.65,0xa48064,ENAMEL,.053);
  punched(m,25.4,a-15.4,foot,labs,13,2,3.49,5.13,.711);
  const q=m.point(a-15.4,0,0),angle=Math.atan2(m.sin,m.cos);
  m.at(q[0],0,q[2],angle);
  bands(m,15.4,true)
}

function service(m){
  // The high eave continues past the last solid bay, flying over the
  // outside stair. A separate low brick screen shelters it on the south.
  const l=[-2235.9,-191.2],r=[-2220.6,-198.1];
  const a=edge(m,l,r);
  wall(m,0,a,foot,8.234);
  const len=edge(m,eastTip,l);
  wall(m,0,len,foot,labs);
  if(m.buildingLod)return;
  // Above the exposed wall only the white beams and canopy remain.
  m.at(l[0],0,l[1],stairAngle);
  face(m,.07,2.115,1.069,9.86,0x7b7f80,ENAMEL,.024);
  face(m,.208,1.922,upper.h,upper.h+2.38,0x626467,ENAMEL,.056);
  for(const f of [upper,lower]){
    slope(m,f,1.06,1.984,0);
    handrail(m,2.097,f);
    for(const q of [.073,2.086]){
      const p=(d,h)=>[q,h,d];
      m.quad(p(f.r,f.g-.22),p(f.l,f.h-.22),p(f.l,f.h+.038),p(f.r,f.g+.038),iron,ENAMEL)
    }
    for(const y of [.412,.924]){
      const a=f===upper?0:upper.r;
      const b=f.l;
      m.tube([2.097,f.h+y,a],[2.097,f.h+y,b],.019,.019,iron,4,ENAMEL)
    }
  }
  m.box(1.06,upper.h-.117,.8,2.05,.234,1.6,steel,ENAMEL);
  // Leave the landing open against the upper flight's last riser.
  const end=lower.l,t=lower.h,b=t-.219;
  shelf(m,.068,2.052,t,upper.r,end,steel,true,ENAMEL);
  shelf(m,.068,2.052,b,upper.r,end,steel,false,ENAMEL);
  face(m,.068,2.052,b,t,steel,ENAMEL,end);
  for(const x of [.068,2.052])
    m.quad([x,b,end],[x,b,upper.r],[x,t,upper.r],[x,t,end],steel,ENAMEL);
  // The central stair landing has a support beneath its open edge.
  m.cyl(2.027,2.24,5.73,.059,1.911,iron,5,.059,ENAMEL,false);
  // A thin return gives the rear screen a coping for the three posts.
  m.at(l[0],0,l[1],stairAngle+Math.PI/2);
  shelf(m,0,a,8.234,-.362,0,concrete,true,CUT_STONE);
  face(m,0,a,12.654,labs,pale,ENAMEL);
  for(const u of [2.68,8.82,14.26])m.cyl(u,10.47,-.143,.135,4.644,pale,7,.135,ENAMEL,false);
  m.at();
  m.cyl(pier[0],6.703,pier[1],.233,12.06,pale,8,.233,ENAMEL,false);
  soffit(m,[...eastTip,...r,...l],12.654,ceiling);
  const u=edge(m,r,eastTip);
  face(m,0,u,12.654,labs,pale,ENAMEL)
}

function lecture(m,p){
  const lod=m.buildingLod;
  const line=[-2304.77,-160.665];
  const labsWing=[...p.slice(56),...p.slice(0,4),...line,-2327.74,-190.04,-2325.4,-193.1];
  const arc=[-2297.27,-148.1,...p.slice(10,26),-2298.87,-129.55];
  const low=[...p.slice(2,10),-2296.48,-152.42,...line];
  const link=[...p.slice(8,12),-2297.27,-148.1,-2299.24,-151.67];
  const north=edge(m,eastTip,p.slice(56,58));
  northWall(m,north);
  service(m);
  for(let i=2;i<=12;i++){
    const a=edge(m,p.slice(i*2,i*2+2),p.slice(i*2-2,i*2));
    if(i===4||i>=8)bands(m,a);
    else wall(m,0,a,foot,pond)
  }
  const rear=edge(m,p.slice(56,58),p.slice(54,56));
  if(!lod)bands(m,rear,true);else wall(m,0,rear,foot,labs);
  m.at();
  m.flat([labsWing],labs,membrane,10,4.36);
  m.flat([arc],pond,membrane,10,4.36);
  m.flat([low],pond-.19,membrane,10,4.36);
  m.flat([link],10.724,0x888e90,10,3);
  const v=edge(m,p.slice(8,10),[-2296.48,-152.42]);
  face(m,0,v,10.674,pond-.19,clay,BUFF_BRICK);
  const c=edge(m,[-2297.27,-148.1],p.slice(10,12));
  face(m,0,c,10.674,pond,clay,BUFF_BRICK);
  const upperEdge=edge(m,line,p.slice(2,4));
  face(m,0,upperEdge,pond-.21,labs,clay,BUFF_BRICK);
  m.at();
  if(!lod){
    // Triangular screened service roof in the north-east corner.
    const fence=[-2264.4,-196.31,-2237.65,-196.24,-2259.77,-185.57];
    elevations(m,fence,0,a=>face(m,0,a,labs,14.74,steel,ENAMEL));
    m.at(-2259.3,0,-189.73,-.416);
    m.box(0,13.73,0,2.3,1.62,3.61,0xb8b6af,ENAMEL,2,true);
    m.at();
    for(const x of [-2254.4,-2251.57,-2248.67,-2245.81,-2242.98]){
      m.cyl(x,14.97,-195.49,.417,4.079,steel,6,.45,ENAMEL,false);
      m.cyl(x,17.01,-195.49,.455,.142,dark,6,.455,ENAMEL)
    }
  }
}

function forecourt(m,w){
  const [x,z]=garden;
  m.at();
  if(m.buildingLod===2)return;
  const n=m.buildingLod?6:14;
  m.cyl(x,4.057,z,1.91,.79,0xbfa47a,n,1.91,CUT_STONE,false);
  if(m.buildingLod)return;
  m.cyl(x,4.468,z,1.951,.121,0xdec49d,n,1.951,CUT_STONE);
  m.cyl(x,4.533,z,1.73,.051,0x554235,n,1.73,0);
  m.at(x,0,z);
  shrubs(m,w,0,0,2.45,4,.571,452938,4.612);
  // The narrow contrasting course follows the uneven surveyed ground.
  const v=(i,r)=>{
    const u=r*Math.cos(i*Math.PI/12),d=r*Math.sin(i*Math.PI/12);
    return [u,w.altitude(x+u,z+d)+.05,d]
  };
  for(let i=0;i<24;i++)m.quad(v(i,3.64),v(i+1,3.64),v(i+1,3.87),v(i,3.87),0x975f4d,CUT_STONE);
  m.at()
}

export function rennebohm(m,b,w,lod){
  tower(m);
  pondGallery(m,w);
  lecture(m,b[6][0]);
  forecourt(m,w);
  m.at()
}
