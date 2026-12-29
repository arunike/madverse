// The two adjacent frames are open to the sky. Their western steel
// bents wrap the narrow ramp and seating area. The wider ramp to the
// loading dock runs outside the red structure.
import {north,tail,racks,ramps,landing,back,rampHeight,toe} from './art-lofts-site.js';
import {face,shelf} from './landmark-corridor-kit.js';
import {ENAMEL,CUT_STONE,PAVING,MILK_GLASS,capitals} from './landmark-surfaces.js';

const red=0xb12b32,web=0x7c2529,nickel=0x99938e,wire=0x797672;
const dark=0x4a4642,pad=0xccc5b9,rim=0x8d8376;
const top=10.54,beam=6.86,left=.013,right=6.52,rear=-1.21,middle=4.91,front=11.44;

function frame(m,lod){
  const coarse=lod>0;
  // The centre bents are visibly separated. The far outline retains
  // both levels of beams and the exposed uprights.
  for(const x of [left,right]){
    for(const z of coarse?[rear,middle,front]:[rear,middle-.177,middle+.177,front]){
      if(coarse){
        // The first upright sits against the recessed side wall.
        if(z===rear&&x===left)continue;
        face(m,x-.143,x+.143,landing,top+.11,red,0,z);
        m.quad([x,landing,z-.14],[x,landing,z+.14],[x,top,z+.14],[x,top,z-.14],red);
        continue
      }
      for(const d of [z-.105,z+.105])m.box(x,(landing+top)/2+.067,d,.234,top-landing+.134,.031,red,ENAMEL,0,true);
      m.box(x,(landing+top)/2+.067,z,.034,top-landing+.134,.18,web,ENAMEL);
      m.box(x,landing+.055,z,.294,.105,.285,red,ENAMEL,0,true)
    }
    for(const y of [beam,top]){
      if(coarse){
        m.quad([x,y-.149,rear],[x,y-.149,front],[x,y+.149,front],[x,y+.149,rear],red);
        continue
      }
      for(const [a,b] of [[rear,middle-.177],[middle+.177,front]]){
        m.box(x,y,(a+b)*.5,.171,.243,b-a-.163,red,ENAMEL);
        for(const d of [-.122,.122])m.box(x,y+d,(a+b)*.5,.219,.026,b-a-.153,red,ENAMEL);
        if(y===beam)for(const v of [a+1.55,b-1.55]){
          m.box(x,y-.185,v,.177,.095,1.189,dark,ENAMEL);
          shelf(m,x-.073,x+.073,y-.236,v-.553,v+.553,0xf0e8cb,false,MILK_GLASS)
        }
      }
    }
  }
  for(const z of coarse?[rear,middle,front]:[rear,middle-.177,middle+.177,front]){
    for(const y of [beam,top]){
      if(coarse){face(m,left,right,y-.156,y+.156,red,0,z);continue}
      m.box((left+right)/2,y,z,right-left-.016,.225,.125,red,ENAMEL);
      for(const d of [-.12,.12])m.box((left+right)/2,y+d,z,right-left-.058,.028,.189,red,ENAMEL)
    }
    if(coarse)continue;
    for(const x of [left,right])tie(m,x,beam+.17,z,right+left-x,top-.18,z)
  }
  if(coarse)return;
  for(const [a,b] of [[rear,middle-.177],[middle+.177,front]]){
    for(const x of [left,right]){
      tie(m,x,beam+.162,a,x,top-.183,b);
      tie(m,x,beam+.162,b,x,top-.183,a)
    }
  }
}

function tie(m,x,y,z,X,Y,Z){
  m.tube([x,y,z],[X,Y,Z],.015,.015,web,4,ENAMEL);
  const p=t=>[x+(X-x)*t,y+(Y-y)*t,z+(Z-z)*t];
  m.tube(p(.218),p(.264),.029,.029,red,4,ENAMEL)
}

function barrier(m,x,z,X,Z,y=landing,Y=y){
  const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/1.48);
  for(let j=0;j<=n;j++){
    const t=j/n;
    m.box(x+(X-x)*t,y+(Y-y)*t+.488,z+(Z-z)*t,.052,1.145,.052,nickel,ENAMEL,0,true)
  }
  const dx=(z-Z)/length*.033,dz=(X-x)/length*.033;
  for(let j=0;j<8;j++){
    const h=.125+j*.128,thickness=j===7?.045:.013;
    m.quad([x,y+h,z],[X,Y+h,Z],[X,Y+h+thickness,Z],[x,y+h+thickness,z],j===7?nickel:wire,ENAMEL)
  }
  m.quad([x-dx,y+1.066,z-dz],[X-dx,Y+1.066,Z-dz],[X+dx,Y+1.066,Z+dz],[x+dx,y+1.066,z+dz],nickel,ENAMEL)
}

function platforms(m,lod){
  const stone=lod?0:PAVING,wall=lod?0:CUT_STONE;
  const [n,s]=ramps;
  const raised=(l,r,a,d)=>{
    shelf(m,l,r,landing,a,d,pad,true,stone);
    face(m,l,r,1.7,landing,rim,wall,d)
  };
  raised(north,n.left,5.64,toe);
  raised(n.right,s.left,back,toe);
  raised(s.right,tail,back,1.67);
  shelf(m,-.21,n.left,landing,back,5.64,pad,true,stone);
  for(const r of ramps){
    const {left:l,right:h,end:v,low:y}=r;
    // A single slope ties down at the asphalt with no hidden steps.
    shelf(m,l,h,landing,back,v,pad,true,stone);
    m.quad([l,y,toe],[h,y,toe],[h,landing,v],[l,landing,v],0xfefefe,lod?0:2,(h-l)/2.73,(toe-v)/2.73);
    for(const u of [l,h]){
      const outside=u===s.right;
      if(outside)m.quad([u,1.84,toe],[u,1.84,v],[u,landing,v],[u,y,toe],rim,wall);
      else m.tri([u,y,toe],[u,landing,v],[u,landing,toe],rim,wall);
      if(lod)continue;
      barrier(m,u,v,u,toe,landing,outside?y:landing);
      if(r===n){
        const x=u+(u===l?.1:-.1);
        m.tube([x,y+.837,toe],[x,landing+.837,v],.026,.026,nickel,6,ENAMEL,0,true);
        for(const d of [v+.1,v+5.6,toe-.133]){
          const t=rampHeight(r,d)+.834;
          m.tube([x,t,d],[u,t-.047,d],.017,.017,wire,4,ENAMEL)
        }
      }
    }
    if(!lod){
      face(m,l,h,1.82,y,rim,wall,toe);
      for(const x of [l,h-.089])
        m.quad([x,y+.004,toe],[x+.089,y+.004,toe],[x+.089,landing+.004,v],[x,landing+.004,v],0xc9c5b7,2,1,(toe-v)/3.29)
    }
  }
  if(lod)return;
  for(const [u,v,r,d] of [[north,5.64,north,toe],[north,toe,n.left,toe],
    [n.right,toe,s.left,toe],[s.right,1.67,12.48,1.67],[tail,back,tail,1.67]]){
    barrier(m,u,v,r,d)
  }
  // Face and safety paint of the small lift beside the loading bay.
  m.quad([tail,1.79,back],[tail,1.79,1.67],[tail,landing,1.67],[tail,landing,back],rim,CUT_STONE);
  m.quad([north,1.79,toe],[north,1.79,5.64],[north,landing,5.64],[north,landing,toe],rim,CUT_STONE);
  m.box(13.61,2.166,2.793,2.366,.191,2.28,red,ENAMEL,0,true);
  face(m,12.47,tail,landing-.146,landing,0xe3ab2f,ENAMEL,1.689);
  for(const u of [12.49,14.71]){
    for(const v of [2.01,3.78])m.box(u,2.753,v,.069,1.042,.067,red,ENAMEL);
    m.box(u,3.239,2.84,.071,.084,1.84,red,ENAMEL)
  }
  // The small parking notice faces the drive, next to the loading ramp.
  const post=10.63,d=6.02;
  m.cyl(post,3.281,d,.031,2.532,nickel,6,.031,ENAMEL);
  m.box(post,4.217,d+.057,.884,1.116,.047,0xe0e2dd,ENAMEL);
  face(m,post-.426,post+.426,3.692,4.747,nickel,ENAMEL,d+.0833);
  face(m,post-.403,post+.403,3.712,4.727,0xe1e0d9,ENAMEL,d+.0875);
  capitals(m,'LOADING',post,4.566,d+.094,.712,.094,dark);
  capitals(m,'DOCK',post,4.404,d+.094,.486,.098,dark);
  capitals(m,'TRUCKS ONLY',post,4.258,d+.094,.77,.082,dark);
  face(m,post-.383,post+.383,3.728,3.777,red,ENAMEL,d+.096);
  for(const u of [6.7,10.12,10.33,12.69]){
    const v=u>10.2?2.05:12.05;
    m.cyl(u,2.639,v,.084,1.076,0xe2b231,7,.084,ENAMEL)
  }
}

function seats(m){
  const silver=0xc6c6c2;
  // A square outdoor table and two low seats on the street side.
  m.box(4.54,3.858,8.83,.99,.079,1.1,silver,ENAMEL);
  m.cyl(4.54,3.443,8.83,.066,.776,dark,6,.066,ENAMEL);
  m.tube([4.54,3.166,8.54],[4.54,3.166,9.12],.036,.036,nickel,5,ENAMEL);
  for(const x of [3.679,5.391]){
    m.box(x,3.519,8.83,.484,.088,.906,silver,ENAMEL);
    for(const v of [8.56,9.1]){
      m.tube([x,3.51,v],[x,3.166,v],.036,.036,nickel,5,ENAMEL);
      m.tube([x,3.166,v],[4.54,3.166,v],.036,.036,nickel,5,ENAMEL)
    }
  }
  // Two short benches tucked inside the southern posts.
  for(const v of [1.08,5.66]){
    for(const d of [-.587,.587]){
      m.cyl(5.86,3.296,v+d,.032,.495,nickel,5,.032,ENAMEL,false);
      m.tube([5.86,3.52,v+d],[6.145,3.996,v+d],.024,.024,nickel,5,ENAMEL)
    }
    for(let j=0;j<15;j++){
      const z=v-.81+j*.114;
      m.quad([5.55,3.52,z],[5.55,3.52,z+.092],[6.02,3.52,z+.092],[6.02,3.52,z],silver,ENAMEL);
      m.quad([6.02,3.52,z],[6.02,3.52,z+.092],[6.145,3.976,z+.092],[6.145,3.976,z],silver,ENAMEL)
    }
    m.tube([5.86,3.493,v-.815],[5.86,3.493,v+.872],.031,.031,nickel,5,ENAMEL);
    m.tube([6.145,3.98,v-.88],[6.145,3.98,v+.88],.031,.031,nickel,5,ENAMEL)
  }
  for(const u of racks){
    for(const v of [7.79,8.72])m.cyl(u,2.532,v,.031,1.166,nickel,5,.031,ENAMEL,false);
    m.tube([u,3.086,7.79],[u,3.086,8.72],.033,.033,nickel,5,ENAMEL)
  }
}

export function loftsDeck(m){
  frame(m,m.buildingLod);
  platforms(m,m.buildingLod);
  if(!m.buildingLod)seats(m)
}
