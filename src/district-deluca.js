// Art Deco window strips and stone fins at the bend in Babcock Drive.
// The south and west elevations share the original outline and roof datum.
import {GLASS,ENAMEL,IRON_SASH,CUT_STONE} from './landmark-surfaces.js';
import {blade,lobbyDoor} from './district-kit.js';
import {level} from './deluca-site.js';
import {babcockCourt} from './deluca-court.js';
import {delucaSteps} from './deluca-steps.js';

const cream=0xdacbb2,trim=0xe7d8bc,brick=0xf6ded0,metal=0xadaba4;
const clear=[.929,1.02,1.12],teal=[.597,.787,.879];

// Slender stainless mullions lie just in front of the dark sheet.
function sash(m,x,y,z,w,h,n,k,lod,tint=clear){
  m.panel(x,y+h/2,z,w,h,tint,IRON_SASH,n,k);
  if(lod)return;
  for(let i=0;i<=n;i++){
    const u=x-w/2+i*w/n;
    m.panel(u,y+h/2,z+.026,.069,h+.074,metal,ENAMEL)
  }
  for(let j=0;j<=k;j++)m.panel(x,y+j*h/k,z+.023,w+.077,.063,metal,ENAMEL)
}

// Front and sides share the limestone course height. The wall closes
// each back. Keep both caps for views from the ground and above.
function stone(m,x,b,t,w,d){
  const a=x-w*.5,e=x+w*.5,h=(t-b)/1.36;
  m.panel(x,(b+t)*.5,d,w,t-b,trim,CUT_STONE,1,h);
  m.quad([a,b,0],[a,b,d],[a,t,d],[a,t,0],trim,CUT_STONE,1,h);
  m.quad([e,b,d],[e,b,0],[e,t,0],[e,t,d],trim,CUT_STONE,1,h);
  m.quad([a,t,d],[e,t,d],[e,t,0],[a,t,0],trim,CUT_STONE);
  m.quad([a,b,0],[e,b,0],[e,b,d],[a,b,d],trim,CUT_STONE)
}

function fin(m,x,b,t,w,d,lod){
  const h=t-b;
  if(lod===2)return m.panel(x,(b+t)*.5,.12,w,h,trim,CUT_STONE,1,h/1.36);
  if(lod)return blade(m,x,b,t,w,d,trim,CUT_STONE);
  stone(m,x,b,t,w,d+.01);
  m.panel(x,b+.076,d+.052,w+.021,.144,cream,CUT_STONE)
}

function west(m,len,h,lod){
  // Seven tall three-light windows. The lower sash and its blue-green
  // opaque spandrel remain in the shadow of the projecting ribs.
  const gap=(len-5.52)/7;
  for(const x of [1.25,len-1.25])m.panel(x,(h-2.91)/2,.026,2.43,h+1.25,brick,7,.95,(h+1.25)/2.55);
  for(let i=0;i<=7;i++){
    const a=2.76+gap*i;
    fin(m,a,.87,h-.012,i===0||i===7 ? .55 : .393,.54,lod);
    if(i===7)break;
    const x=a+gap/2;
    sash(m,x,5.95,.048,gap-.417,h-6.75,3,13,lod);
    sash(m,x,.75,.071,gap-.753,3.02,3,4,lod);
    if(lod===2)continue;
    m.panel(x,4.886,.12,gap-.62,1.514,teal,GLASS);
    if(!lod){
      for(const y of [4.027,5.687]){
        const r=(gap-.468)/2;
        m.panel(x,y,.34,2*r,.153,metal,ENAMEL);
        m.quad([x-r,y-.076,.039],[x+r,y-.076,.039],[x+r,y-.076,.34],[x-r,y-.076,.34],metal,ENAMEL);
        m.quad([x-r,y+.076,.34],[x+r,y+.076,.34],[x+r,y+.076,.039],[x-r,y+.076,.039],metal,ENAMEL)
      }
      for(const s of [-1,1])m.panel(x+s*(gap-.588)/2,4.85,.24,.115,1.586,metal,ENAMEL)
    }
  }
}

function doors(m,h,lod,x=4.58939){
  m.panel(x,2.468,.022,4.604,4.924,0x464849,ENAMEL);
  if(!lod)for(const dir of [-1,1]){
    const a=x+1.594*dir;
    sash(m,a,.08,.128,1.032,2.414,1,4,lod);
    m.box(x+dir*2.176,2.45,.209,.108,4.89,.322,metal,ENAMEL)
  }
  lobbyDoor(m,x,0,.103,2,lod);
  sash(m,x,2.549,.107,4.231,2.28,4,3,lod,teal);
  for(const a of [x-1.09,x+1.09])sash(m,a,5.958,.053,1.834,h-6.96,2,13,lod);
  fin(m,x,3.974,h-.092,.172,.437,lod);
  for(const a of [x-2.574,x+2.574])fin(m,a,0,h+.064,.553,1.408,lod);
  if(lod===2)return;
  // Open louvered canopy. Narrow air gaps between blades also let
  // the sun draw parallel shadows across the recess.
  if(!lod){
    for(let i=0;i<6;i++)m.box(x,3.315+i*.241,.821,4.327,.101,.774,0xd8d8cd,ENAMEL);
    for(const t of [-1,0,1]){
      m.box(x+2.128*t,3.958,1.146,.076,1.683,.122,metal,ENAMEL);
      m.box(x+2.128*t,4.725,.648,.09,.116,.993,metal,ENAMEL)
    }
  }else m.box(x,3.887,.797,4.327,.478,.818,0xe1ded6,ENAMEL)
}

// Along Babcock there are seven pairs of two-light windows. Brick
// piers end below the clerestory. The stone blades between the taller
// lights die into the band above the ground floor, clear of the walk.
function south(m,len,h,lod){
  const gap=(len-6.08)/7;
  for(let i=0;i<=7;i++){
    const a=3.04+i*gap;
    const end=i===0||i===7;
    m.panel(end ? (i===0?1.89:len-1.89) : a,9.79,.051,end?3.69:1.524,18.37,brick,7,end?1.44:.598,7.22);
    if(i===7)break;
    const x=a+gap*.5;
    if(lod){
      m.panel(x,2.49,.069,4.672,3.73,clear,IRON_SASH,4,3);
      m.panel(x,(5.962+h-.827)/2,.077,4.617,h-6.789,clear,IRON_SASH,4,13);
      if(lod===1)m.panel(x,(5.43+h)/2,.143,.21,h-5.43,trim,CUT_STONE,1,h/1.41);
      continue
    }
    for(const dir of [-1,1]){
      const u=x+dir*1.215;
      m.panel(u,2.49,.079,1.939,3.73,clear,IRON_SASH,2,3);
      m.panel(u,2.49,.1,.069,3.763,metal,ENAMEL);
      for(const y of [1.868,3.112])m.panel(u,y,.103,1.97,.068,metal,ENAMEL);
      const v=x+dir*1.172;
      m.panel(v,(5.962+h-.827)/2,.092,2.052,h-6.789,clear,IRON_SASH,2,13);
      m.panel(v,(5.962+h-.827)/2,.119,.072,h-6.759,metal,ENAMEL);
      stone(m,x+dir*2.306,5.534,19.51,.168,.332)
    }
    for(const y of [10.969,15.975,19.73])m.panel(x,y,.14,4.489,.091,metal,ENAMEL);
    stone(m,x,5.33,5.85,5.132,.298);
    fin(m,x,5.416,h+.088,.217,.552,lod)
  }
}

function side(m,l,h,i,lod){
  if(i===13)return doors(m,h,lod?2:0,l/2);
  if(i===14||i===12){
    const u=i===14?l-1.002:.899;
    sash(m,u,.67,.073,1.443,3.64,2,4,lod);
    sash(m,u,5.92,.074,1.445,h-6.88,2,13,lod);
    if(i===12){
      m.panel(5.079,9.85,.04,5.23,18.447,brick,7,2.031,7.19);
      fin(m,2.092,.1,h-.066,.49,.249,lod?2:0)
    }
    return
  }
  if(i===15)return south(m,l,h,lod);
  if(i===19)return west(m,l,h,lod);
  if(i===16){
    m.panel(l/2,(h-.39)/2,.028,l-.353,h-1.72,brick,7,1.26,h/2.57);
    fin(m,.115,.15,h-.039,.224,.248,lod)
  }
  if(i===18){
    if(!lod)m.box(.019,(h-.345)/2,0,.149,h+.298,.165,trim,CUT_STONE,1.345,true);
    m.panel(1.524,(h-.626)/2,.029,2.941,h-1.808,brick,7,1.136,h/2.57);
    fin(m,3.261,0,h-.02,.305,.267,lod)
  }
  if(i===17){
    doors(m,h,lod);
    m.panel(l-.702,(h-.636)/2,.026,1.192,h-1.745,brick,7,.46,h/2.58)
  }
  if(i===17||i===18){
    const x=i===17 ? .748 : l-.592;
    sash(m,x,.606,.085,1.157,3.77,2,4,lod);
    sash(m,x,5.862,.082,1.171,h-6.922,2,13,lod);
    if(!lod)m.box(x,4.891,.173,1.23,.176,.37,trim,CUT_STONE)
  }
}

export function delucaLobby(m,b,w,lod,top){
  const p=b[6][0],h=top-level;
  for(let i=24;i<=38;i+=2){
    const x=p[i],z=p[i+1],dx=p[i-2]-x,dz=p[i-1]-z,len=Math.hypot(dx,dz);
    m.at(x,level,z,Math.atan2(dz,dx));
    m.panel(len/2,(h-4.2)/2,0,len,h+4.2,cream,CUT_STONE,len/1.3,(h+4.2)/1.3);
    side(m,len,h,i/2,lod);
    if(lod===0)m.box(len/2,h+.037,0,len,.11,.31,trim,CUT_STONE,2)
  }
  m.at();
  delucaSteps(m,w,lod);
  m.at();
  babcockCourt(m,lod);
  m.at()
}
