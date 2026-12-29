// Middleton Building, 1305 Linden Drive. UW's north view and the south
// garden photo show matching precast window hoods with low opening lights.
// See docs/teaching.md for views, grade data and estimated details.
import {capitals,IRON_SASH,GRANITE,ENAMEL,BUFF_BRICK,LOUVRES} from './landmark-surfaces.js';
import {face,shelf,doors} from './landmark-corridor-kit.js';
import {elevations,soffit,curtain} from './district-kit.js';
import {entrance,lobby,returnX,returnZ,supports,gardenWalls,benches,rack} from './district-middleton-site.js';

const cast=0xcfc6b8,edge=0xe0d8ca,shade=0x81776b,brick=0x564342,
      brown=0x392e2b,metal=0x393630,glass=0xced3d3,lower=0x9a9d9b;
const ceiling=2.84,belt=3.32,cap=11.32;

// A single deep, chamfered box surrounds each large pane and the
// separate narrow light below it. The lower sill and diagonal head
// span the depth of the box. All four corners reach the rear glazing.
function bay(m,x,b){
  const l=x-1.201,r=x+1.201,L=x-1.027,R=x+1.027;
  const y=b+.531,t=b+3.448,d=-.607;
  m.quad([l,y,0],[L,y,d],[L,t-.59,d],[l,t,0],0xb4aca2,GRANITE);
  m.quad([R,y,d],[r,y,0],[r,t,0],[R,t-.59,d],0xb4aca2,GRANITE);
  shelf(m,l,r,y,d,0,0xbab3a9,true,GRANITE);
  m.quad([l,t,0],[L,t-.59,d],[R,t-.59,d],[r,t,0],shade,GRANITE);
  m.panel(x,b+2.083,d,R-L,1.552,glass,IRON_SASH);
  m.panel(x,b+.795,d,R-L,.528,lower,IRON_SASH,2,1);
  // The divider projects just far enough to shed water over the vent.
  const a=x-1.157,c=x+1.157;
  shelf(m,a,c,b+1.059,d,-.166,shade,false,GRANITE);
  face(m,a,c,b+1.059,b+1.307,cast,GRANITE,-.166);
  shelf(m,a,c,b+1.307,d,-.166,edge,true,GRANITE)
}

function longWall(m,lod){
  const start=1.4,pitch=2.68;
  for(const u of [0,41.6]){
    face(m,u,u+start,belt,3.99,edge,GRANITE);
    face(m,u,u+start,3.99,10.84,brick,BUFF_BRICK);
    face(m,u,u+start,10.84,cap,cast,GRANITE)
  }
  if(lod){
    face(m,start,43-start,belt,cap,cast,GRANITE);
    for(let row=0;row<2;row++){
      const y=3.52+row*3.68;
      if(lod===2){
        m.panel(21.5,y+2.083,.038,40.2,1.657,glass,IRON_SASH,15,1);
        m.panel(21.5,y+.795,.038,40.2,.437,lower,IRON_SASH,30,1)
      }else for(let i=0;i<15;i++){
        const x=start+(i+.5)*pitch;
        m.panel(x,y+2.083,.043,2.142,1.552,glass,IRON_SASH);
        m.panel(x,y+.795,.043,2.142,.528,lower,IRON_SASH,2,1)
      }
    }
    return
  }
  for(let i=0;i<=15;i++){
    const u=start+i*pitch;
    face(m,i?u-.139:u,i<15?u+.139:u,belt,cap,cast,GRANITE);
    if(i&&i<15)m.panel(u,(belt+cap)/2,.006,.017,cap-belt,edge,ENAMEL);
    if(i===15)break;
    const x=u+pitch/2;
    let low=belt;
    for(const b of [3.52,7.2]){
      face(m,x-1.201,x+1.201,low,b+.531,cast,GRANITE);
      bay(m,x,b);low=b+3.448
    }
    face(m,x-1.201,x+1.201,low,cap,cast,GRANITE)
  }
}

// Square tapered piers with a narrow dark bearing directly under the slab.
function pier(m,x,z,lod){
  const low=.742,high=.471,t=lod?ceiling:ceiling-.117;
  const corner=(i,r,h)=>[x+(i===0||i===3?-r:r),h,z+(i<2?r:-r)];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    m.quad(corner(i,low,-.057),corner(j,low,-.057),
      corner(j,high,t),corner(i,high,t),edge,GRANITE)
  }
  if(!lod){
    m.box(x,t+.058,z,.846,.119,.846,metal,ENAMEL,0,true);
    shelf(m,x-high,x+high,t,z-high,z+high,shade,true,GRANITE)
  }
}

function entry(m,lod,a,x){
  const r=x+1.044,l=x-1.044;
  face(m,0,a,-.87,.073,brown,ENAMEL);
  curtain(m,0,l,.073,ceiling,Math.round(l/1.27),1,lod,0,lower);
  curtain(m,r,a,.073,ceiling,Math.round((a-r)/1.27),1,lod,0,lower);
  face(m,l,r,.073,ceiling,metal,ENAMEL);
  doors(m,x,0,.01,1,brown,0xd2dbdd);
  m.panel(x,2.609,.034,r-l-.093,.403,glass,IRON_SASH,2,1);
  if(!lod){
    m.panel(x,2.426,.063,r-l,.129,metal,ENAMEL);
    m.box(x+1.26,.91,.073,.159,.178,.119,0x817f74,ENAMEL);
    m.panel(x+1.26,.91,.138,.093,.111,0x445d7d,ENAMEL)
  }
}

function groundFloor(m,b,lod){
  const {west,east,north,south}=lobby,base=b[3];
  m.at(east,base,north,Math.PI);
  entry(m,lod,east-west,east-entrance[0]);
  if(!lod){
    capitals(m,'MIDDLETON',east-west-.664,1.426,.029,1.056,.13,0xf5eee1);
    capitals(m,'BUILDING',east-west-.664,1.272,.029,.946,.13,0xf5eee1)
  }
  m.at(west,base,south);
  entry(m,lod,returnX-west,entrance[0]-west);
  for(const [x,z,a,len] of [[west,north,Math.PI/2,south-north],[east,returnZ,-Math.PI/2,returnZ-north]]){
    m.at(x,base,z,a);
    face(m,0,len,-1.11,.085,brown,ENAMEL);
    curtain(m,0,len,.085,ceiling,Math.round(len/1.38),1,lod,0,lower)
  }
  // The basement is exposed where the service drive and the sunken
  // garden descend from the lobby. Continue the brick around both ends.
  const wall=(x,z,a,len)=>{
    m.at(x,base,z,a);
    face(m,0,len,-4.53,-.25,brick,BUFF_BRICK);
    face(m,0,len,-.25,.078,cast,GRANITE);
    face(m,0,len,.078,ceiling,brick,BUFF_BRICK)
  };
  wall(returnX,south,Math.PI/2,259.3-south);
  wall(returnX,259.3,0,-646.2-returnX);
  if(lod<2)for(let j=0;j<3;j++){
    const x=4.48+j*8.04;
    m.panel(x,1.44,.023,6.127,2.141,lower,IRON_SASH,5,1)
  }
  wall(-646.2,259.3,-Math.PI/2,259.3-returnZ);
  wall(-646.2,returnZ,Math.PI,-646.2-east);
  m.at(0,base,0);
  for(const [x,z] of supports)pier(m,x,z,lod);
  m.at()
}

function surroundings(m,lod){
  for(const [x,z,X,Z,h] of gardenWalls){
    const u=(x+X)/2,v=(z+Z)/2,b=z<240?13.72:10.62;
    m.box(u,(b+h-.12)/2,v,X-x,h-.12-b,Z-z,brick,BUFF_BRICK,1,true);
    if(!lod)m.box(u,h-.06,v,X-x,.12,Z-z,edge,GRANITE,0,true)
  }
  if(lod)return;
  // Two backless benches on Linden. The cycle rack is on the
  // lower walk behind their retaining wall in the 2026 aerial.
  for(const x of benches){
    m.box(x,16.289,220,2.56,.157,.62,0x643f33,ENAMEL);
    for(const side of [-1,1])m.box(x+side*.905,15.95,220,.175,.53,.56,brick,GRANITE,0,true)
  }
  const c=0x919a9d,rails=[rack.z-rack.depth/2,rack.z+rack.depth/2];
  for(const z of rails)m.box(rack.x,14.54,z,rack.length,.068,.067,c,ENAMEL);
  for(let i=-17;i<=17;i++){
    const x=rack.x+i*.52;
    for(const z of rails){
      // Open-ended rectangular tube. The top rail covers the ends.
      const base=14.025,t=14.942,a=.021;
      for(const side of [-1,1]){
        const d=side*a;
        m.quad([x-d,base,z+d],[x+d,base,z+d],[x+d,t,z+d],[x-d,t,z+d],c,ENAMEL);
        m.quad([x+d,base,z+d],[x+d,base,z-d],[x+d,t,z-d],[x+d,t,z+d],c,ENAMEL)
      }
    }
    m.box(x,14.963,rack.z,.043,.047,rack.depth+.05,c,ENAMEL)
  }
}

export function middleton(m,b,w,lod){
  const ring=b[6][0],y=b[3];
  // 15 campus roof probes, median 11.1 m. The small raised covers are
  // on the east half of the roof in the 2026 Dane County orthophoto.
  m.flat([ring],y+11.13,0xc7c1b6,10,4.2);
  soffit(m,ring,y+ceiling,0x99958c,GRANITE);
  elevations(m,ring,y,(a,i)=>{
    face(m,0,a,ceiling,belt,0xb4a99c,GRANITE);
    if(i%2===0)longWall(m,lod);
    else{
      face(m,0,a,belt,3.99,edge,GRANITE);
      face(m,0,a,3.99,10.84,brick,BUFF_BRICK);
      face(m,0,a,10.84,cap,cast,GRANITE)
    }
    const inset=i%2?.218:0;
    shelf(m,inset,a-inset,cap,-.218,0,edge,true,GRANITE);
    m.quad([a-.218,11.13,-.218],[.218,11.13,-.218],[.218,cap,-.218],[a-.218,cap,-.218],cast,GRANITE)
  });
  if(lod!==2){
    m.box(-662.58,y+11.37,248.29,3.08,.49,2.33,0x93918a,LOUVRES,0,true);
    m.box(-661.07,y+11.506,251.79,.894,.762,.84,0xb4afa5,ENAMEL,0,true)
  }
  groundFloor(m,b,lod);
  surroundings(m,lod);
  m.at()
}
