// The old warehouse has a corrugated metal skin, folded roofs and
// two large roof lanterns. The open red frames stand over a raised
// terrace. See tests/art-lofts.md for the UW photos and survey.
import {loftsAngle,back,doorsAt,landing,tail} from './art-lofts-site.js';
import {low,rise,roof,loftsPlan,lanterns,lanternShells,wallSections} from './art-lofts-roof.js';
import {elevations} from './district-kit.js';
import {face,belt,shelf,glazing,doors} from './landmark-corridor-kit.js';
import {ENAMEL,COLUMN,CUT_STONE,GLASS,IRON_SASH,LOUVRES,MILK_GLASS} from './landmark-surfaces.js';
import {loftsDeck} from './art-lofts-deck.js';

const cladding=0xa8a69e,cream=0xe2dcd2,aluminium=0xbdbbb2,slate=0x484d50;
const graphite=0x5b5c5a,smoke=[.789,.886,.928];

function rooflights(m){
  if(m.buildingLod)return lanternShells(m,graphite,slate,0x8a9ba0);
  lanternShells(m,graphite,slate,0xc0dbdd,ENAMEL,IRON_SASH);
  for(const {l,r,z,d,y,t,v} of lanterns){
    for(let j=0;j<=7;j++){
      const x=l+(r-l)*j/7,h=y+(t-y)*j/7;
      m.box(x,h+.022,v,.068,.078,d-z+.082,aluminium,ENAMEL,0,true)
    }
    for(let j=0;j<=5;j++){
      const a=z+(d-z)*j/5;
      m.quad([l,y+.046,a],[r,t+.046,a],[r,t+.046,a-.114],[l,y+.046,a-.114],cream,ENAMEL)
    }
  }
  for(const [u,a,b] of [[-14.32,-39.66,-7.04],[17.14,-46.82,-5.06],[18.85,-48.28,-18.51]]){
    const y=rise(u)+.169;
    m.box(u,y-.193,(a+b)/2,1.55,.347,b-a,aluminium,ENAMEL,0,true);
    m.quad([u-.736,y,b],[u+.736,y,b],[u+.736,y,a],[u-.736,y,a],0xc2dce1,IRON_SASH,1,Math.round(b-a))
  }
  for(const [u,v,h] of [[34.12,-43.32,14.22],[36.4,-28.49,11.28],[37.66,-42.83,13.41],
    [40.12,-44.76,13.33],[43.97,-28.67,11.19],[45.01,-46.91,11.25],[-11.85,-10.7,11.36]]){
    m.cyl(u,(h+8)/2,v,.21,h-8,aluminium,6,.21,ENAMEL,false);
    m.cyl(u,h,v,.294,.173,graphite,6,.294,ENAMEL)
  }
  for(const [u,v,w,d,h] of [[37.6,-43.74,4.65,3.71,10.98],[38.15,-28.52,2.88,3.14,10.96],
    [-9.73,-12.2,4.73,1.13,11.17],[22.04,-56.64,1.55,3.45,10.36]]){
    m.box(u,(h+8)/2,v,w,h-8,d,0x98999a,LOUVRES,0,true);
    m.box(u,h,v,w+.109,.11,d+.109,cream,ENAMEL,0,true)
  }
}

// The west studio wing is lit by a high ribbon interrupted by panels
// and a separate series of narrow windows just above the bike rails.
function studios(m,len){
  if(m.buildingLod){
    glazing(m,len-12.93,len-.73,6.06,7.15,.03,8,1,0x475559,0);
    return
  }
  for(const [a,b,n] of [[11.21,7.45,3],[5.32,1.53,4]]){
    glazing(m,len-a,len-b,6.24,7.076,.033,n,1,smoke);
    face(m,len-a-.048,len-b+.048,6.073,6.274,cream,ENAMEL,.06)
  }
  for(const [a,b] of [[12.95,11.21],[7.45,5.32],[1.53,.59]])
    face(m,len-a,len-b,6.074,7.076,cream,ENAMEL,.033);
  for(const y of [6.04,7.071])belt(m,len-12.98,len-.55,y,y+.04,.117,aluminium,ENAMEL);
  for(const j of [1.71,7.74,14.41]){
    const x=len-j;
    face(m,x-.34,x+.34,2.947,5.08,cream,ENAMEL,.049);
    glazing(m,x-.26,x+.26,3.27,5.019,.075,1,1,smoke);
    belt(m,x-.337,x+.337,2.94,3.046,.132,aluminium,ENAMEL)
  }
}

// The edge remains level over the first two roof valleys. The metal
// cap continues south beyond the loading dock to the step in the roof.
function parapet(m,length,d){
  face(m,0,length,7.42,9.976,cladding,ENAMEL,d+.059);
  m.box(length/2,9.431,d-.22,length,1.074,.442,cream,ENAMEL,0,true);
  m.box(length/2,9.991,d-.217,length+.038,.105,.594,aluminium,ENAMEL,0,true);
  for(let u=2.139;u<length;u+=2.139)
    face(m,u,u+.017,7.47,9.947,0x948f88,ENAMEL,d+.068)
}

function visitor(m){
  const x=doorsAt,h=landing+2.975;
  if(m.buildingLod){
    glazing(m,x-1,x+1,landing,h,back+.083,2,1,0x364447,0);
    glazing(m,3.816,6.191,landing,h,back+.083,1,5,0x5d6968,0);
    return
  }
  face(m,0,8.26,2.04,7.42,cream,ENAMEL,back+.033);
  for(const u of [.556,2.92,3.624,7.231,8.204])
    face(m,u,u+.019,landing,6.98,0xafa89e,ENAMEL,back+.037);
  face(m,0,8.26,6.108,6.124,0xaca59b,ENAMEL,back+.037);
  parapet(m,tail,back);
  face(m,8.26,tail,7.04,7.42,cladding,ENAMEL,back+.059);
  m.box(-.088,9.524,1.067,.223,.942,9.183,cream,ENAMEL,0,true);
  m.box(-.088,9.992,1.067,.289,.106,9.251,aluminium,ENAMEL,0,true);
  for(const u of [.085,tail-.035])m.box(u,8.52,back+.06,.066,2.95,.045,aluminium,ENAMEL,0,true);
  doors(m,x,landing+.007,back+.041,1,aluminium,smoke);
  glazing(m,x-.94,x+.94,landing+2.474,h,back+.07,2,1,smoke,GLASS);
  face(m,x-.978,x+.978,h,h+.074,aluminium,ENAMEL,back+.092);
  m.box(3.32,4.45,back+.085,.175,.211,.068,aluminium,ENAMEL);
  m.panel(3.32,4.45,back+.124,.115,.144,0x51575c,ENAMEL);
  m.cyl(3.238,3.554,back+1.082,.092,1.04,aluminium,7,.092,ENAMEL,false);
  m.cyl(3.238,4.024,back+1.082,.099,.077,graphite,7,.099,ENAMEL,false);
  m.cyl(3.238,4.113,back+1.082,.108,.11,aluminium,7,.032,ENAMEL);
  // Sectional glass loading doors. The second is beside the lift.
  for(const [l,r] of [[3.71,6.29],[12.49,14.79]]){
    face(m,l,r,landing,6.104,graphite,ENAMEL,back+.054);
    face(m,l+.103,r-.103,landing,6.076,aluminium,ENAMEL,back+.078);
    for(let j=0;j<5;j++){
      const y=3.267+j*.566;
      glazing(m,l+.207,r-.207,y,y+.448,back+.111,1,1,smoke,GLASS)
    }
  }
  // Cream return with the recessed yellow-green panel visible at left.
  m.quad([.06,2.31,back],[.06,2.31,1.94],[.06,7.02,1.94],[.06,7.02,back],0xb8af42,ENAMEL);
  m.box(.074,6.907,-.76,.143,.16,5.44,cream,ENAMEL);
  m.box(.089,4.959,1.959,.193,3.836,.104,cream,ENAMEL);
  m.box(.064,7.128,.063,.162,.437,7.23,cream,ENAMEL);
  m.box(5.08,7.256,back+1.132,10.15,.55,2.29,cream,ENAMEL);
  belt(m,0,10.21,7.418,7.543,back+2.319,aluminium,ENAMEL,back+2.16);
  for(let i=1;i<8;i++)face(m,i*1.27,i*1.27+.015,7.013,7.431,0x8c877c,ENAMEL,back+2.284);
  for(const u of [1.05,2.47,4.88,6.63,9.29]){
    m.box(u,6.97,back+1.07,.218,.033,.215,graphite,ENAMEL);
    shelf(m,u-.07,u+.07,6.949,back+.997,back+1.14,0xffe6b5,false,MILK_GLASS)
  }
  for(const y of [6.61,8.98]){
    m.box(7.58,y,back+.105,.545,.311,.168,graphite,ENAMEL);
    face(m,7.369,7.791,y-.096,y+.096,0xdbe7e6,MILK_GLASS,back+.191)
  }
}

function perimeter(m,p){
  const detailed=!m.buildingLod;
  elevations(m,p,0,(len,index)=>{
    wallSections(m,len,(l,r,a,b)=>{
      const h=index>=9&&index<=11?low:.24;
      const wall=index===3;
      m.quad([l,h,0],[r,h,0],[r,b,0],[l,a,0],wall?cream:cladding,detailed?(wall?ENAMEL:COLUMN):0,(r-l)/4.66,1);
      if(!detailed)return;
      m.quad([l,a-.112,.043],[r,b-.112,.043],[r,b+.046,.043],[l,a+.046,.043],aluminium,ENAMEL);
      if(!wall&&h<1)belt(m,l,r,.41,2.535,.018,0x85827b,CUT_STONE)
    });
    if(index===4)studios(m,len);
    // The corridor exits shown on the Art Department floor plan.
    if(detailed&&(index===5||index===0)){
      const x=index===5?len*.592:len*.278,y=index===5?2.847:2.633;
      face(m,x-1.08,x+1.08,y-.61,y+2.49,graphite,ENAMEL,.052);
      for(const hand of [-1,1]){
        const u=x+.494*hand;
        face(m,u-.482,u+.482,y-.49,y+2.356,0x888784,ENAMEL,.063);
        glazing(m,u-.185,u+.185,y+1.21,y+1.853,.074,1,1,smoke,GLASS)
      }
      belt(m,x-1.14,x+1.14,y+2.489,y+2.552,.183,aluminium,ENAMEL)
    }
    if(detailed&&index===1){
      parapet(m,35.84-tail,0);
      for(const u of [7.031,20.78]){
        m.box(u,7.327,.105,.58,.311,.168,graphite,ENAMEL);
        face(m,u-.211,u+.211,7.239,7.423,0xdbe7e6,MILK_GLASS,.191)
      }
      for(const d of [21.04,27.11,32.87]){
        face(m,d-.41,d+.41,3.06,5.075,aluminium,ENAMEL,.043);
        glazing(m,d-.338,d+.338,3.42,5.025,.064,1,1,smoke)
      }
    }
  })
}

export function artLofts(m,b,lod){
  const [main,apron]=loftsPlan(b);
  roof(m,main,slate);
  perimeter(m,main);
  m.flat([apron],low,0xc1bcb1,10,4.57);
  elevations(m,apron,0,(len,i)=>{
    if(i>0&&i<=3)face(m,0,len,.26,low,cladding,lod?0:COLUMN)
  });
  m.at(347.3,0,868.8,loftsAngle);
  rooflights(m);
  visitor(m);
  loftsDeck(m);
  m.at()
}
