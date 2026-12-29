// Eagle Heights Community Center, 611 Eagle Heights. Front truss,
// brick piers, recessed doors and punched openings from UW Housing.
// https://www.housing.wisc.edu/apartments/resident/community-center/
// Rear and east wing from the aerial photograph attached to UW map 690.
// https://map.wisc.edu/api/v1/map_objects/690.geojson
// Window spacing on the side walls and under the trees is estimated.
import {BUFF_BRICK,CUT_STONE,ENAMEL,GLASS,GRANITE,IRON_SASH,OAK} from './landmark-surfaces.js';
import {doors,face,recess,shelf} from './landmark-corridor-kit.js';
import {point,angle,entry,posts,row,eastEnd} from './district-heights-site.js';
import {heightsRoof} from './district-heights-roof.js';
import {heightsYard} from './district-heights-yard.js';

const tan=0xb37a58,block=0xbc9387,belt=0xd0b69a,steel=0x413632,
      sill=0x51443c,glass=0xcbdadd,timber=0x825337,oak=0x936444,night=0x322925;

// Brick panel, pink block plinth and pale belt below the window sills.
// Each opening has a dark reveal at pedestrian distance.
function wall(m,lod,len,h,windows=[]){
  function pier(a,b){
    if(lod){face(m,a,b,-1.36,h,tan,BUFF_BRICK);return}
    face(m,a,b,-1.36,.865,block,8);
    face(m,a,b,.865,1.018,belt,CUT_STONE,.018);
    face(m,a,b,1.018,h,tan,BUFF_BRICK);
    face(m,a,b,1.018,1.054,0x725747,0,.012)
  }
  if(lod===2){
    face(m,0,len,-1.36,h,tan,BUFF_BRICK);
    for(const [x,width,bottom=.792,top=2.506,n=1] of windows)
      m.panel(x,(bottom+top)/2,.035,width,top-bottom,glass,IRON_SASH,n,1);
    return
  }
  let start=0;
  for(const [x,width,bottom=.792,top=2.506,n=1] of windows){
    const l=x-width/2,r=x+width/2,d=lod?0:-.127;
    pier(start,l);
    face(m,l,r,-1.36,bottom,block,8);
    face(m,l,r,top,h,tan,BUFF_BRICK);
    if(lod===0){
      recess(m,l,r,bottom,top,.127,0x8d5b43,BUFF_BRICK);
      m.panel(x,bottom+.007,.111,width+.096,.108,sill,ENAMEL);
      shelf(m,l-.048,r+.048,bottom+.061,-.127,.111,sill,true,ENAMEL);
      m.panel(x,top+.039,.018,width+.265,.068,0x70563f,ENAMEL);
      m.panel(x,(bottom+top)/2,d,width,top-bottom,steel);
      for(let i=0;i<n;i++){
        const w=width/n,u=l+(i+.5)*w;
        m.panel(u,(bottom+top)/2,d+.014,w-(n===1?.121:.069),top-bottom-.125,glass,GLASS);
        if(i)m.panel(u-w/2,(bottom+top)/2,d+.039,.052,top-bottom-.026,sill,ENAMEL)
      }
      if(n>1)m.panel(x,top-.511,d+.041,width,.061,sill,ENAMEL)
    }else m.panel(x,(bottom+top)/2,0,width,top-bottom,glass,IRON_SASH,n,n>1?2:1);
    start=r
  }
  pier(start,len);
  m.panel(len/2,h-.068,.013,len,.142,0x5e4234);
  if(!lod)m.panel(len/2,h-.157,.014,len,.06,0x805239)
}

function lamp(m,u,v,y){
  m.box(u,y,v,.235,.207,.148,steel,ENAMEL);
  m.box(u,y-.06,v+.043,.188,.231,.169,0xe0c7a9,GRANITE)
}

function portico(m,lod){
  const a=entry-3.568,b=entry+3.568,n=4.55,s=18.35,h=4.659,peak=6.329;
  // A gable open at the driveway end, cantilevered past the two piers.
  const ridge=[entry,peak,s],tip=[entry,peak,n];
  m.quad([a,h,n],[a,h,s],ridge,tip,0xc4b8ab,13);
  m.quad([b,h,s],[b,h,n],tip,ridge,0xc4b8ab,13);
  for(const x of [a,b]){
    if(lod===2)continue;
    m.box(x,h-.067,(n+s)/2,.126,.18,s-n+.032,timber,OAK);
    const A=[entry,peak-.134,s],B=[x,h-.134,s],C=[x,h-.134,n],D=[entry,peak-.134,n];
    if(x===a)m.quad(A,B,C,D,0x734831,OAK,3,6);
    else m.quad(D,C,B,A,0x734831,OAK,3,6);
    m.tube([x,h-.055,s],[entry,peak-.055,s],.114,.114,timber,4,OAK,2,true)
  }
  for(const u of posts){
    if(lod===2){m.box(u,2.188,row,.716,4.698,.716,tan,BUFF_BRICK,1,true);continue}
    m.box(u,.516,row,.783,1.179,.783,block,8,1,true);
    m.box(u,1.177,row,.824,.175,.824,belt,CUT_STONE);
    m.box(u,2.751,row,.717,3.039,.717,tan,BUFF_BRICK,1,true);
    if(!lod){
      m.box(u,.063,row,.804,.233,.804,0xa89b88,GRANITE);
      m.box(u,4.232,row,.751,.123,.752,steel,ENAMEL);
      m.box(u,4.352,13.91,.256,.267,7.32,timber,OAK);
      for(const y of [.429,.759])m.box(u,y,row,.788,.017,.788,0x73564d)
    }
  }
  m.box(entry,4.32,row,5.2,.23,.249,timber,OAK);
  if(lod===2)return;
  m.box(entry,5.991,14.91,.147,.264,6.85,oak,OAK);
  for(const z of [row,13.46]){
    for(const side of [-1,1]){
      const u=entry+side*2.27;
      m.panel(u,4.643,z+.09,.169,.678,oak,OAK);
      m.tube([u,4.91,z],[entry,6.088,z],.138,.138,oak,4,OAK);
      m.tube([u,4.437,z],[entry+side*1.452,5.354,z],.112,.112,oak,4,OAK);
      m.tube([entry,4.387,z],[entry+side*1.452,5.354,z],.117,.117,oak,4,OAK);
      if(lod===0)for(const [x,y] of [[u,4.479],[entry+side*1.452,5.33]]){
        m.panel(x,y,z+.112,.239,.236,0x565451,ENAMEL);
        for(const t of [-1,1])m.panel(x+.06*t,y+.038*t,z+.119,.037,.041,0xa6a194)
      }
    }
    m.box(entry,5.21,z,.182,1.688,.168,oak,OAK);
    if(!lod){
      m.box(entry,4.468,z+.08,.333,.268,.079,0x504c45,ENAMEL);
      m.box(entry,4.34,z+.03,4.78,.161,.198,timber,OAK)
    }
  }
  if(!lod){
    for(let i=0;i<9;i++){
      const z=17.966-.846*i;
      for(const x of [a+.08,b-.08])m.tube([x,h-.14,z],[entry,peak-.14,z],.081,.081,timber,4,OAK)
    }
    for(const z of [17.24,14.88]){
      m.box(entry,5.696,z,.064,.488,.062,steel);
      m.cyl(entry,5.457,z,.2,.119,0x5d564b,5,.11);
      m.cyl(entry,5.38,z,.132,.069,0xe9d3ab,5)
    }
  }
}

function doorway(m,lod){
  const l=36.65,r=40.19;
  for(const x of [l,r]){
    const a=x===l?13.15:11.87,b=x===l?11.87:13.15;
    m.quad([x,-.4,a],[x,-.4,b],[x,4.06,b],[x,4.06,a],0x965f42,BUFF_BRICK)
  }
  face(m,l,r,-.42,4.449,night,0,11.818);
  shelf(m,l,r,3.6,11.8,13.18,night,false);
  doors(m,entry,.035,11.86,1,steel,0xdce4df);
  for(const u of [entry-1.398,entry+1.398])m.panel(u,1.375,11.917,.571,2.247,glass,GLASS);
  m.panel(entry,2.798,11.93,3.29,.531,glass,IRON_SASH,4,1);
  if(lod===0){
    for(const u of [l+.11,r-.11])m.box(u,1.541,11.951,.102,3.163,.141,steel,ENAMEL);
    for(const u of [29.087,42.11])lamp(m,u,13.202,2.007);
    m.box(entry,3.397,11.94,.196,.197,.162,0x49413a);
    m.panel(entry,3.397,12.032,.132,.137,0x957c60)
  }
}

export function heightsCenter(m,b,w,lod){
  const base=b[3];
  function frame(u,v,a=0){
    const [x,z]=point(u,v);m.at(x,base,z,angle+a)
  }
  frame(0,0);heightsRoof(m,lod);
  portico(m,lod);doorway(m,lod);
  frame(19.45,13.15);wall(m,lod,17.2,3.754,[[3.41,1.13],[8.16,1.041],[11.964,1.044],[15.104,1.022]]);
  frame(40.19,13.15);wall(m,lod,12.67,3.754,[[4.1,1.13],[9.46,1.133]]);
  frame(19.45,0,Math.PI/2);wall(m,lod,13.15,3.657,[[7.389,1.161]]);
  frame(52.86,13.15,-Math.PI/2);wall(m,lod,16.43,3.665,[[6.543,3.972,.871,2.654,4],[12.338,2.274,.871,2.654,2]]);
  frame(0,0);wall(m,lod,19.45,2.91,[[4.9,2.814,.94,2.236,3]]);
  frame(0,-32.85,Math.PI/2);wall(m,lod,32.85,2.846,[[9.134,1.11],[24.85,2.947,.89,2.439,3]]);
  frame(0,0);
  m.box(2.14,3.17,-18.46,4.283,1.56,20.72,0xa3775a,BUFF_BRICK);
  frame(53.57,-32.85,Math.PI);
  wall(m,lod,27.711,3.899,[[4.811,5.457,.737,2.461,5],[12.051,1.073,.15,2.515],[16.112,4.913,.722,2.499,5],[24.859,1.061]]);
  frame(25.859,-32.85,Math.PI);wall(m,lod,13.41,4.54,[[6.73,4.157,.113,2.877,4]]);
  frame(12.449,-32.85,Math.PI);wall(m,lod,12.449,3.032);
  frame(53.57,-28.26,-Math.PI/2);wall(m,lod,4.59,3.917);
  frame(62.4,-28.26,Math.PI);wall(m,lod,8.83,4.409,[[4.771,4.2,.726,2.685,4]]);
  frame(52.86,-3.28);wall(m,lod,9.54,4.412,[[4.431,3.98,.767,2.64,4]]);
  for(let i=1;i<eastEnd.length;i++){
    const [x,z]=eastEnd[i-1],[u,v]=eastEnd[i];
    frame(u,v,Math.atan2(z-v,x-u));
    const band=i===5?[[3.262,3.68,.709,2.591,4],[9.953,4.67,.709,2.591,5],[16.392,3.47,.709,2.591,4]]:
      i<5?[[.533,.746,.709,2.591]]:[];
    wall(m,lod,Math.hypot(u-x,v-z),4.409,band)
  }
  frame(0,0);heightsYard(m,w,base,lod);
  m.at()
}
