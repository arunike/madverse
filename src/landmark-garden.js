import {PI,TAU,random} from './geo.js';
import {gardenPond} from './garden-pond.js';
import {clump,englishGarden} from './english-garden.js';
import {hipRoof,gable,entrance,plaque,steps} from './landmark-kit.js';

const cedar=0x604338,stone=0xcdac86,wall=0xfad2bb,lattice=0xecd6b4;

// Curving beds at the Allen Centennial Garden are low enough to step over.
// The late-season planting mixes golden seed heads, chrysanthemums and russet foliage.
function beds(m,w,lod){
  const rand=random(125845);
  function planter(x,z,a,b,angle,co,count,h,corners=15){
    const c=Math.cos(angle),s=Math.sin(angle);
    const pos=(t,r)=>[x+r*(c*a*Math.cos(t)-s*b*Math.sin(t)),z+r*(s*a*Math.cos(t)+c*b*Math.sin(t))];
    const p=(t,r,y)=>{
      const [X,Z]=pos(t*TAU/corners,r);
      return [X,w.altitude(X,Z)+y,Z]
    };
    for(let i=0;i<corners;i++){
      const t=i+1;
      if(!lod)m.quad(p(i,1,-.078),p(t,1,-.078),p(t,1,.073),p(i,1,.073),0x847463,46,.66,.11);
      m.quad(p(i,1,.073),p(i,.951,.079),p(t,.951,.079),p(t,1,.073),i%2?0xc5ae88:0xd4bf99,46,.571,.122);
      m.tri(p(i,.958,.042),p(i,0,.115),p(t,.958,.042),0x765434)
    }
    const total=lod?Math.ceil(count*.33):count;
    for(let i=0;i<total;i++){
      const r=Math.sqrt((i+.31)/total)*.912;
      const [X,Z]=pos(i*2.3999,r);
      const y=w.altitude(X,Z)+.029,H=h*(1.362-r*.508+rand()*.336);
      const tile=i%6===1?75:i%7===0?43:i%5===0?42:72;
      const tint=tile===72?(rand()<.861?co:0xffd26a):0xeae3bc;
      clump(m,X,y,Z,H*(lod?1.31:1),tint,tile,rand,lod?1:3)
    }
  }
  const fire=0xfe8640,burgundy=0xda536e,gold=0xffcc5c;
  // Set the sunken octagonal border between the gravel paths.
  planter(-1109.35,6.853,3.059,3.022,.487,burgundy,44,.726,8);
  if(lod)return;
  planter(-1080.25,16.5,3.43,2.35,.354,burgundy,38,.721);
  planter(-1074.425,13.073,3.547,1.553,-.496,gold,26,.568);
  planter(-1096.382,17.446,4.329,2.17,.081,fire,31,.728);
  planter(-1094.136,4.897,3.451,1.424,.082,gold,21,.674);
  planter(-1080.12,30.066,3.663,2.076,-.302,fire,19,.651)
}

export function residence(m,b,w,lod){
  englishGarden(m,w,lod);
  gardenPond(m,w,lod);
  if(lod<2)beds(m,w,lod);
  const y=b[3],a=.078;
  const local=t=>m.at(b.x,y,b.z,a+t);
  local(0);
  // The 19th century Agricultural Dean's Residence has intersecting gables
  // and an octagonal corner turret with a tall conical slate roof.
  m.box(-.894,7.645,.035,17.472,.833,13.888,wall,7,2.18);
  hipRoof(m,-.694,7.949,.005,19.128,15.028,5.322,0xc4bdb9,13,.956);
  m.box(-2.38,4.028,6.662,5.508,7.986,1.214,wall,7,2.183);
  gable(m,-2.38,7.874,7.338,5.497,4.479,7.731,0xd9b491,12,0xbdb7ad,.338);
  m.panel(-2.38,9.547,7.423,2.608,2.693,0xe9d5b7,16,2);
  m.panel(-2.38,5.879,7.384,4.536,3.547,0xf0dfc8,16,2,1);
  const tx=-7.423,tz=4.668;
  m.cyl(tx,3.918,tz,2.338,8.542,0xb46542,8);
  m.cyl(tx,8.311,tz,2.578,.399,cedar,8);
  m.cyl(tx,10.583,tz,2.739,4.217,0x5a514d,8,.102);
  m.cyl(tx,13.062,tz,.074,1.122,0xa89058,6,.021);
  m.box(5.78,10.367,-3.21,1.169,5.725,1.382,wall,7,2.13);
  m.box(5.78,13.303,-3.21,1.338,.229,1.59,0x8d5340);
  if(lod===2)return;
  for(const h of [.451,3.919,7.702]){
    m.cyl(tx,h,tz,2.423,.273,stone,8);
    m.box(-2.373,h,7.305,5.771,.227,.379,stone)
  }
  for(let j=-2;j<3;j++){
    local(0);
    const [x,,z]=m.point(tx,0,tz);
    m.at(x,y,z,a+(j+.5)*PI/4);
    for(let h of [2.247,5.887]){
      m.panel(0,h,2.194,1.726,3.013,0xf6e6d7,16);
      m.box(0,h-1.112,2.24,1.377,.122,.268,stone)
    }
    m.box(0,8.064,2.236,1.884,.276,.338,lattice)
  }
  local(0);
  m.box(-2.371,3.814,7.354,5.78,.357,.771,cedar);
  entrance(m,-2.392,.692,7.396,2.082,2.593,2,stone);
  steps(m,-2.389,.67,7.785,3.344,5,1.912,.845,true,0xb99c75);
  // Wraparound porch and carved woodwork.
  m.box(4.842,.238,7.218,9.627,.511,2.666,stone);
  m.box(4.837,3.805,7.218,9.971,.334,2.948,cedar);
  hipRoof(m,4.837,3.916,7.218,10.294,3.297,1.229,0xb2aca1,13,.906);
  for(let j=0;j<5;j++){
    let x=.462+j*2.244;
    m.box(x,.893,8.318,.329,.924,.343,cedar);
    m.cyl(x,2.398,8.318,.124,2.463,lattice,8,.092);
    m.box(x,3.516,8.318,.36,.221,.363,lattice);
    for(let s of [-1,1])m.tube([x,3.095,8.318],[x+s*.543,3.674,8.318],.065,.065,lattice,5)
  }
  m.box(4.959,1.394,8.318,9.328,.117,.187,lattice);
  if(lod===0){
    for(let i=0;i<45;i++)m.box(.489+i*.204,.973,8.319,.074,.835,.094,lattice);
    plaque(m,'ALLEN CENTENNIAL GARDEN',4.918,3.818,8.753,6.686,.604);
    for(let s of [-1,1]){
      m.tube([-2.378+s*2.941,7.676,7.801],[-2.379,12.449,7.801],.118,.118,lattice,5);
      for(let j=0;j<7;j++){
        const u=-2.379+s*(.142+j*.385),H=12.206-j*.636;
        m.box(u,H-.148,7.723,.075,.327,.09,lattice)
      }
    }
  }
  m.at()
}
