// American Family Children's Hospital, Lot 63 and the upper approach.
// UW map photograph 644, 2026 Dane County orthophoto and 2017 3DEP.
// The 2 m DTM is bare earth under this part of the elevated drive.
// Wall thickness and light fittings are estimates. Garage interior and
// ramp beyond the two vehicle barriers are outside the playable area.
import {shrubs} from './landmark-planting.js';
import {address} from './street-kit.js';
import {ENAMEL,CUT_STONE,LOUVRES,capitals} from './landmark-surfaces.js';
import {face,belt,blade} from './landmark-corridor-kit.js';
import {dropWall,trenchEnd,bank,deckY} from './childrens-site.js';
import {elevations} from './district-kit.js';

const cream=0xe8d7b6,lintel=0xe1d8c7,concrete=0xb7b6ad,iron=0x434747,
  red=0x9a241f,white=0xfff7db,blue=0x2b3a64;
const rim=deckY+1.213;
const reverse=p=>Array.from({length:p.length/2},(_,i)=>p.slice(i*2,i*2+2)).reverse().flat();
function retaining(m,p,high,t,lod){
  m.at();
  m.flat([p],t,lintel,CUT_STONE,3.47);
  elevations(m,reverse(p),0,a=>{
    face(m,0,a,high,t,cream,8);
    if(!lod&&a>2.5){
      belt(m,0,a,t-.191,t+.012,.077,lintel,CUT_STONE);
      face(m,0,a,high,Math.min(t-.191,high+.44),concrete,10,.036);
      for(let x=6;x<a-.3;x+=6)
        face(m,x-.041,x+.041,high+.43,t-.191,0xa49985,ENAMEL,.035)
    }
  })
}

export function highlandWalls(m,w,lod){
  retaining(m,dropWall,8.31,rim,lod);
  retaining(m,trenchEnd,8.59,16.995,lod);
  // The shorter wall goes down the slope with the public sidewalk.
  const h=z=>11.721+(z-30.72)*.0892;
  m.at();
  for(let i=0;i<bank.length;i+=2){
    const j=(i+2)%bank.length;
    const [x,z]=bank.slice(i,i+2),[X,Z]=bank.slice(j,j+2);
    const a=h(z),b=h(Z),low=8.48;
    m.quad([x,low,z],[X,low,Z],[X,b,Z],[x,a,z],concrete,10,Math.hypot(X-x,Z-z)/3,2.1);
    if(!lod)m.quad([x,a,z],[X,b,Z],[X,b+.16,Z],[x,a+.16,z],lintel,CUT_STONE)
  }
  const cap=i=>[bank[i],h(bank[i+1])+(lod?0:.16),bank[i+1]];
  m.quad(cap(2),cap(4),cap(6),cap(8),lintel,CUT_STONE);
  m.tri(cap(0),cap(2),cap(8),lintel,CUT_STONE);
  if(lod===2)return;
  m.at(-2755.86,16.972,68.41,0);
  m.box(0,.749,0,6.677,1.574,.382,0xd2cdbc,ENAMEL);
  m.panel(0,.313,.209,6.655,.49,blue,ENAMEL);
  if(lod){m.at();return}
  capitals(m,'AMERICAN FAMILY',.78,1.228,.229,4.597,.248,red);
  capitals(m,"CHILDREN'S HOSPITAL",.78,.846,.233,4.597,.216,iron);
  capitals(m,'HIGHLAND AVENUE',-.74,.306,.234,3.69,.132,white);
  address(m,'1675',2.313,.307,.241,.262,white);
  m.panel(-2.47,1.01,.215,1.064,.741,white,ENAMEL);
  capitals(m,'UW',-2.47,1.135,.24,.803,.309,red);
  capitals(m,'HEALTH',-2.47,.816,.24,.819,.115,iron);
  m.at();
  // The shrubs at the foot of the roadside sign stop below the lettering.
  shrubs(m,w,-2755.65,69.29,6.484,8,.774,609);
  shrubs(m,w,-2755.65,70.66,5.889,6,.59,1675);
  // Cap the outside bend of the planted island with a short stone cheek.
  m.at(-2759.79,0,68.34,Math.PI*.523);
  blade(m,4.03,8.06,13.59,16.139,.279,cream,8,-.14);
  belt(m,0,8.06,16.056,16.174,.236,lintel,CUT_STONE);
  m.at()
}

// The Highland Avenue side of the hospital has a narrow rising deck over the
// northbound lane. The base parking footprint ends at this wall. Close
// both openings at the existing collision line.
export function garageLip(m,b,lod){
  const x=-2746.3,y=b[3],z=-32.7;
  const cap=v=>15.46+.0436*v;
  const l=-24.5,r=21.6;
  m.at();
  const mid=x-.1+.1*(l-z)/(r-z);
  const a=[x-.1,cap(z),z],d=[x,cap(r),r],e=[-2742.4,cap(r),r];
  m.quad(d,e,[-2742.4,cap(l),l],[mid,cap(l),l],concrete,10,1.15,14);
  m.quad([mid,cap(l),l],[-2742.4,cap(l),l],[-2742.4,cap(z),z],a,concrete,10,1.15,2.5);
  m.quad(a,[-2744.4,cap(z),z],[-2744.4,y-1,z],[x-.1,y-1,z],concrete,10,.67,3.4);
  const run=Math.hypot(r-z,.1);
  m.at(x-.1,0,z,Math.atan2(r-z,.1));
  const entry=run-4.01,low=entry-3.013,high=entry+3.015;
  face(m,0,low,y-1,10.015,concrete,10);
  face(m,high,run,y-1,10.015,concrete,10);
  face(m,0,low,10.015,13.627,iron,LOUVRES,0);
  face(m,high,run,10.015,13.627,cream,8);
  face(m,low,high,y-1,13.627,0x26272a,LOUVRES,.001);
  m.quad([0,13.627,0],[run,13.627,0],[run,cap(r),0],[0,cap(z),0],concrete,10,18,1);
  m.quad([0,cap(z)-.082,.041],[run,cap(r)-.082,.041],[run,cap(r)+.881,.041],
    [0,cap(z)+.881,.041],cream,8,17,.45);
  if(lod!==2){
    for(const u of [low,high]){
      blade(m,u,.463,8.85,15.92,.324,cream,8,-.124);
      blade(m,u+(u===low?.411:-.411),.134,9.73,11.26,.466,0xc18742,ENAMEL)
    }
    belt(m,low,high,13.53,14.44,.352,blue,ENAMEL);
    capitals(m,'PARKING',entry-.55,14.023,.388,3.6,.37,white);
    if(!lod){
      address(m,'63',entry+1.935,14.013,.412,.464,white);
      m.box(entry,12.93,.318,4.824,.121,.151,0xf5c54d,ENAMEL);
      for(let i=-2;i<=2;i++)m.panel(entry+i,12.93,.401,.391,.123,iron,ENAMEL);
      for(let u=1.28;u<low-1.7;u+=5.975){
        blade(m,u,.46,9.731,cap(z+u),.271,concrete,10,-.171);
        m.panel(u+1.946,13.344,.042,1.615,.076,0xdec48e,ENAMEL)
      }
    }
  }
  m.at(x,0,r,0);
  const W=3.9;
  face(m,0,W,11.22,cap(r),concrete,10);
  face(m,0,W,cap(r),18.23,0x595752,ENAMEL,0);
  face(m,0,W,18.23,18.575,cream,8);
  if(lod!==2){
    // The two portal gates keep their full-height closure at the collision
    // plane. Recess the top visually behind a striped clearance beam.
    belt(m,.021,W-.021,18.035,18.614,.162,blue,ENAMEL);
    capitals(m,'PARKING',1.481,18.333,.19,2.286,.296,white);
    if(!lod){
      address(m,'63',3.228,18.333,.194,.358,white);
      m.box(W*.5,17.808,.118,3.321,.093,.148,0xe3bc54,ENAMEL);
      for(let i=0;i<5;i++)m.panel(.459+i*.729,17.81,.2,.347,.094,iron,ENAMEL)
    }
    m.box(.048,17.174,.056,.318,2.976,.466,cream,8);
    m.box(.255,16.49,.094,.263,1.208,.341,red,ENAMEL);
    m.panel(.266,16.845,.276,.216,.238,iron,ENAMEL);
    m.box(W*.516,16.985,.152,3.48,.109,.092,white,ENAMEL);
    for(let i=1;i<6;i++)m.panel(.244+.55*i,16.985,.205,.231,.115,red,ENAMEL)
  }
  m.at()
}

// Lot 63 north bay and the return ramp share the same break point.
// 2017 3DEP puts the low landing at 10.30 m, the east landing at
// 12.03 m and the high landing at 14 m. Interpolate at the surveyed
// outline, both for the slabs and the parapets above the openings.
export function northDeck(m,lod){
  const west=-2744.4,east=-2692.8,returnX=-2742.4,seam=-32.7,level=-2700.21;
  const north=x=>-48.1-.1*(x-west)/(east-west);
  const south=x=>-24.5-.1*(x-returnX)/(east-returnX);
  const low=x=>10.298+(12.03-10.298)*Math.min(1,Math.max(0,(x+2734.5)/34.29));
  const high=x=>12.03+(15.46+.0436*seam-12.03)*Math.max(0,(level-x)/(level-returnX));
  const spans=[
    [[west,-2734.5,level,east],low,north,()=>seam],
    [[returnX,level,east],high,()=>seam,south]
  ];
  for(const [xs,y,back,front] of spans){
    for(let j=1;j<xs.length;j++){
      const l=xs[j-1],r=xs[j];
      const v=(x,f)=>[x,y(x),f(x)];
      m.quad(v(l,front),v(r,front),v(r,back),v(l,back),concrete,10,(r-l)/3,(front(r)-back(r))/3);
      if(y===low)edge(m,lod,v(r,back),v(l,back));
      if(lod||j!==1&&y===high)continue;
      const d=y===high?3.859:4.613;
      const stripe=(x,t)=>[x,y(x)+.036,front(x)-t];
      for(let x=l+1.19;x<r-.11;x+=2.689)
        m.quad(stripe(x,.37),stripe(x+.104,.37),stripe(x+.104,d),stripe(x,d),0xe3ddcd,ENAMEL)
    }
  }
  edge(m,lod,[west,low(west),north(west)],[west,low(west),seam]);
  edge(m,lod,[east,high(east),south(east)],[east,low(east),north(east)]);
  for(const x of [west,returnX,-2734.5]){
    const r=x===west?returnX:x===returnX?-2734.5:level;
    const top=X=>X===west||X===returnX?15.46+.0436*seam:high(X);
    m.quad([x,top(x),seam],[r,top(r),seam],[r,low(r)-.22,seam],
      [x,low(x)-.22,seam],concrete,10,(r-x)/3,1)
  }
}

// The openings have level sills on the lower floor. The concrete band
// on the upper floor follows the ramp to the flat part of the deck.
function edge(m,lod,[x,y,z],[X,Y,Z]){
  const a=Math.hypot(X-x,Z-z);
  m.at(x,0,z,Math.atan2(Z-z,X-x));
  const band=(lo,hi,tint,tile=10,d=0)=>{
    m.quad([0,y+lo,d],[a,Y+lo,d],[a,Y+hi,d],[0,y+hi,d],tint,tile,a/3,(hi-lo)/3)
  };
  face(m,0,a,2.81,5.34,concrete,10);
  const inset=lod?.006:.316;
  face(m,0,a,5.34,7.13,0x383637,0,-inset);
  face(m,0,a,7.13,8.15,cream,8);
  m.quad([0,8.15,-inset],[a,8.15,-inset],[a,Y-.28,-inset],[0,y-.28,-inset],0x393735,0,a/3,1);
  band(-.28,.94,cream,8);
  if(!lod){
    band(.82,.954,lintel,CUT_STONE,.036);
    band(-.21,-.057,concrete,10,.017);
    for(const h of [5.34,7.13,8.15]){
      const [l,r]=h===7.13?[-inset,.019]:[.019,-inset];
      m.quad([0,h,l],[a,h,l],[a,h,r],[0,h,r],concrete,10,a/3,.11)
    }
    m.quad([0,y-.28,-inset],[a,Y-.28,-inset],[a,Y-.28,.013],[0,y-.28,.013],concrete,10,a/3,.12);
    const n=Math.max(1,Math.round(a/7.94));
    for(let i=0;i<=n;i++){
      const u=.237+(a-.474)*i/n;
      blade(m,u,.474,3.15,y+(Y-y)*u/a+.815,.453,concrete,10,-inset-.061)
    }
  }
  m.at()
}
