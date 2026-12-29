// Babcock Hall, 1605 Linden Drive, OSM 38856035. The recess over the
// Dairy Store is wall 15; wall 19 serves the academic entrance farther
// east. The 2023 west addition is newer than the roof survey.
import {ENAMEL,LOUVRES,GLASS,capitals} from './landmark-surfaces.js';
import {aperture,belt,doors,facade,face,glazing,recess} from './landmark-corridor-kit.js';
import {entrance} from './street-kit.js';
import {dairyEntry,dairySite} from './babcock-front.js';
import {dairyStairs} from './babcock-stairs.js';

const red=0xf8ded5,shade=0xceac96,metal=0xb6b7b1,sash=0xb7cbd8,roof=10.89;

function band(m,l,r,b,t,y,h,n,co=red){
  face(m,l,r,b,y,co,7);
  face(m,l,r,h,t,co,7);
  aperture(m,l,r,y,h,.097,n,1,sash,metal);
  if(m.buildingLod)return;
  // The pale projecting mullions read as individual strips in front of
  // the darker continuous glazing even in the shadow of the north wall.
  for(let i=0;i<=n;i++)m.panel(l+(r-l)*i/n,(y+h)/2,.006,.055,h-y,metal,ENAMEL)
}

function north(m,len,level,foot,lod){
  const soffit=2.43,u=22.602,y=level(u,.29)+.052;
  const d=lod?0:-.98;
  face(m,0,len,foot,y-.03,0x564941);
  recess(m,0,len,y-.03,soffit,-d,0x6e685f);
  glazing(m,0,len,y-.03,soffit,d,33,1,0x516270);
  doors(m,u,y,-.034,1,0x999893,sash);
  entrance(m,'Babcock Hall',u,y,.06);
  if(!lod){
    for(const x of [u-1.126,u+1.126])m.box(x,(y+soffit)/2,-.47,.202,soffit-y,1.039,metal,ENAMEL);
    m.panel(u,y+2.611,.116,2.241,.25,0x171a19);
    capitals(m,'BABCOCK HALL',u,y+2.622,.123,1.861,.137,0xe6e0cf);
    for(let i=0;i<7;i++){
      const x=.29+(len-.58)*i/6;
      if(Math.abs(x-u)>1.4)m.box(x,(soffit+foot)/2,-.33,.302,soffit-foot,.61,0x696961,ENAMEL)
    }
  }
  band(m,0,len,soffit,6.509,4.82,5.944,26);
  band(m,0,len,6.509,roof,8.55,9.639,26);
  if(!lod){
    belt(m,0,len,soffit-.11,soffit,.084,0x514844,ENAMEL);
    belt(m,0,len,6.503,6.537,.016,shade,7)
  }
}

// Shuttered openings on Linden and the stepped east wall. The narrow
// ribbon sits above the shutters on Linden and below on the east side.
function shutters(m,l,r,y,h,n,lod,up){
  const a=up?h-1.07:y,b=a+1.07;
  const z=lod?.039:-.13;
  recess(m,l,r,y,h,-z,0xd2b39f,7);
  glazing(m,l,r,a,b,z,n,1,sash);
  face(m,l,r,up?y:b,up?a:h,0xa9a8a0,LOUVRES,z);
  if(lod)return;
  for(let i=0;i<=n;i++)m.panel(l+(r-l)*i/n,(y+h)/2,.019,.085,h-y,metal,ENAMEL);
  belt(m,l-.18,r+.18,h,h+.143,.386,metal,ENAMEL)
}

// Three-storey west addition. The projecting stair light, green-blue
// spandrels and off-white intake housing are clear in the 2023 UW photo.
const aluminium=0xd9dcdb,aqua=0x8bc0be;
function west(m,len,foot,lod){
  const co=0xffefe5;
  face(m,0,7.39,foot,roof,co,7);
  face(m,7.39,19.82,foot,3.017,co,7);
  face(m,7.39,19.82,9.496,roof,co,7);
  shutters(m,7.39,19.82,3.017,9.496,7,lod,true);
  let a=19.82;
  for(const [l,r] of [[32.728,34.062],[35.138,36.472],[37.548,40.976]]){
    face(m,a,l,foot,roof,co,7);
    face(m,l,r,foot,-1.126,co,7);
    face(m,l,r,10.08,roof,co,7);
    aperture(m,l,r,-1.126,10.08,.077,l<36?1:2,6,0xddf3ff,metal);
    if(l>37)face(m,l,r,3.609,5.113,aqua,ENAMEL,.003);
    if(!lod){
      for(const x of [l,r,(l+r)/2])m.panel(x,4.477,.018,.064,11.271,aluminium,ENAMEL);
      for(const y of [.747,2.612,4.479,6.345,8.214,10.077])
        face(m,l,r,y-.043,y+.038,aluminium,ENAMEL,.023)
    }
    a=r
  }
  face(m,a,len,foot,1.9,metal,ENAMEL);
  face(m,a,len,1.9,roof,co,7);
  glazing(m,a,len,-1.941,1.531,.043,8,2,0x9bbdc3);
  face(m,a,len,.641,1.556,aqua,ENAMEL,.057);
  doors(m,42.137,-1.796,.074,1,metal,sash);
  if(lod===2)return;
  m.box(42.131,1.847,.707,4.704,.198,1.524,aluminium,ENAMEL);
  for(const [l,r] of [[20,32.728],[34.062,35.138],[36.472,37.548]])
    belt(m,l,r,3.156,3.62,.047,0xd8cdb6);
  if(lod)return;
  for(let i=0;i<9;i++)m.panel(a+(len-a)*i/8,-.181,.089,.074,3.443,aluminium,ENAMEL);
  for(const y of [4.195,6.88,9.968])face(m,0,7.391,y,y+.033,shade,7,.007);
  for(let i=0;i<14;i++)face(m,41.04,len,2.18+i*.595,2.225+i*.595,shade,7,.009)
}

function vent(m,len,lod){
  face(m,0,len,roof,14.407,aluminium,ENAMEL);
  const n=Math.round(len/4.998);
  for(let i=0;i<n;i++)face(m,len*i/n+.195,len*(i+1)/n-.195,11.271,13.695,0x595d60,LOUVRES,.031);
  if(!lod)belt(m,0,len,14.217,14.394,.057,metal,ENAMEL)
}

function research(m,len,foot,lod){
  face(m,0,len,foot,roof,0xf8d6c1,7);
  vent(m,len-.159,lod);
  glazing(m,.02,13.492,-1.838,1.573,.051,9,2,0x96d2d3);
  face(m,.04,13.508,.61,1.573,aqua,ENAMEL,.062);
  glazing(m,20.795,23.066,-.113,roof,.072,2,6,0xb2d4db);
  for(let i=0;i<6;i++){
    const l=3.615+i*1.836;
    glazing(m,l,l+1.045,7.003,8.559,.074,1,1,0xc2d1e1,GLASS)
  }
  if(lod)return;
  for(let i=0;i<10;i++)m.panel(.03+1.495*i,-.15,.079,.079,3.46,aluminium,ENAMEL);
  for(let i=0;i<14;i++){
    const y=2.155+i*.596;
    face(m,0,20.795,y,y+.051,shade,7,.021);
    face(m,23.066,len,y,y+.051,shade,7,.021)
  }
  for(const x of [20.8,23.06])m.panel(x,5.428,.099,.113,10.848,aluminium,ENAMEL);
  for(const x of [26.05,27.57,29.09])glazing(m,x,x+1.21,2.451,3.856,.072,1,1,sash)
}

function east(m,len,foot,lod){
  for(const y of [.816,5.724]){
    const l=2.766,r=len-1.962,h=y+3.181;
    face(m,l,r,y===.816?foot:4.833,y,red,7);
    shutters(m,l,r,y,h,10,lod,false);
    face(m,l,r,h,y===.816?4.833:roof,red,7)
  }
  face(m,0,2.766,foot,roof,red,7);
  face(m,len-1.962,len,foot,roof,red,7)
}

function service(m,len,foot,lod,i){
  const l=.56,r=len-.56;
  if((i===1||i===4||i===11||i===0)&&r-l>4.51){
    const n=Math.round((r-l)/1.947);
    face(m,0,l,foot,roof,red,7);
    face(m,r,len,foot,roof,red,7);
    band(m,l,r,foot,6.263,4.619,5.763,n);
    band(m,l,r,6.263,roof,8.338,9.488,n);
    if(!lod&&i===4)for(const x of [10.17,15.06,19.95,24.84,29.73,34.62]){
      m.panel(x,1.064,.043,3.657,4.051,0x92948d,LOUVRES);
      for(const s of [-1,1])m.box(x+1.794*s,.939,.112,.143,3.809,.163,0x413b38,ENAMEL)
    }
  }else{
    face(m,0,len,foot,roof,red,7);
    if(i===18||i===20)for(const y of [4.82,8.55])
      glazing(m,i===20?len-1.182:0,i===20?len:1.182,y,y+1.103,.012,1,1,metal,GLASS)
  }
}

function mechanical(m,b,lod){
  m.at();
  m.flat(b[6],b[3]+roof,0xaaa59d,0);
  // White mechanical screen above the 2023 west wing, inside the outline.
  m.at(-1174.8,b[3],222.5,.0022);
  m.box(9.206,12.628,22.729,18.091,3.539,44.99,0xd2d4d1,ENAMEL,0,true);
  m.at(-1113.5,b[3],248.35,.0136);
  for(const [x,z,w,d,h] of [[22.55,-7.99,41.73,15.446,16.14],[-23.54,-6.03,45.56,7.03,15.49]]){
    const k=h-roof;
    m.box(x,roof+k/2,z,w,k,d,0xf3dacf,7,3.25,true);
    m.box(x,h+.084,z,w+.19,.168,d+.19,0xb7b2a7,0,3,true);
    if(lod===2)continue;
    m.panel(x,h-.818,z+d/2+.022,w-1.378,1.127,0x646765,LOUVRES);
    if(lod)continue;
    for(const side of [-1,1]){
      const a=x+side*w*.301;
      m.box(a,h+.417,z,5.271,.489,2.101,metal,ENAMEL,0,true);
      m.panel(a,h+.434,z+1.067,4.981,.357,0x404446,LOUVRES)
    }
  }
  if(lod)return;
  // Exposed duct and short roof returns over the plant on the east wing.
  m.box(24.2,16.821,-7.413,28.81,.443,.55,0xd6d6d0,ENAMEL);
  for(const x of [11.428,25.23,37.787]){
    m.box(x,16.822,-8.9,.49,.441,2.971,metal,ENAMEL);
    m.box(x,16.607,-10.614,.476,.852,.497,metal,ENAMEL)
  }
}

export function babcockHall(m,b,w,lod){
  mechanical(m,b,lod);
  for(let i=0;i<b[6][0].length/2;i++){
    const {len,foot,level}=facade(m,b,w,i);
    if(i===19)north(m,len,level,foot,lod);
    else if(i===15){
      const y=dairyEntry(m,b,len,lod);
      band(m,0,len,y,roof,7.546,8.651,4)
    }else if(i===13){
      west(m,len,foot,lod);
      m.at(-1156.36,b[3],222.876,Math.atan2(-1.1,-54));
      vent(m,18.442,lod);
      continue
    }else if(i===12)research(m,len,foot,lod);
    else if(i===3)east(m,len,foot,lod);
    else service(m,len,foot,lod,i);
    if(!lod)belt(m,0,len,roof-.098,roof+.017,.042,0x796963,ENAMEL)
  }
  dairyStairs(m,lod);
  dairySite(m,w,lod)
}
