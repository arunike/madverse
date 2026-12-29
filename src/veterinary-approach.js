// Easterday Lane. Keep both sides of the through walk open. Dimensions
// for the emergency stair, adjacent ramp and marker boards are estimates.
import {CUT_STONE,ENAMEL,STAIR,PAVING,capitals} from './landmark-surfaces.js';
import {emergency,markers,lights} from './veterinary-site.js';
import {shrubs} from './landmark-planting.js';
import {address} from './street-kit.js';

const slab=0xbbb2a2,cap=0xd1c9b9,steel=0x918e87;
function emergencyWalk(m){
  const {edge,door,center,half,base,top,start,north,south,run}=emergency;
  const left=center-half,right=center+half;
  const width=door-edge;
  const stair=edge+run;
  // The cheek walls rise a little above the slab, next to a continuous
  // landing at both the stair head and the top of the ramp.
  const landing=(l,r,z,Z,h,co)=>{
    m.box((r+l)/2,(h+1.56)/2,(z+Z)/2,r-l,h-1.56,Z-z,co,CUT_STONE,1.88,true);
    if(!m.buildingLod)m.quad([l,h+.009,Z],[r,h+.009,Z],[r,h+.009,z],[l,h+.009,z],cap,PAVING,(r-l)/1.43,(Z-z)/1.43)
  };
  landing(stair,door,north,south,top,slab);
  for(const [z,Z] of [[north,left],[right,south]])landing(edge,stair,z,Z,top,slab);
  m.quad([edge,top,north],[door,top,north],[door,base,start],[edge,base,start],cap,PAVING,width/1.266,(north-start)/1.266);
  m.box((edge+door)/2,top-.265,south-.07,width,.902,.14,slab,CUT_STONE);
  for(const x of [edge,door]){
    const l=x-(x===edge?.084:.02),r=x+(x===edge?.02:.084);
    m.quad([l,base+.12,start],[l,top+.12,north],[r,top+.12,north],[r,base+.12,start],slab,CUT_STONE);
    for(const [X,z,Z,y,h] of [[l,start,north,base,top],[r,north,start,top,base]])
      m.quad([X,1.69,z],[X,1.69,Z],[X,h+.12,Z],[X,y+.12,z],slab,CUT_STONE);
    if(m.buildingLod)continue;
    for(const t of [.41,.985])m.tube([x,base+t,start+.36],[x,top+t,north],.028,.028,steel,6,ENAMEL);
    for(let i=0;i<=5;i++){
      const z=start+.36+i*(north-start-.36)/5,y=base+i*(top-base)/5;
      m.tube([x,y,z],[x,y+.985,z],.031,.031,steel,6,ENAMEL)
    }
  }
  if(m.buildingLod){
    m.quad([edge,base,right],[stair,top,right],[stair,top,left],[edge,base,left],slab,PAVING,1,2);
    return
  }
  for(let i=1;i<=4;i++){
    const x=edge+run*(i-1)/4,X=edge+run*i/4,h=base+(top-base)*i/4;
    m.quad([x,h,right],[X,h,right],[X,h,left],[x,h,left],cap,STAIR,.5,1);
    m.quad([x,h-.196,left],[x,h-.196,right],[x,h,right],[x,h,left],slab,STAIR,2,1);
    m.quad([x,h+.003,right],[x+.045,h+.003,right],[x+.045,h+.003,left],[x,h+.003,left],0x97938c,ENAMEL)
  }
  for(const z of [left-.084,right+.084]){
    const Z=z<left?z-.09:z+.09;
    m.box((edge+stair)/2,top+.018,Z,run+.043,.205,.326,slab,CUT_STONE);
    for(const [x,y] of [[edge+.083,base+1.13],[stair+.061,top+1.13]])m.tube([x,top,z],[x,y,z],.036,.036,steel,7,ENAMEL);
    m.tube([edge+.083,base+1.13,z],[stair+.061,top+1.13,z],.037,.037,steel,7,ENAMEL);
    m.tube([stair+.057,top+1.13,z],[stair+.39,top+1.13,z],.037,.037,steel,7,ENAMEL)
  }
}

function marker(m,w,x,z,a,width,red){
  m.at(x,w.altitude(x,z),z,a);
  m.box(0,1.146,0,width,1.137,.097,0x302c29,ENAMEL);
  for(const s of [-1,1])m.box(s*width/2,.812,0,.102,2.058,.124,0x969798,ENAMEL);
  if(m.buildingLod)return;
  const ivory=0xfff6e8;
  if(red){
    m.panel(0,1.538,.055,width-.1,.277,0xa91426,ENAMEL);
    capitals(m,'EMERGENCY',0,1.537,.082,width*.56,.177,ivory);
    capitals(m,'SMALL ANIMAL HOSPITAL',0,1.256,.082,width*.81,.128,ivory);
    capitals(m,'LARGE ANIMAL HOSPITAL',0,1.052,.082,width*.81,.124,ivory);
    capitals(m,'SCHOOL OF VETERINARY MEDICINE',0,.847,.082,width*.81,.116,ivory)
  }else{
    m.panel(0,.646,.054,width-.107,.082,0x9a1123,ENAMEL);
    capitals(m,'SMALL ANIMAL HOSPITAL',0,1.29,.078,width*.88,.187,ivory);
    capitals(m,'NORTH BUILDING',0,1.08,.078,width*.542,.147,ivory);
    address(m,'515',-.842,.855,.078,.119,ivory);
    capitals(m,'EASTERDAY LANE',.194,.855,.078,width*.589,.141,ivory)
  }
}

function forecourt(m,w){
  // Short column at the drop-off. The taller lamps light the walk
  // along Observatory, on the grass side of the path.
  const iron=0x333435;
  for(const [i,[x,z]] of lights.entries()){
    const h=i?6.73:4.71,y=w.altitude(x,z);
    m.tube([x,y-.086,z],[x,y+h,z],.093,.074,iron,m.buildingLod?5:8,ENAMEL);
    if(m.buildingLod)continue;
    m.box(x,y+.056,z,.294,.232,.294,slab,CUT_STONE,0,true);
    if(i){
      m.box(x,y+h-.117,z-.372,.471,.162,1.01,iron,ENAMEL);
      m.box(x,y+h-.223,z-.513,.386,.052,.633,0xbab8a2,ENAMEL)
    }else{
      m.cyl(x,y+h,z,.118,.342,iron,8,.118,ENAMEL);
      m.cyl(x,y+h-.139,z,.129,.049,0xccc9ae,8,.129,ENAMEL,false)
    }
  }
  // Low planter visible below the north window band.
  m.box(-1671.555,2.104,71.755,13.57,.817,.37,slab,CUT_STONE,2.9,true);
  m.box(-1671.555,2.54,71.755,13.652,.113,.423,cap,CUT_STONE,2.9,true);
  if(m.buildingLod)return;
  shrubs(m,w,-1671.39,72.47,12.58,6,.847,293,2.39);
  shrubs(m,w,-1715.6,73.43,9.54,5,.813,679);
  m.flat([[-1733.82,136.77,-1730.43,136.49,-1730.16,144.19,-1733.18,144.47,
    -1733.92,143.51]],2.055,0x725c4d,10,.76);
  m.at(-1731.12,0,140.36,Math.PI/2);
  shrubs(m,w,0,0,7.32,5,.677,105,2.055);
  m.at()
}

export function veterinaryApproach(m,w){
  if(m.buildingLod===2)return;
  emergencyWalk(m);
  for(const args of markers)marker(m,w,...args);
  m.at();
  forecourt(m,w);
  if(m.buildingLod)return;
  // Rectangular pavers under the main glazed canopy, set into the drop-off.
  m.flat([[-1733.76,144.57,-1730.08,144.31,-1730.39,136.45,-1724.01,136,
    -1722.44,152.21,-1731.94,152.98,-1733.76,150.88]],2.036,0xb6b3ab,PAVING,.82);
  // Contrasting strip across the vehicle edge of the forecourt.
  m.flat([[-1733.73,144.6,-1733.15,144.57,-1733.19,151.09,-1733.73,150.87]],
    2.062,0xb77850,PAVING,.31)
}
