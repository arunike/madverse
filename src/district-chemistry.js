// UW Chemistry North Tower, University at Mills. Ballinger's north
// elevation, the Department's entrance photos and the 2026 county
// orthophoto are linked in tests/chemistry.md. All detailing is original.
import {face,belt,blade,doors,glazing,shelf} from './landmark-corridor-kit.js';
import {curtain} from './district-kit.js';
import {GLASS,IRON_SASH,ENAMEL,TERRACOTTA,GRANITE,LOUVRES,OAK,MILK_GLASS,capitals} from './landmark-surfaces.js';
import {mills,west,chemistryBase} from './chemistry-site.js';

const clay=0xe8be83,glaze=0xca9b6e,bark=0x805d50,bronze=0x967968;
const dark=0x383a3c,trim=0x989ea2,stone=0x868179;
const sky=[1.04,1.165,1.248],mirror=[1.31,1.377,1.425];

function silver(m,a,h,n,lod,first){
  // Seven rows in the corner volume. Spandrels turn the corner and
  // the narrow blue lights move two panel widths on alternate rows.
  const pitch=h/n,cols=a>18?12:9,unit=a/cols;
  if(lod===2){
    m.panel(a/2,h/2,0,a,h,mirror,IRON_SASH,cols,n);
    return
  }
  const base=first===0?1.76:0;
  if(base)face(m,0,a,0,base,0x909ca6,ENAMEL);
  for(let j=0;j<n;j++){
    const b=j*pitch+base*(1-j/n),t=(j+1)*pitch+base*(1-(j+1)/n);
    const bottom=b+.352,top=t-(first===6?1.02:.327);
    belt(m,0,a,b,bottom,.145,0xa7aab0,ENAMEL);
    belt(m,0,a,top,t,.145,0xb7bdc3,ENAMEL);
    face(m,0,a,bottom-.097,bottom,dark,ENAMEL,.18);
    face(m,0,a,top,top+.09,0x454a4e,ENAMEL,.18);
    glazing(m,0,a,bottom,top,0,cols,1,mirror);
    for(let i=(j+first)%2?3:1;i<cols;i+=4){
      const u=i*unit;
      glazing(m,u-.218,u+.218,bottom,top,.033,1,1,[.68,1.5,1.86],GLASS)
    }
    if(!lod)for(let i=1;i<cols;i++){
      if((i+j+first)%2)continue;
      const x=i*unit;
      face(m,x-.02,x+.02,bottom,top,0x596571,ENAMEL,.047)
    }
  }
}

// Alternating terra-cotta piers and pairs of floor-to-ceiling panes.
// The first 12 m outside the stair are open blades, exposing the glass.
function labs(m,a,h,lod){
  const pitch=(h-2.4)/5,unit=a/32;
  if(lod===2){
    m.panel(a/2,h/2,0,a,h,clay,142,16,5);
    return
  }
  face(m,0,a,0,1.61,clay,TERRACOTTA);
  face(m,0,a,h-.79,h,clay,TERRACOTTA);
  if(!lod)for(let i=1;i<80;i++){
    const x=i*a/80;
    for(const [b,t] of [[0,1.61],[h-.79,h]])face(m,x-.011,x+.011,b,t,bronze,ENAMEL,.018)
  }
  for(let j=0;j<5;j++){
    const b=j*pitch+1.61,y=b+.553,t=b+pitch;
    belt(m,0,a,b,y,.108,bronze,ENAMEL);
    if(!lod){
      face(m,0,a,y,y+.076,dark,ENAMEL,.047);
      for(const v of [y+.51,t-.65])face(m,0,a,v,v+.048,trim,ENAMEL,.056)
    }
    glazing(m,0,a,y,t,0,32,1,sky);
    // Counted from Ballinger's elevation. Repeat every six panes.
    // Each strip shading the stair is an open group of four or seven.
    const groups=j%2?[[0,4],[2,4],[5,7]]:[[1,4],[3,7],[7,4]];
    for(const [u,count] of groups){
      if(lod)blade(m,(u+(count-1)/6)*unit,unit*count*.18,y,t,.148,clay,TERRACOTTA);
      else for(let i=0;i<count;i++){
        const x=(u+i/3)*unit;
        if(x>.097)blade(m,x,.194,y,t,.391,i===0?glaze:clay,TERRACOTTA)
      }
    }
    for(let i=0;i<4;i++){
      const offset=i*6+(j%2?8:9);
      const center=(offset+(j%2?4:1))*unit;
      const narrow=(offset+(j%2?.5:4.5))*unit;
      blade(m,center,unit*2,y,t,.267,clay,TERRACOTTA);
      blade(m,narrow,unit,y,t,.267,clay,TERRACOTTA);
      if(!lod){
        face(m,center-.193,center+.19,y,t,bark,TERRACOTTA,.284);
        for(const sign of [-1,1])face(m,center+sign*.82-.011,center+sign*.82+.011,y,t,bronze,ENAMEL,.28);
        face(m,center-unit,center+unit,y+1.71,y+1.731,bronze,ENAMEL,.286)
      }
    }
  }
}

// The aerial view shows an open equipment yard in the south half of
// the plant screen. The duct sizes are estimated below the rim.
export function chemistryRoof(m,rings,top,lod,first){
  const roof=0x939698;
  if(first!==5||lod===2)return m.flat(rings,top,roof,10,4.13);
  const x=-408.61,X=-359.36,z=442.89,Z=454.88;
  const yard=[x,z,x,Z,X,Z,X,z];
  m.flat([...rings,yard],top,roof,10,4.13);
  const floor=top-3.63;
  m.flat([yard],floor,0x565960,10,4.13);
  for(let i=0,j=6;i<8;j=i,i+=2){
    const a=[yard[i],floor,yard[i+1]],b=[yard[j],floor,yard[j+1]];
    m.quad(a,b,[b[0],top,b[2]],[a[0],top,a[2]],trim,LOUVRES)
  }
  if(lod)return;
  m.box(-384.1,floor+.64,444.65,47.87,1.31,2.68,0xb6bebf,ENAMEL,0,true);
  for(let i=0;i<5;i++){
    const u=x+3.3+i*10.61;
    m.box(u,floor+.85,449.47,1.94,1.72,7.08,0xd6d5ce,ENAMEL,0,true);
    m.box(u+1.66,floor+.71,451.8,1.44,1.44,1.91,trim,LOUVRES,0,true);
    for(const v of [447.14,451.91]){
      m.cyl(u+1.66,floor+1.332,v,.712,2.81,trim,8,.743,ENAMEL,false);
      m.cyl(u+1.66,floor+2.622,v,.652,.086,dark,8,.652,ENAMEL)
    }
  }
}

export function chemistryUpper(m,a,h,n,lod,first){
  const north=m.cos<-.98,east=m.sin<-.98;
  if((north&&m.z<429)||(east&&m.x> -345))return silver(m,a,h,n,lod,first);
  if(n===1){
    const screen=first===5;
    face(m,0,a,0,h,screen?0xa6a6a0:0x999ea4,screen?LOUVRES:ENAMEL);
    if(lod!==2){
      if(screen)face(m,0,a,0,.836,0x565757,LOUVRES,.022);
      belt(m,0,a,h-.178,h,.08,0xc1c6c5,ENAMEL);
      const cols=Math.ceil(a/(screen?3.08:1.58));
      for(let i=1;i<cols;i++)blade(m,i*a/cols,.113,0,h,.106,0xb2b6b7,ENAMEL)
    }
    return
  }
  if(north&&a>50)return labs(m,a,h,lod);
  if(a<3)return face(m,0,a,0,h,0xaab1b7,ENAMEL);
  if(lod===2)return m.panel(a/2,h/2,0,a,h,clay,142,Math.round(a/3.66),n);
  const cols=Math.round(a/1.67),pitch=h/n;
  glazing(m,0,a,0,h,0,cols,n,sky);
  for(let j=0;j<n;j++)belt(m,0,a,j*pitch,j*pitch+.76,.14,bronze,ENAMEL);
  if(east)face(m,0,a*.476,0,h,clay,TERRACOTTA,.211);
  for(let k=1;k<cols;k++){
    const x=a*k/cols;
    if(east&&x<a*.476)continue;
    const fins=east||m.sin>.99&&k<6;
    if(fins&&!lod)for(let i=-1;i<=1;i++)blade(m,x+i*.528,.188,0,h,.344,clay,TERRACOTTA);
    else blade(m,x,k%3===2?.944:.597,0,h,.263,k%3===2?glaze:clay,TERRACOTTA)
  }
}

// The central curve is a veil of close vertical fins, limited to
// the tall lobby. Use the six mapped chords rather than bending the
// five floors of labs into an extension of the ground-level curve.
function screen(m,a,b,t,lod){
  const n=Math.max(2,Math.round(a/.612));
  glazing(m,0,a,b,t,0,n,3,0x8a93a2);
  face(m,0,a,b-.45,b+.158,stone,GRANITE,.03);
  if(lod===2)return;
  face(m,0,a,t-.13,t,trim,ENAMEL,.086);
  for(let i=0;i<n;i++)blade(m,(i+.5)*a/n,.071,b,t-.103,.185,0xaeb1b8,ENAMEL)
}

// The amber ceiling has a recessed red strip running parallel to
// University Avenue. Narrow light bars turn down the Mills entry.
function canopy(m,top,lod){
  const left=-365.1,right=-344.6,back=mills.z;
  shelf(m,left,right,top-.02,mills.front,back,0xc8904b,false,OAK);
  shelf(m,-346.2,right,top-.02,back,443.3,0xc8904b,false,OAK);
  if(lod===2)return;
  shelf(m,-365.065,-347.63,top-.068,431.17,back,dark,false,ENAMEL);
  shelf(m,-365.03,-347.89,top-.101,431.46,back,0xd81f25,false,ENAMEL);
  if(!lod){
    for(let j=0;j<9;j++){
      const x=-363.8+j*1.822;
      shelf(m,x-.038,x+.038,top-.139,431.84,437.13,[1.81,1.749,1.622],false,MILK_GLASS)
    }
    for(let i=0;i<7;i++){
      const x=-363.42+i*2.897;
      if(mills.piers.some(u=>Math.abs(u-x)<.81))continue;
      shelf(m,x-.091,x+.091,top-.064,428.81,428.992,[1.61,1.558,1.44],false,MILK_GLASS)
    }
  }
}

function piers(m,base,top,lod){
  for(const x of mills.piers){
    const z=mills.row,d=mills.width/2;
    m.box(x,(base+top)*.5,z,d*2,top-base,d*2,stone,GRANITE,0,true);
    if(!lod){
      for(let j=1;j<11;j++){
        const y=base+j*(top-base)/11;
        for(let i=0;i<4;i++){
          m.at(x,0,z,i*Math.PI*.5);
          face(m,-d,d,y-.011,y+.011,0x383638,ENAMEL,d+.006)
        }
        m.at()
      }
      m.box(x,base+.24,z,2*d+.028,.54,2*d+.028,0x6b6861,GRANITE,0,true)
    }
  }
  m.cyl(west.pier,(base+top)*.5,west.row,west.r,top-base,stone,lod?6:16,west.r,GRANITE,false)
}

function glassEntry(m,a,b,t,center,lod,pairs){
  const width=pairs*.962;
  if(lod===2)return glazing(m,0,a,b-1,t,0,Math.round(a/1.73),3,sky);
  const l=center-width,r=center+width;
  curtain(m,0,l,b,t,Math.max(1,Math.round(l/1.52)),3,lod);
  curtain(m,r,a,b,t,Math.max(1,Math.round((a-r)/1.52)),3,lod);
  face(m,0,a,b-1,b-.024,stone,GRANITE);
  face(m,0,l,b-.024,b+.067,stone,GRANITE,.037);
  face(m,r,a,b-.024,b+.067,stone,GRANITE,.037);
  glazing(m,l,r,b+2.304,t,0,pairs*2,2,sky);
  doors(m,center,b-.024,.004,pairs,0x525152,0xc3cacc);
  if(!lod)face(m,l,r,b+2.413,b+2.514,trim,ENAMEL,.147)
}

// Keep the wings on West Johnson and Charter in the standard builder.
// This strip connects to its original walls at vertices 77 and 3.
export function chemistryLobby(m,b,w,lod,top){
  const p=b.groundRings?.[0]??chemistryBase(b[6][0]);
  const floor=w.altitude(mills.x,mills.z);
  piers(m,floor-.125,top,lod);
  canopy(m,top,lod);
  shelf(m,-416.7,-409.5,top-.021,429.6,west.z,0x77736c,false,ENAMEL);
  // From the west end to Mills, then turn south to the Daniels wing.
  for(let edge=76;edge<=89;edge++){
    const i=2*edge%p.length,j=(i||p.length)-2;
    const u=p[i],v=p[i+1],dx=p[j]-u,dz=p[j+1]-v;
    const a=Math.hypot(dx,dz);
    m.at(u,0,v,Math.atan2(dz,dx));
    if(edge===76){
      face(m,0,a,9,top,0xc4b59f,TERRACOTTA);
      if(!lod)glazing(m,.1,a-.1,13.63,18.7,.041,12,1,sky)
    }else if(edge===77){
      glassEntry(m,a,w.altitude(west.x,west.z),top,u-west.x,lod,1)
    }else if(edge<=84){
      screen(m,a,11.081,top,lod)
    }else if(edge===85){
      curtain(m,0,a,11.45,top,14,3,lod,0,sky);
      face(m,0,a,10.9,11.56,stone,GRANITE,.041);
      if(!lod){
        face(m,1.29,9.81,14.315,15.247,0xb61b27,ENAMEL,.091);
        capitals(m,'NORTH TOWER',5.55,14.795,.117,7.34,.428,0xffefda)
      }
    }else if(edge===86){
      curtain(m,0,a,11.27,top,5,3,lod);
      face(m,0,a,10.9,11.389,stone,GRANITE,.037)
    }else if(edge===87){
      glassEntry(m,a,floor,top,u-mills.x,lod,2)
    }else if(edge===88){
      curtain(m,0,a,11.096,top,4,3,lod);
      face(m,0,a,9.3,11.237,stone,GRANITE,.028)
    }else{
      face(m,0,a,8.4,top,0x767675,GRANITE);
      glazing(m,.42,a*.493,12.71,top,.039,4,2,sky)
    }
  }
  m.at()
}
