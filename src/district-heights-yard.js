// Eagle's Wing, north face. UW's older map photo shows the hexagonal
// shelter. Use the extended yard and relocated blue fabric shade visible
// in the 2026 county imagery instead of the former slide structure.
// https://map.wisc.edu/api/v1/map_objects/690.geojson
import {point,runs,shades,hut,racks} from './district-heights-site.js';
import {ENAMEL,OAK} from './landmark-surfaces.js';

const metal=0x4c5048,rope=0x62716a,teak=0x91643e;

// Thin rails follow the slope and pick up light from above. Sample the
// actual grade at every post to avoid floating on the northern lawn.
function fence(m,floor,lod,p,q){
  const [x,z]=p,[X,Z]=q,d=Math.hypot(X-x,Z-z),n=lod===0?Math.ceil(d/3.72):1;
  const u=(X-x)/n,v=(Z-z)/n;
  let h=floor(x,z);
  for(let i=0;i<n;i++){
    const a=x+i*u,b=z+i*v,H=floor(a+u,b+v);
    const A=y=>[a,h+y,b],B=y=>[a+u,H+y,b+v];
    const dx=u*.048*n/d,dz=v*.048*n/d;
    const post=(y,k)=>[a+k*dx-dz,h+y,b+k*dz+dx];
    m.quad(post(-.114,-.77),post(-.114,.77),post(1.214,.77),post(1.214,-.77),metal);
    m.quad(A(1.103),B(1.103),B(1.159),A(1.159),metal);
    if(lod===0){
      m.quad(A(.104),B(.104),B(.14),A(.14),metal);
      m.quad(A(.61),B(.61),B(.636),A(.636),rope);
      const bar=(t,y)=>[a+t*u,h+t*(H-h)+y,b+t*v];
      for(const t of [1/3,2/3])
        m.quad(bar(t,.115),bar(t+.008,.115),bar(t+.008,1.125),bar(t,1.125),rope)
    }
    h=H
  }
}

// A taut four-panel membrane on steel posts, with a short center ridge.
// A brighter pair of hips separates the end panels from the main sheet.
function shade(m,floor,lod,[x,z,w,d,h],blue){
  const y=floor(x,z)+h,r=blue?1.418:.169;
  const apex=(blue?.93:.591)+y;
  const a=x-w/2,b=x+w/2,n=z-d/2,s=z+d/2;
  const P=[x-r,apex,z],Q=[x+r,apex,z];
  const A=[a,y,n],B=[b,y,n],C=[b,y,s],D=[a,y,s];
  const cloth=blue?0x247bd4:0xe3dcc7,edge=blue?0x4197e8:0xf6f2ed;
  m.quad(B,A,P,Q,cloth);m.quad(D,C,Q,P,cloth);
  m.tri(A,D,P,edge);m.tri(C,B,Q,edge);
  for(const u of [a,b])for(const v of [n,s]){
    const bottom=floor(u,v)-.19;
    if(!lod){
      m.box(u,(y+bottom)/2,v,.119,y-bottom,.119,0xb6aca1,ENAMEL,1,true);
      if(blue)m.panel(u,y-.167,v-.067,-.153,.171,0x6e6a62,ENAMEL)
    }else m.panel(u,(bottom+y)/2,v,.126,y-bottom,0xb1a899)
  }
  if(lod===0&&blue){
    const ends=[A,B,C,D,A];
    for(let i=0;i<4;i++)m.tube(ends[i],ends[i+1],.029,.029,edge,4)
  }
}

function shelter(m,floor,lod){
  const [x,z]=hut,y=floor(x,z)+2.458,high=[x,y+1.056,z];
  const eave=i=>{
    const a=Math.PI*i/3;
    return [x+3.14*Math.cos(a),y,z+3.14*Math.sin(a)]
  };
  for(let i=0;i<6;i++){
    const p=eave(i),q=eave(i+1),a=Math.PI*i/3;
    m.tri(q,p,high,0xdfcec0,13);
    const u=x+2.63*Math.cos(a),v=z+2.63*Math.sin(a),base=floor(u,v)-.23;
    if(!lod){
      m.box(u,(y+base)/2,v,.149,y-base+.465,.149,teak,OAK,1.3,true);
      m.tube(p,q,.112,.112,teak,4,OAK)
    }else m.panel(u,(y+base)/2,v,.198,y-base+.452,teak)
  }
}

export function heightsYard(m,w,base,lod){
  const floor=(u,v)=>w.altitude(...point(u,v))-base;
  for(const run of runs)for(let i=1;i<run.length;i++)fence(m,floor,lod,run[i-1],run[i]);
  for(const shadeSite of shades)shade(m,floor,lod,shadeSite,shadeSite===shades[0]);
  shelter(m,floor,lod);
  // Two small groups of steel bicycle stands flank the entrance.
  for(const x of racks){
    const y=floor(x,14.31),stand=[[13.91,-.097],[13.91,.662],[14.024,.777],
      [14.596,.777],[14.71,.662],[14.71,-.097]];
    for(let i=1;i<stand.length;i++){
      const [v,h]=stand[i-1],[V,H]=stand[i];
      if(!lod)m.tube([x,y+h,v],[x,y+H,V],.032,.032,0x857b70,4,ENAMEL);
      else m.quad([x-.032,y+h,v],[x+.032,y+h,v],[x+.032,y+H,V],[x-.032,y+H,V],metal)
    }
  }
  // Screened plant near the north wall, east ventilation cabinet and
  // a small covered service landing below the gym.
  m.box(43.83,.764,-34.614,2.817,1.768,3.416,0x76604d,OAK,2.44,true);
  m.box(43.72,1.616,-34.616,1.752,.888,1.476,0xadada4,ENAMEL);
  m.box(55.176,.697,-28.937,2.029,1.657,1.14,0xd5cec4,ENAMEL);
  m.box(19.19,3.598,-33.857,11.462,.246,2.41,teak,OAK);
  m.box(19.19,4.215,-35.006,11.55,.995,.119,0x6a533c,OAK);
  for(const x of [13.614,17.394,20.992,24.849])
    m.box(x,1.519,-34.77,.26,4.173,.26,0x70513b,OAK,1.33,true);
  // A closed service stair. Keep the cheeks and treads at distance so
  // the stair still reads from the bike path along the west wall.
  for(const z of [-32.96,-34.312]){
    m.quad([8.88,-.354,z],[13.55,3.172,z],
      [13.55,3.544,z],[8.88,-.014,z],teak,OAK)
  }
  if(lod){
    m.quad([8.88,-.014,-32.96],[13.55,3.544,-32.96],
      [13.55,3.544,-34.312],[8.88,-.014,-34.312],teak,OAK)
  }else{
    m.panel(55.174,.78,-29.522,-1.749,1.43,0x574e45);
    for(let i=0;i<13;i++)m.panel(55.174,.16+i*.102,-29.551,-1.657,.052,0x908e77,ENAMEL);
    for(let i=0;i<19;i++){
      const x=13.427-.246*i,y=3.523-.199*i;
      m.quad([x-.124,y,-32.89],[x+.124,y,-32.89],[x+.124,y,-34.34],[x-.124,y,-34.34],teak,OAK);
      m.quad([x-.123,y-.199,-34.34],[x-.123,y-.199,-32.89],
        [x-.123,y,-32.89],[x-.123,y,-34.34],teak,OAK)
    }
    for(const z of [-32.94,-34.336]){
      m.tube([8.99,.86,z],[13.719,4.677,z],.072,.072,teak,4,OAK);
      for(const x of [8.99,11.425,13.719])m.panel(x,.336+(x-8.99)*.807,z,.089,1.137,teak,OAK)
    }
  }
}
