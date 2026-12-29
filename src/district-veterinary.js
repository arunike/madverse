// Veterinary Medicine North, built after the height survey. Three connected
// heights behind one low plinth. Survey and estimates in tests/veterinary.md.
import {ENAMEL,CUT_STONE,TERRACOTTA,GLASS,LOUVRES,MILK_GLASS,capitals} from './landmark-surfaces.js';
import {face,belt,blade,glazing,recess,shelf,doors} from './landmark-corridor-kit.js';
import {elevations,soffit} from './district-kit.js';
import {offset} from './street-kit.js';
import {hospitalBase,hospital,emergency,galleryPosts,galleryX} from './veterinary-site.js';
import {veterinaryApproach} from './veterinary-approach.js';

const anodized=0x949697,glass=0xa7bfcb,iron=0x5c6061,bronze=0x6f655a,metal=0xaba9a4,wood=0xb67748;
const clay=0xd99e71,buff=0xcac0ad,stone=0xa9a097,roof=0x6f7376;
const first=5.18,second=10.11,third=15.28;
const north=[-1725.3,77.1,-1721.1,77.4,-1721.3,76,-1704,76.13,
  -1704,85.99,-1717.25,85.89,-1717.9,95.97,-1726.6,95.4];
const lobby=[-1725.1,129.2,-1716.83,128.57,-1715.85,151.1,-1723.5,151.8];
const west=[-1717.54,120.51,-1688.32,120.73,-1688.42,126.44,-1681.83,126.51,
  -1681.95,152.92,-1706.9,152.7,-1716,151.1];
const east=[-1680.7,74.7,-1656.2,74.9,-1656.2,76.7,-1652.8,76.7,-1653.3,152.9,
  -1654.9,152.5,-1671.9,152.4,-1671.9,153,-1682,152.91,-1681.59,85.71,-1680.8,78.6];

// Tall silver fins pick up the reflection of the sky, even from a
// shallow angle. Keep the narrow transom panes above the sill floor.
function glassWall(m,l,r,b,t,cols,rows=1){
  glazing(m,l,r,b,t,0,cols,rows,glass);
  if(m.buildingLod)return;
  const w=(r-l)/cols,h=(t-b)/rows;
  for(let i=0;i<=cols;i++){
    const x=l+i*w;
    if(i%3===0||i===cols)blade(m,x,.092,b,t,.095,anodized,ENAMEL);
    else face(m,x-.036,x+.036,b,t,anodized,ENAMEL,.074)
  }
  for(let i=0;i<rows;i++){
    const y=b+h*i;
    for(const d of [y+.67,y+h-.081])face(m,l,r,d,d+.068,anodized,ENAMEL,.053)
  }
}

// Ochre rainscreen laid in deep horizontal courses. The darker strips
// between windows on the ground floor run in the opposite direction.
function rain(m,l,r,b,t){
  face(m,l,r,b,t,clay,TERRACOTTA,0,.583);
  if(m.buildingLod)return;
  const n=Math.round((t-b)/.628);
  for(let i=1;i<n;i++){
    const y=b+(t-b)*i/n;
    face(m,l,r,y,y+.033,0xb37e54,0,.037)
  }
}

function slots(m,l,r,n,b=.472,t=4.24){
  const w=(r-l)/n;
  const narrow=0x885732;
  face(m,l,r,b,t,narrow,TERRACOTTA);
  face(m,l,r,t,first,metal,ENAMEL);
  if(m.buildingLod===2){
    glazing(m,l,r,b,t,.045,n,1,0x85918a);
    return
  }
  for(let i=0;i<n;i++){
    const width=w*(i%4===2?.61:i%3===1?.302:.478);
    const x=l+(i+.5)*w;
    const L=x-width/2,R=x+width/2;
    glazing(m,L,R,b,t,.043,1,1,0x97b9ad);
    if(m.buildingLod)continue;
    for(const u of [L,R])blade(m,u,.072,b,t,.094,bronze,ENAMEL);
    face(m,L,R,b+.52,b+.571,iron,ENAMEL,.071);
    const count=Math.floor((w-width)/.424);
    for(let j=1;j<count;j++){
      const u=l+i*w+(w-width)*j/count;
      const X=u<x-width/2?u:u+width;
      face(m,X-.018,X+.018,b,t,0x744d32,0,.034)
    }
  }
  if(m.buildingLod)return;
  for(const [y,h] of [[b,.075],[t-.814,.048],[t,.115],[first-.091,.093]])
    belt(m,l,r,y,y+h,.122,y>t?metal:bronze,ENAMEL)
}

function entrance(m,x,y,l,r,h,emergencySign=false){
  const d=m.buildingLod?0:-.129;
  face(m,l,r,-1.23,y,stone,CUT_STONE);
  recess(m,l,r,y,h,-d,iron,ENAMEL);
  if(m.buildingLod){
    glazing(m,l,r,y,h,d,Math.round((r-l)/1.296),1,glass);
    if(m.buildingLod===1)belt(m,l,r,y+2.497,y+2.684,.071,metal,ENAMEL);
    return
  }
  const L=x-2,R=x+2;
  for(const [a,b] of [[l,L],[R,r]])glazing(m,a,b,y,h,d,Math.round((b-a)/1.296),1,glass);
  glazing(m,L,R,y+2.49,h,d,3,1,glass);
  for(const u of [l,L,R,r])blade(m,u,.118,y,h,.038,iron,ENAMEL,d);
  belt(m,l,r,y+2.45,y+2.641,.071,metal,ENAMEL,d);
  // Sliding pairs sit in separate tracks. Fill the actual opening with
  // glass to keep the door clear at shallow viewing angles.
  for(let i=0;i<4;i++){
    const a=L+i,f=i===0||i===3?-.082:-.013,c=a+.5;
    m.panel(c,y+1.297,f,1,2.31,0xc2d4d6,GLASS);
    for(const u of [a+.025,a+.975])blade(m,u,.052,y,y+2.45,f+.041,anodized,ENAMEL,f);
    m.panel(c,y+.113,f+.045,1,.228,anodized,ENAMEL);
    m.panel(c,y+1.037,f+.052,.923,.092,metal,ENAMEL);
    m.panel(c,y+1.562,f+.051,.22,.067,0xe1d7c5,ENAMEL)
  }
  belt(m,L,R,y+2.29,y+2.48,.084,iron,ENAMEL,d);
  belt(m,L,R,y-.021,y+.038,.084,metal,ENAMEL,d);
  m.box(x,y+2.395,.132,.384,.13,.123,0x322e29,ENAMEL);
  if(emergencySign){
    m.box(x,y+2.99,.013,4.913,.594,.134,buff,ENAMEL);
    capitals(m,'EMERGENCY',x,y+2.956,.122,3.974,.421,0x641c19);
    capitals(m,'EMERGENCY',x,y+2.986,.145,3.974,.421,0xc71926)
  }
}

function canopy(m,l,r,h,d){
  if(m.buildingLod===2)return;
  const width=r-l,x=(l+r)/2;
  m.box(x,h,d*.49,width,.282,d*1.02,metal,ENAMEL);
  if(m.buildingLod)return;
  const n=Math.ceil(width/2.32),w=width/n;
  for(let i=0;i<=n;i++){
    const u=l+w*i;
    m.box(u,h-.111,d*.5,.129,.248,d+.152,iron,ENAMEL);
    if(i===n)continue;
    shelf(m,u+.078,u+w-.078,h-.173,.02*d,.881*d,0xada89e,false,ENAMEL);
    shelf(m,u+w/2-.228,u+w/2+.228,h-.185,.6*d-.044,.6*d+.044,0xffe4b1,false,MILK_GLASS)
  }
  m.box(x,h+.069,d+.039,width+.116,.227,.089,metal,ENAMEL)
}

function groundWalls(m,p,base){
  elevations(m,p,base,(a,i)=>{
    // Automatic entrance on Easterday, emergency under the north return.
    if(i===6){
      const x=Math.hypot(p[12]-hospital[0],p[13]-hospital[1]);
      entrance(m,x,0,0,a,first);
      canopy(m,x-7.05,a+.29,3.657,5.564)
    }else if(i===9){
      const x=emergency.center-emergency.north;
      entrance(m,x,emergency.top-base,0,8.89,first,true);
      canopy(m,-.06,a-.93,4.14,6.22);
      face(m,8.89,a,-1.27,.553,stone,CUT_STONE);
      slots(m,8.89,a,3,.553,4.083)
    }else if(i===19){
      entrance(m,8.32,2.35-base,0,16.51,first);
      canopy(m,1.18,15.87,4.175,4.83);
      face(m,16.51,a,-1.21,first,buff,CUT_STONE);
      if(m.buildingLod!==2){
        glazing(m,18.83,43.92,1.984,3.365,.044,16,1,glass);
        glazing(m,46.69,56.22,.634,4.17,.044,5,1,glass);
        glazing(m,65.64,a,1.976,3.35,.044,7,1,glass);
        face(m,59.92,64.34,2.183,3.354,iron,LOUVRES,.067);
        doors(m,58.1,.37,.073,1,iron)
      }
    }else if(i===21){
      face(m,0,a,-1.21,.486,stone,CUT_STONE);
      glassWall(m,0,a,.486,first,13)
    }else if([1,2,3,4,5,7].includes(i)){
      face(m,0,a,-1.27,.472,stone,CUT_STONE);
      slots(m,0,a,Math.round(a/(i===7?2.737:3.12)))
    }else if(i===12){
      const length=a*.495;
      face(m,0,a,-1.27,.783,stone,CUT_STONE);
      rain(m,0,a,.783,first);
      if(m.buildingLod!==2){
        glazing(m,a-length-1,a-1,.784,4.32,.034,8,1,0x8c958e);
        for(const [l,r] of [[0,1],[2,4],[5,7]])face(m,a-1-r*length/8,a-1-l*length/8,.784,4.32,0x865838,ENAMEL,.064);
        belt(m,a-length-1,a-1,3.318,3.357,.093,metal,ENAMEL);
        belt(m,a-length-1,a-1,4.32,4.414,.133,iron,ENAMEL)
      }
    }else{
      face(m,0,a,-1.27,first,i>11?buff:clay,i>11?CUT_STONE:TERRACOTTA);
      if(a>12&&m.buildingLod!==2){
        if(i===16){
          face(m,.892,5.413,2.84,3.636,iron,LOUVRES,.051);
          glazing(m,7.526,a-1.084,2.84,3.638,.054,11,1,0xb5cec4);
          m.panel(5.172,1.311,.041,1.023,2.259,0x8c8272,ENAMEL);
          if(!m.buildingLod){
            m.panel(5.424,1.245,.084,.243,.062,metal,ENAMEL);
            m.box(5.174,2.646,.09,.187,.145,.124,iron,ENAMEL)
          }
        }else glazing(m,.781,a-.923,2.899,3.712,.047,Math.round(a/1.363),1,0x9bb6b4)
      }
      if(i>=14&&a>7&&!m.buildingLod){
        for(const h of [.21,1.512,2.582,3.77])face(m,0,a,h,h+.037,0xad9f8f,0,.033);
        const n=Math.round(a/3.863);
        for(let j=1;j<n;j++)face(m,j*a/n,j*a/n+.039,-.23,first,stone,0,.03)
      }
    }
  })
}

function slat(m,l,r,b,t,back,front,color){
  // The two ends disappear into the supporting rails. Keep both vertical
  // sides and, on the nearest level, the top and underside of each blade.
  m.quad([l,b,back],[l,b,front],[l,t,front],[l,t,back],color,TERRACOTTA);
  m.quad([r,b,front],[r,b,back],[r,t,back],[r,t,front],color,TERRACOTTA);
  if(m.buildingLod)return;
  shelf(m,l,r,b,back,front,color,false,TERRACOTTA);
  shelf(m,l,r,t,back,front,color,true,TERRACOTTA)
}

// Horizontal band and guard in front of the upper terrace. Leave sky
// between the timber blades so they cast separate shadows on the bays.
function trellis(m,y){
  m.at(-1725.65,y,96.78,Math.atan2(1,-.032));
  const end=32.25;
  m.box(15.87,second,.737,end+.76,.356,.196,metal,ENAMEL);
  m.box(15.87,second,-5.74,end+.59,.346,.174,metal,ENAMEL);
  if(m.buildingLod!==2){
    const count=m.buildingLod?22:55;
    for(let i=0;i<count;i++){
      const x=end*(i+.5)/count,r=m.buildingLod?.25:.124;
      slat(m,x-r,x+r,second-.193,second+.053,-8.23,.714,wood)
    }
    for(const z of [-2.49,-8.21])m.box(end/2,second-.074,z,end,.283,.159,iron,ENAMEL)
  }
  m.at();
  for(const z of galleryPosts){
    const x=galleryX(z);
    m.tube([x,1.61,z],[x,y+second-.173,z],.129,.129,metal,m.buildingLod?5:9,ENAMEL);
    if(m.buildingLod===2)continue;
    m.box(x+4.137,y+second-.266,z,9.652,.267,.16,iron,ENAMEL);
    if(!m.buildingLod){
      m.box(x,1.919,z,.369,.242,.364,stone,CUT_STONE);
      m.tube([x,2.025,z],[x,2.247,z],.163,.163,bronze,8,ENAMEL)
    }
  }
  m.at(-1722.51,y,95.69,Math.atan2(33.5,-2.6));
  m.box(16.808,first+.19,-.147,33.69,.493,.342,metal,ENAMEL);
  if(m.buildingLod!==2){
    for(const h of [first+.48,first+1.281])m.box(16.839,h,-.132,33.78,.061,.056,iron,ENAMEL);
    if(!m.buildingLod)for(let i=0;i<24;i++)m.panel(.339+i*1.423,first+.878,-.08,.046,.803,metal,ENAMEL)
  }
  m.at()
}

function emergencyWing(m,y){
  // The fixed section shades the west lobby. Open slats cover the north return.
  const cap=[-1727.31,75.37,-1695.91,75.61,-1696.01,85.61,-1716.44,85.46,
    -1717.04,96.26,-1728.81,95.5];
  const strip=cap.slice();
  strip[2]=strip[4]=-1704.31;
  elevations(m,north,y,(a,i)=>{
    if(i===0||i===1||i===3){
      if(i===3)rain(m,0,a,first,first+.46);
      glassWall(m,0,a,first+(i===3?.46:0),second-.174,Math.round(a/1.457))
    }else rain(m,0,a,first,second-.174)
  });
  m.flat([north],y+second-.169,roof,10);
  soffit(m,north,y+first,0x9b765b,TERRACOTTA);
  elevations(m,cap,y,a=>face(m,0,a,second-.202,second+.178,metal,ENAMEL));
  m.flat([strip],y+second+.178,roof,10);
  soffit(m,strip,y+second-.202,wood,TERRACOTTA);
  if(m.buildingLod===2)return;
  m.box(-1700.12,y+second,80.51,7.7,.197,.165,metal,ENAMEL);
  m.at(-1696,y,75.61,Math.PI/2);
  const n=m.buildingLod?8:17;
  for(let j=0;j<n;j++){
    const x=(j+.5)*10/n,r=m.buildingLod?.21:.11;
    slat(m,x-r,x+r,second-.192,second+.074,0,8.34,clay)
  }
  m.at();
  m.box(-1716.18,y+second+.629,81.14,11.42,1.023,7.4,0x838381,ENAMEL,2.55,true);
  m.flat([[-1721.79,77.56,-1710.58,77.56,-1710.58,84.71,-1721.79,84.71]],y+second+1.162,roof,10);
  m.box(-1726.27,y+first+.259,90.615,2.846,.517,9.4,metal,ENAMEL);
  if(!m.buildingLod){
    m.box(-1727.629,y+first+1.407,90.615,.072,.074,9.4,iron,ENAMEL);
    m.at(-1727.629,y,85.995,Math.PI/2);
    for(let j=0;j<=7;j++)m.panel(j*1.314,first+.919,0,.045,.917,metal,ENAMEL);
    m.at();
    for(const z of [86.71,93.08])m.tube([-1727.4,y+first+.466,z],[-1727.4,y+second-.165,z],.109,.109,iron,8,ENAMEL)
  }
  m.at()
}

// Mitred corners continue around the two offsets in the east wall.
function eave(m,p,y,b,t,depth,color){
  const trim=offset(p,depth);
  elevations(m,trim,y,a=>{
    face(m,0,a,b,t,color,TERRACOTTA);
    if(m.buildingLod===0)face(m,0,a,t-.13,t+.05,anodized,ENAMEL,.021)
  });
  m.flat([trim],y+t,roof,10);
  if(!m.buildingLod)soffit(m,trim,y+b,0x94867c,CUT_STONE)
}

function lobbyWing(m,y){
  elevations(m,lobby,y,(a,i)=>{
    if(i===0||i===1||i===3)glassWall(m,0,a,first,second-.167,Math.round(a/1.457));
    else face(m,0,a,first,second-.167,metal,ENAMEL)
  });
  eave(m,lobby,y,second-.19,second+.19,.59,metal);
  m.at()
}

// The long wings wrap a planted first-floor roof. At the north end the
// lab wing presents a full two-storey window to Observatory Drive.
function research(m,p,y,front){
  elevations(m,p,y,(a,i)=>{
    const high=third-.54;
    if(front&&i===1){
      rain(m,0,1.214,first,third);
      glassWall(m,1.214,a,first,high,21,2);
      belt(m,0,a,first-.534,first+.01,.167,metal,ENAMEL);
      blade(m,.583,1.222,first-.307,third+.224,1.228,clay,TERRACOTTA)
    }else if(front&&(i===0||i===3||i===6)){
      glassWall(m,0,a,first,high,Math.round(a/1.174),2)
    }else if(front&&i===4){
      // Three glazed bays and a solid set of plant panels on Colwood.
      let l=0;
      for(const [r,n] of [[14.79,11],[19.041,0],[48.554,21],[55.861,0],[a,14]]){
        if(n)glassWall(m,l,r,first,high,n,2);
        else rain(m,l,r,first,high);
        l=r
      }
      belt(m,0,a,first-.364,first,.217,metal,ENAMEL)
    }else if(!front&&i===5){
      rain(m,0,1.372,first,high);
      glassWall(m,1.372,a-2.619,first,high,16,2);
      rain(m,a-2.619,a,first,high);
      if(!m.buildingLod)for(let j=0;j<8;j++)
        belt(m,1.359,a-2.604,first+.35+j*.329,first+.411+j*.329,.614,iron,ENAMEL)
    }else if(a<5||front&&i===8){
      face(m,0,a,first,high,clay,TERRACOTTA)
    }else{
      const count=Math.round(a/3.268),pitch=a/count;
      face(m,0,a,first,high,clay,TERRACOTTA,0,.588);
      for(let j=0;j<count;j++){
        const x=pitch*j;
        glazing(m,x+pitch*.316,x+pitch*.684,first+.34,high-.262,.042,1,2,glass);
        if(!m.buildingLod)for(const u of [.316,.684])blade(m,x+pitch*u,.074,first+.277,high-.164,.128,bronze,ENAMEL)
      }
    }
    if(!m.buildingLod&&a>8)face(m,0,a,high-.218,high,iron,ENAMEL,.035)
  });
  eave(m,p,y,third-.54,third,.629,clay);
  m.at()
}

function airPlant(m,y){
  const service=[-1677.24,81.1,-1656.61,81.26,-1656.86,142.4,
    -1661.46,142.4,-1661.46,136.13,-1672.1,136.11,-1672.1,142.4,-1677.62,142.4];
  elevations(m,service,y,a=>{
    face(m,0,a,third,19.86,0x878983,LOUVRES);
    if(m.buildingLod)return;
    face(m,0,a,19.61,19.85,metal,ENAMEL,.048);
    const n=Math.round(a/3.129);
    for(let i=1;i<n;i++)m.panel(a*i/n,17.55,.064,.123,4.6,0x697474,ENAMEL)
  });
  m.flat([service],y+19.86,0x646b72,10);
  m.box(-1667.14,y+third+.265,145.63,20.91,.48,6.72,metal,ENAMEL,1.32,true);
  if(m.buildingLod)return;
  for(const x of [-1669.22,-1666.41])m.box(x,y+20.231,89.36,2.473,.847,2.914,0xc9c8c4,ENAMEL,1.22,true);
  for(const z of [139.56,145.63]){
    m.box(-1662.61,y+16.89,z,2.632,2.339,5.135,0xbdbdb6,LOUVRES,1.178,true);
    for(const x of [-1669.85,-1667.99,-1666.12]){
      m.cyl(x,y+16.962,z,.697,2.887,0x959697,7,.81,ENAMEL,false);
      m.cyl(x,y+18.571,z,.874,.314,0xd5d6d1,7,.592,ENAMEL)
    }
  }
}

// Skywalks to the parking ramp and the original hospital. Each has
// its own deck and underside but no at-grade footprint or columns.
function bridge(m,x,z,X,Z,base,width){
  const len=Math.hypot(X-x,Z-z);
  const depth=width/2,h=4.807;
  for(const s of [1,-1]){
    const angle=Math.atan2((Z-z)*s,(X-x)*s);
    m.at(s===1?x:X,base,s===1?z:Z,angle);
    face(m,0,len,0,.532,iron,ENAMEL,depth);
    glazing(m,0,len,.532,h-.379,depth,Math.round(len/1.897),1,0x94b1bb);
    face(m,0,len,h-.379,h,metal,ENAMEL,depth);
    if(m.buildingLod===0){
      const n=Math.round(len/2.184);
      for(let j=0;j<=n;j++)blade(m,j*len/n,.082,.529,h-.347,depth+.116,iron,ENAMEL,depth);
      for(const r of [.582,1.128,h-.423])face(m,0,len,r,r+.083,metal,ENAMEL,depth+.061)
    }
  }
  shelf(m,0,len,0,-depth,depth,iron,false,ENAMEL);
  shelf(m,0,len,h,-depth,depth,roof,true,10);
  if(!m.buildingLod){
    for(let i=1;i<len;i+=2.13){
      const x=i-.076,X=i+.076,d=depth-.057;
      m.quad([x,-.135,-d],[x,-.135,d],[x,0,d],[x,0,-d],bronze,ENAMEL);
      m.quad([X,-.135,d],[X,-.135,-d],[X,0,-d],[X,0,d],bronze,ENAMEL);
      shelf(m,x,X,-.135,-d,d,bronze,false,ENAMEL)
    }
    for(const s of [-1,1])m.box(len/2,-.116,s*(depth-.19),len,.263,.192,iron,ENAMEL)
  }
  m.at()
}

export function veterinaryNorth(m,b,w,lod){
  const y=b[3],p=hospitalBase(b[6][0]);
  groundWalls(m,p,y);
  m.flat([p],y+first,0xb8b7ac,10);
  if(!lod){
    // Planted roof of the first floor, behind the open terrace.
    m.flat([b[6][1]],y+first+.047,0x918968,10);
    const trace=[[-1685,86],[-1689,93],[-1691.4,107],[-1696.1,117],[-1695.3,122]];
    for(let j=1;j<trace.length;j++){
      const [x,z]=trace[j-1],[X,Z]=trace[j],d=Math.hypot(X-x,Z-z);
      m.at(x,y,z,Math.atan2(Z-z,X-x));
      shelf(m,0,d,first+.084,-.107,.107,buff,true,CUT_STONE)
    }
    m.at();
    for(const [x,z] of [[-1698,91],[-1707.4,111],[-1695.64,111.72]])
      m.box(x,y+first+.461,z,2.48,.986,2.748,0xd2d1cb,ENAMEL)
  }
  trellis(m,y);
  emergencyWing(m,y);
  lobbyWing(m,y);
  research(m,west,y,false);
  research(m,east,y,true);
  airPlant(m,y);
  bridge(m,-1653.74,144.354,-1631.72,144.684,y+5.783,3.463);
  bridge(m,-1655.12,152.21,-1655.23,178.746,y+5.68,3.512);
  veterinaryApproach(m,w);
  m.at()
}
