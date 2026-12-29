// Weeks Hall for Geological Sciences. For the photographed Dayton
// opening and the measured steps in the roof see tests/weeks.md.
import {dayton,daytonAngle,weeksBase,annexWell,charterBay,charterWall,museumEast,museumWest} from './weeks-site.js';
import {elevations,soffit} from './district-kit.js';
import {shrubs} from './landmark-planting.js';
import {face,belt,shelf,blade,glazing,recess,doors} from './landmark-corridor-kit.js';
import {BUFF_BRICK,CUT_STONE,ENAMEL,IRON_SASH,GLASS,LOUVRES,capitals} from './landmark-surfaces.js';

const red=0x915b48,dark=0x613b2e,brown=0x764837,lintel=0xe3d6bf;
const cap=0xbcb3a3,black=0x242426,bronze=0x443e39,roof=0x414343;
const panes=[.87,.939,.985],base=-3,top=20.79,courtTop=16.74,annex=10.24;
const landing=4.24,high=15.67,low=10.62,depth=6.57,doorHeight=3.16;

// The dark bridge is set back a full bay behind the top storey.
// At grade this is an outdoor passage, open to the raised court.
function bridge(m,y,q){
  const a=museumEast,b=museumWest;
  m.at(-479.4,y,680.8,daytonAngle);
  face(m,a,b,high,top,red,BUFF_BRICK);
  shelf(m,a,b,high,-depth,0,lintel,false,CUT_STONE);
  face(m,a,b,low,12.62,brown,BUFF_BRICK,-depth);
  glazing(m,a,b,12.62,high,-depth,15,1,panes);
  if(!m.buildingLod){
    belt(m,a,b,12.53,12.64,-depth+.067,black,ENAMEL,-depth);
    for(let j=0;j<15;j++){
      const w=(b-a)/15;
      face(m,a+j*w+.045,a+(j+1)*w-.045,12.71,12.99,0xaaa79d,ENAMEL,-depth+.031)
    }
    // Smooth concrete lining behind the narrow drip edge.
    belt(m,a,b,high,high+.085,.043,bronze,ENAMEL);
    for(const u of [a+1.48,b-1.48]){
      shelf(m,u-.175,u+.175,high-.021,-depth+.42,-depth+.64,0xf5e4bf,false,ENAMEL)
    }
  }
  m.at();
  soffit(m,[...dayton(a,depth),...dayton(b,depth),
    ...dayton(b,12.592),...q.slice(0,2),...dayton(a,12.434)],y+low,0xb9ad9b)
}

// Original geology banner, using a section of dipping strata in the
// lower half. No photographic cutouts, logos or reproduced artwork.
function banner(m,u,level,d=.18){
  const h=3.752,w=1.311,l=u-w/2,r=u+w/2;
  face(m,l,r,level,level+h,0x293749,ENAMEL,d);
  if(m.buildingLod)return;
  const f=d+.018;
  capitals(m,'GEOLOGY',u,level+3.465,f,1.09,.183,0xfff7df);
  capitals(m,'MUSEUM',u,level+3.19,f,1.056,.183,0xfff7df);
  const tones=[0xf1dac0,0xc98252,0x934f31,0x8c9f97,0x384556];
  for(let j=0;j<5;j++){
    const y=level+.21+j*.126;
    m.quad([l,y,f],[r,y+.963,f],[r,y+1.089,f],[l,y+.126,f],tones[j],ENAMEL)
  }
  for(const t of [level,level+h]){
    m.box(u,t,d,w+.155,.039,.047,bronze,ENAMEL);
    for(const x of [l,r])m.box(x,t,d/2,.05,.05,d,bronze,ENAMEL)
  }
}

function nameplate(m,x,y){
  m.box(x,y,.047,2.47,.817,.111,0x262426,ENAMEL);
  m.panel(x,y-.346,.119,2.44,.056,0xa12a29,ENAMEL);
  capitals(m,'LEWIS G WEEKS HALL',x,y+.104,.122,2.18,.137,0xfff8ec);
  capitals(m,'FOR GEOLOGICAL SCIENCES',x,y-.105,.122,2.18,.117,0xfff8ec)
}

// West-facing pairs of glazed leaves and sidelights cut back into
// the east bearing wall. The threshold is aligned to the level landing.
function entry(m,a,y){
  const x=a/2,l=x-1.04,r=x+1.04,h=y+doorHeight;
  face(m,0,a,base,y,cap,CUT_STONE);
  for(const j of [0,r]){
    const k=j===0?l:a;
    glazing(m,j,k,y,h,0,1,1,panes,GLASS);
    if(!m.buildingLod){
      face(m,j,k,y,y+.176,bronze,ENAMEL,.047);
      face(m,j,k,y+.934,y+1.017,bronze,ENAMEL,.047)
    }
  }
  face(m,0,a,h,low,dark,BUFF_BRICK,.7);
  // The glazed transom lets a full jump clear the recessed threshold.
  shelf(m,0,a,h,0,.7,0x918370,false,CUT_STONE);
  if(m.buildingLod)return glazing(m,l,r,y,h,0,2,1,panes);
  doors(m,x,y,0,1,black,panes);
  glazing(m,l,r,y+2.374,h,0,2,1,panes);
  face(m,l,l+.077,y,y+2.416,bronze,ENAMEL);
  face(m,r-.077,r,y,y+2.416,bronze,ENAMEL)
}

function opening(m,a,i){
  if(i===14)return entry(m,a,landing);
  if(i===13||i===15){
    face(m,0,a,base,landing+doorHeight,dark,BUFF_BRICK);
    return
  }
  if(i===3){
    face(m,0,a-depth,base,low,dark,BUFF_BRICK);
    face(m,a-depth,a,base,high,brown,BUFF_BRICK);
    return
  }
  if(i!==16){face(m,0,a,base,low,dark,BUFF_BRICK);return}
  face(m,0,a,base,high,brown,BUFF_BRICK);
  face(m,1.516,2.278,4.41,11.66,0x7b7671,LOUVRES,.037);
  banner(m,.755,7.096);
  if(!m.buildingLod){
    for(let j=0;j<=3;j++){
      const v=4.41+2.404*j;
      face(m,1.492,2.299,v,v+.052,cap,ENAMEL,.074)
    }
    nameplate(m,4.397,6.286)
  }
}

// Keep the upper portion of the court opening at the back of the
// bridge. The adjacent lab walls are inset above the fourth floor.
function lightwell(m,a,i){
  const h=i===6||i===7||i===8?courtTop:top;
  if(i===10||i===9){
    face(m,0,a,base,h,red,BUFF_BRICK);
    return
  }
  const n=Math.round(a/1.129);
  if(m.buildingLod===2){face(m,0,a,base,h,red,BUFF_BRICK);return}
  face(m,0,a,base,landing+.97,brown,BUFF_BRICK);
  const levels=h===top?4:3;
  for(let j=0;j<levels;j++){
    const lo=landing+.97+4.124*j,hi=j===levels-1?h:lo+4.124;
    const d=m.buildingLod?0:.134;
    const edge=lo+2.24;
    recess(m,0,a,lo,edge,d,bronze,ENAMEL);
    glazing(m,0,a,lo,edge,-d,n,1,panes);
    face(m,0,a,edge,hi,red,BUFF_BRICK);
    if(!d)continue;
    face(m,0,a,lo+.4,lo+.469,bronze,ENAMEL,-.102);
    for(let k=3;k<n;k+=3){
      const x=a*k/n;
      blade(m,x,.097,lo,edge,.026,black,ENAMEL,-d)
    }
  }
}

// The Charter entrance sits inside a tall slot between the two brick
// piers. Its paired doors face the approach from the sidewalk.
function charterEntry(m,a,lod){
  const {l,r,depth}=charterBay,x=(l+r)/2,d=lod?0:depth;
  const y=1.456,h=y+2.871;
  face(m,0,a-63.38,base,annex,red,BUFF_BRICK);
  face(m,a-63.38,l,base,top,red,BUFF_BRICK);
  face(m,r,a,base,top,red,BUFF_BRICK);
  face(m,l,r,base,y,dark,BUFF_BRICK,-d);
  face(m,l,r,h,h+1.248,bronze,ENAMEL,-d);
  face(m,l,r,17.525,top,red,BUFF_BRICK);
  glazing(m,l,r,h+1.248,17.525,-d,5,3,panes);
  if(lod)return glazing(m,l,r,y,h,0,6,1,panes);
  recess(m,l,r,base,17.525,d,brown,BUFF_BRICK);
  for(const u of [l,x+1.04]){
    const v=u===l?x-1.04:r;
    glazing(m,u,v,y,h,-d,2,1,panes);
    face(m,u,v,y+.774,y+.853,bronze,ENAMEL,.04-d)
  }
  doors(m,x,y,-d,1,bronze,panes);
  glazing(m,x-1.04,x+1.04,y+2.374,h,-d,2,1,panes);
  for(const u of [x-1.017,x+1.017])face(m,u-.053,u+.053,y,y+2.43,bronze,ENAMEL,.038-d);
  for(const k of [0,1,2]){
    const t=h+1.235+3.98*k;
    belt(m,l,r,t,t+.16,.138-d,black,ENAMEL,-d)
  }
  nameplate(m,l-1.619,y+1.614)
}

// The glazed slots face along the street from within projecting brick
// bays. Leave the large blank end walls on the Dayton and Charter sides.
function bay(m,l,r,y,t,d){
  if(m.buildingLod===2)return;
  belt(m,l,r,y,t,d,red,BUFF_BRICK);
  for(const [x,a,b] of [[l,0,d],[r,d,0]]){
    m.quad([x,y,a],[x,y,b],[x,t,b],[x,t,a],panes,IRON_SASH,1,Math.max(1,Math.round((t-y)/4.14)))
  }
  if(!m.buildingLod)face(m,l,r,t-.094,t,cap,ENAMEL,d+.026)
}

function daytonEnd(m,a,lod){
  face(m,0,a,base,top,red,BUFF_BRICK);
  if(lod===2)return;
  for(let j=0;j<4;j++)bay(m,.99+j*9.74,8.1+j*9.74,7.72,10.53,.482);
  bay(m,1.18,18.837,16.569,19.64,.94);
  bay(m,20.019,37.883,16.569,19.64,.94);
  if(!lod)for(const x of [.48,9.288,19.493,29,38.216])
    blade(m,x,.284,4.43,top,.17,brown,BUFF_BRICK)
}

function charter(m,a,lod){
  charterEntry(m,a,lod);
  if(lod===2)return;
  banner(m,a-1.754,7.062);
  for(const u of [13.2,48.7]){
    const x=a-u;
    glazing(m,x-.527,x+.527,4.72,top-.34,.045,1,4,panes);
    if(!lod)for(const v of [-.646,.646])blade(m,x+v,.254,3.564,top,.371,brown,BUFF_BRICK)
  }
  for(let j=0;j<3;j++)bay(m,a-9.37-1.495*j,a-8.564-1.495*j,7.527,10.976,.887);
  bay(m,a-27.671,a-16.426,7.519,11.578,.841);
  bay(m,a-27.671,a-16.426,17.454,20.132,1.018);
  if(!lod){
    for(const x of [a-8.11,a-28.142,a-35.274,a-46.33,a-54.952])
      blade(m,x,.227,2.431,top,.12,brown,BUFF_BRICK);
    const x=a-57.427;
    bay(m,x-1.97,x+1.97,4.328,7.683,.671);
    bay(m,x-1.97,x+1.97,10.734,14.061,.671)
  }
}

function southRail(m){
  const {l,r,d}=annexWell,c=(l+r)/2;
  m.box(c,-.879,d-.124,r-l,1.191,.248,cap,CUT_STONE,2.8,true);
  for(const u of [l+.121,r-.121])
    m.box(u,-.879,(d-.248)/2,.242,1.191,d-.248,cap,CUT_STONE,2.8,true);
  m.box(c,.123,d-.125,r-l-.198,.056,.061,bronze,ENAMEL);
  for(let i=0;i<=6;i++)
    m.box(l+.136+i*(r-l-.272)/6,-.092,d-.125,.049,.418,.049,bronze,ENAMEL,0,true)
}

function roofline(m,p,q,y,lod){
  const x=-480.432,z=744.171;
  const elbow=[-503.51,744.003],corner=[-503.681,754.11];
  const main=[...p.slice(0,6),x,z,...elbow,...p.slice(12)];
  const inner=[...q.slice(0,6),-508.184,720.61,-488.714,720.77,-488.613,700.682,
    ...q.slice(10)];
  const ledge=[...q.slice(4,12),...inner.slice(10,12),...inner.slice(8,10),...inner.slice(6,8)];
  const south=[x,z,...p.slice(6,8),...corner,...elbow];
  const west=[...elbow,...corner,...p.slice(8,14)];
  m.flat([main,inner],y+top,roof,10,4);
  m.flat([ledge],y+courtTop,roof,10,4);
  m.flat([south],y+annex,0x948a79,10,4);
  m.flat([west],y+8.76,0x908678,10,4);
  elevations(m,main,y,(a,i)=>{
    if(i===4||i===5)face(m,0,a,i===4?annex:8.76,top,red,BUFF_BRICK);
    if(lod===0)belt(m,0,a,top-.116,top+.037,.06,cap,ENAMEL)
  });
  elevations(m,south,y,(a,i)=>{
    if(i===3)face(m,0,a,8.76,annex,red,BUFF_BRICK)
  });
  elevations(m,inner,y,(a,i)=>{
    if(i<3||i>6)return;
    face(m,0,a,courtTop,top,red,BUFF_BRICK);
    if(!lod)glazing(m,.55,a-.55,courtTop+1.02,top-1.31,.041,Math.round(a/1.35),1,panes)
  });
  if(lod!==0)return;
  // Low mechanical equipment on the two service roofs.
  m.at(-479.4,y+top,680.8,daytonAngle);
  for(const [u,v,w,d] of [[51,3.31,11.5,1.23],[47.61,7.56,1.35,4.61],[52.43,7.4,1.4,3.8],
    [41.55,28.98,1.74,3.61],[31.88,42.24,1.34,3.15],[4.32,49,1.97,1.55]]){
    m.box(u,.47,-v,w,.94,d,0xacaea8,ENAMEL,2,true);
    m.box(u,.998,-v,w+.13,.12,d+.11,0xddd7c4,ENAMEL,2,true)
  }
  m.at()
}

export function weeksHall(m,b,w,lod){
  const y=b[3],[p,q]=b[6],ground=weeksBase(b[6]);
  bridge(m,y,q);
  if(!lod){
    // Low hedging between the walk and the west end wall.
    shrubs(m,w,-506.52,674.115,13.12,15,.664,389);
    const {x,z,end,top}=charterWall;
    const d=end-z,center=(z+end)/2;
    m.box(x-.12,top-1.238,center,.24,2.36,d,0xb9aa95,CUT_STONE,2.84,true);
    m.box(x-.126,top-.076,center,.301,.152,d+.09,0xd7cebd,CUT_STONE,2.84,true);
    for(const v of [z+.127,end-.127])m.box(x-1.254,top-1.167,v,2.49,2.323,.248,0xb9aa95,CUT_STONE,3,true)
  }
  elevations(m,ground,y,(a,i)=>{
    if(i===2)return daytonEnd(m,a,lod);
    if(i===3||i>=11&&i<=16)return opening(m,a,i);
    if(i>=4&&i<=10)return lightwell(m,a,i);
    if(i===18)return charter(m,a,lod);
    if(i===19){
      face(m,0,6.52,base,8.76,red,BUFF_BRICK);
      face(m,6.52,a,base,annex,red,BUFF_BRICK);
      if(!lod)southRail(m);
      return
    }
    const t=i===20||i===21?8.76:top;
    face(m,0,a,base,t,red,BUFF_BRICK);
    if(!lod&&(i===1||i>=22)){
      const f=i===1?5.04:1.34;
      for(let j=0;j<3;j++)glazing(m,1.56,a-1.43,f+4.293*j,f+1.892+4.293*j,
        .048,Math.round(a/1.32),1,panes)
    }
  });
  // Rear edge of the windowed bridge, visible across the internal court.
  const [x,z]=dayton(museumWest,12.592);
  m.at(x,y,z,Math.atan2(q[1]-z,q[0]-x));
  const a=Math.hypot(q[0]-x,q[1]-z);
  face(m,0,a,low,12.62,brown,BUFF_BRICK);
  glazing(m,0,a,12.62,high,0,7,1,panes);
  face(m,0,a,high,top,red,BUFF_BRICK);
  m.at();
  roofline(m,p,q,y,lod)
}
