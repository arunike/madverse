// MMoCA at State and Henry. The outer faces follow way 98799451 and
// meet at its acute corner. Photos and survey notes in tests/overture.md.
import {facade,face,belt,glazing} from './landmark-corridor-kit.js';
import {ENAMEL,GLASS,GRANITE,IRON_SASH,PANELS} from './landmark-surfaces.js';

const steel=0xa5b0af,frame=0x455555,ivory=0xe8e7de,plinth=0x807168;
const top=19.66,bottom=1.043;
export const span=12.6;
const clear=[1.29,1.46,1.48],cool=[1.01,1.22,1.23];

// Each flight has glass treads between two steel stringers and runs
// into a shared half landing. Keep the stair independent of the glazing
// so it moves behind the mullions as viewed from either street.
function flight(m,x,y,z,X,Y,Z){
  const dx=X-x,dz=Z-z,dy=Y-y,d=Math.hypot(dx,dz),u=dz/d,v=-dx/d;
  const pt=(i,r,h=0)=>[x+i*dx+r*u,y+i*dy+h,z+i*dz+r*v];
  for(const side of [-.77,.77]){
    m.quad(pt(0,side,-.241),pt(1,side,-.241),pt(1,side,.036),pt(0,side,.036),ivory,ENAMEL);
    m.tube(pt(0,side,1.017),pt(1,side,1.017),.027,.027,steel,5,ENAMEL);
    if(m.buildingLod)continue;
    for(const t of [0,.25,.5,.75,1])
      m.tube(pt(t,side),pt(t,side,1.021),.017,.017,steel,4,ENAMEL)
  }
  const steps=m.buildingLod?1:20;
  for(let i=1;i<=steps;i++){
    const a=(i-1)/steps,b=i/steps,rise=m.buildingLod?0:dy/steps;
    m.quad(pt(a,-.768,rise),pt(b,-.768),pt(b,.768),pt(a,.768,rise),0xc5e1df,ENAMEL);
    if(!m.buildingLod)m.quad(pt(a,-.765,rise-.048),pt(a,.765,rise-.048),
      pt(a,.765,rise),pt(a,-.765,rise),0x74a49f,ENAMEL)
  }
}

function stair(m,b){
  const [x,z]=b[6][0];
  // Bisector of the two streets. The low spandrels and gallery
  // return sit at the back of the stair, clear of the flights.
  m.at(x,b[3],z,.4167);
  const wall=(a,h,k,tile,tint)=>m.quad([a,h,-5.208],[a,h,5.208],
    [a,k,5.208],[a,k,-5.208],tint,tile,5,2);
  m.tri([0,1,0],[12.66,1,5.208],[12.66,1,-5.208],0x635f58,GRANITE);
  m.tri([0,top-.12,0],[12.66,top-.12,-5.208],[12.66,top-.12,5.208],0xc9d1cb,PANELS);
  wall(12.66,.991,7.46,IRON_SASH,0xbabfbd);
  wall(12.66,7.46,14.57,PANELS,0x9daba9);
  wall(12.66,14.57,top,IRON_SASH,cool);
  if(!m.buildingLod){
    // Stainless shoes and light catches along the landing edges.
    for(const s of [-1,1]){
      m.cyl(5.746,1.185,s*1.692,.18,.372,steel,10);
      m.cyl(11.83,1.185,s*4.401,.211,.372,steel,10)
    }
    for(const x of [5.32,7.91,10.5]){
      const half=x*.377;
      m.box(x,19.416,0,.115,.252,2*half,ivory,ENAMEL)
    }
  }
  for(const s of [-1,1]){
    m.tube([5.746,.95,s*1.692],[5.746,top,s*1.692],.162,.162,ivory,10,ENAMEL);
    m.tube([11.83,.95,s*4.401],[11.83,top,s*4.401],.193,.193,ivory,8,ENAMEL)
  }
  for(let j=0;j<(m.buildingLod?1:2);j++){
    const y=.989+6.813*j,h=y+3.404;
    flight(m,12.188,y,-2.887,6.43,h,-.926);
    flight(m,6.43,h,.926,12.188,y+6.813,2.887);
    m.box(5.758,h-.129,0,1.725,.257,3.874,ivory,ENAMEL);
    m.box(12.241,y+6.691,0,.877,.26,9.597,ivory,ENAMEL);
    m.tube([4.97,h+1.013,-1.835],[4.97,h+1.013,1.835],.032,.032,steel,5,ENAMEL);
    for(const t of [-1,1]){
      m.box(4.97,h+.507,t*1.835,.036,1.018,.036,steel,ENAMEL);
      m.tube([4.97,h+1.013,t*1.835],[6.44,h+1.013,t*1.703],.026,.026,steel,5,ENAMEL)
    }
  }
}

// The shared architecture batch is opaque. Use clear openings over the
// flights and reflected upper panes without a separate render pass.
function curtain(m,i){
  const lod=m.buildingLod;
  face(m,0,span,-1.15,bottom,plinth,GRANITE);
  belt(m,0,span,bottom-.098,bottom,.072,0xb1a799,GRANITE);
  if(lod===2){
    glazing(m,0,span,bottom,top,0,4,7,clear);
    return
  }
  const rise=(top-bottom)/7;
  for(let j=0;j<4;j++){
    const a=j*span/4,b=a+span/4;
    const edge=i?3-j:j;
    const base=bottom+rise*(edge===0?0:lod?3:edge===1?4:5);
    glazing(m,a,b,base,top,-.022,1,1,clear,GLASS);
    if(base===bottom||lod)continue;
    glazing(m,a,b,bottom,bottom+.29,-.023,1,1,cool,GLASS);
    for(let k=1;k<=(edge===1?4:5);k++){
      const y=bottom+rise*k;
      face(m,a+.031,b-.031,y-.057,y-.021,0xbbd4d4,ENAMEL,-.011)
    }
  }
  for(let k=0;k<=7;k++){
    const h=bottom+rise*k;
    if(lod)m.panel(span*.5,h,.009,span,.053,frame,ENAMEL);
    else{
      m.box(span*.5,h,-.012,span,.053,.11,frame,ENAMEL);
      if(k>0&&k<7)m.box(span*.5,h-.029,-.116,span-.267,.072,.172,steel,ENAMEL)
    }
  }
  for(let j=0;j<=4;j++){
    const x=j*span/4;
    if(lod)m.panel(x,(top+bottom)/2,.014,.047,top-bottom,frame,ENAMEL);
    else m.box(x,(top+bottom)/2,-.019,.047,top-bottom,.069,frame,ENAMEL);
    if(lod||j===0||j===4)continue;
    m.box(x,(top+bottom)/2,-.134,.038,top-bottom,.199,steel,ENAMEL);
    m.panel(x+.02,(top+bottom)/2,.069,.014,top-bottom,0xc0d3d7,ENAMEL);
    for(let k=1;k<7;k++){
      const y=bottom+rise*k;
      m.panel(x,y,.052,.119,.091,steel,ENAMEL);
      for(const side of [-1,1]){
        const a=x+side*.113;
        m.panel(a,y,.066,.046,.046,0xd1d8d3,ENAMEL)
      }
    }
  }
}

export function prow(m,b,w,lod){
  if(lod!==2)stair(m,b);
  for(const i of [0,1]){
    const {len}=facade(m,b,w,i);
    if(i)m.at(...m.point(len-span,0,0),Math.atan2(m.sin,m.cos));
    curtain(m,i)
  }
}
