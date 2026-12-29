// Overture Center for the Arts and Madison Museum of Contemporary Art.
// See tests/overture.md for the State/Henry street views and survey.
import {BUFF_BRICK,ENAMEL,GLASS,GRANITE,LETTERS,PANELS,capitals} from './landmark-surfaces.js';
import {CIVIC_STONE} from './building-masonry.js';
import {facade,belt,blade,doors,face,glazing,recess} from './landmark-corridor-kit.js';
import {address,entrance} from './street-kit.js';
import {overtureRoof} from './overture-roof.js';
import {prow,span} from './overture-prow.js';

const cream=[1.25,1.167,1.021],trim=[1.216,1.129,1.053],limestone=0xd9c6af,sill=0x9d9084,
  aluminium=0xb6b7b0,shadow=0x393d3c,sky=[1.09,1.27,1.44],blue=[.802,.911,.952];

// The clerestory runs through the white brick bays above a narrow belt.
function upper(m,l,r,y){
  const lod=m.buildingLod;
  if(y<12.45)face(m,l,r,y,12.454,cream,BUFF_BRICK);
  face(m,l,r,13.456,15.489,cream,BUFF_BRICK);
  const d=lod?0:-.143;
  recess(m,l,r,12.454,13.456,-d,trim);
  glazing(m,l,r,12.454,13.456,d,Math.ceil((r-l)/2.34),1,sky);
  if(lod===2)return;
  belt(m,l,r,12.365,12.459,.047,trim,ENAMEL);
  belt(m,l,r,13.448,13.56,.034,trim,ENAMEL);
  belt(m,l,r,15.452,15.569,.08,aluminium,ENAMEL);
  if(y<12.45)belt(m,l,r,y-.025,y+.283,.091,trim,CIVIC_STONE)
}

function display(m,l,r,ground,h,blinded=false){
  const lod=m.buildingLod,w=r-l,g=ground+.473,d=lod?0:-.148;
  face(m,l,r,-1.83,g,sill,GRANITE);
  recess(m,l,r,g,h,-d,trim);
  if(lod===2){
    glazing(m,l,r,g,h,0,3,1,blue);
    return
  }
  glazing(m,l,r,g,h-.672,d,2,1,blinded?0xb5c1c4:blue,GLASS);
  glazing(m,l,r,h-.672,h,d,4,1,sky,GLASS);
  if(!lod){
    if(blinded){
      face(m,l,r,g+.047,h-.778,0xcac7bf,0,d+.023);
      for(let j=1;j<4;j++){
        const x=l+w*j/4;
        face(m,x-.014,x+.014,g+.047,h-.778,0x827e75,ENAMEL,d+.039)
      }
      face(m,l,r,g+1.437,g+1.461,0x7c7e74,ENAMEL,d+.04)
    }
    for(const x of [l+.043,(l+r)/2,r-.043])blade(m,x,.08,g,h,d+.09,aluminium,ENAMEL,d);
    belt(m,l,r,h-.735,h-.653,d+.11,aluminium,ENAMEL,d);
    belt(m,l,r,g-.074,g+.036,.042,aluminium,ENAMEL,d);
    for(const x of [l+w/4,r-w/4])
      face(m,x-.027,x+.027,h-.672,h,aluminium,ENAMEL,d+.037)
  }
}

// The two-sided blade hangs directly over the museum door. Rotate
// geometry around each glyph, leaving the shared alphabet mask alone.
function banner(m,x){
  const d=1.422,c=9.079;
  m.box(x,c,d/2,.139,6.523,d,[1.26,.651,.657],ENAMEL);
  if(m.buildingLod)return;
  for(const s of [-1,1]){
    const text='MADISON MUSEUM OF CONTEMPORARY ART';
    for(let i=0;i<text.length;i++){
      const k=text.charCodeAt(i)-65;
      if(k<0)continue;
      const y=c+(.5*text.length-.5-i)*.167,r=.079,u=.142;
      const p=(a,b)=>[x+s*.077,y-a,.87-s*b];
      m.quad(p(-r,-u),p(r,-u),p(r,u),p(-r,u),i<=13?0xffedeb:0x551e2c,
        LETTERS,.125,.2,(k%8)/8,.8-(k>>3)*.2)
    }
  }
  for(const y of [5.809,12.345])m.box(x,y,d/2,.161,.049,d+.033,0x8b7370,ENAMEL)
}

function museumDoor(m,{len,level}){
  const lod=m.buildingLod,c=len/2,y=level(c),l=.485,r=len-.485,h=5.367;
  for(const x of [0,r])face(m,x,x+l,-1,h,trim,CIVIC_STONE);
  face(m,l,r,-1,y,sill,GRANITE);
  glazing(m,l,r,y,h,-.063,6,2,blue);
  upper(m,0,len,h);
  if(lod===2)return;
  doors(m,c,y,0,2,aluminium,sky);
  entrance(m,'Madison Museum of Contemporary Art',c,y,.067);
  const d=1.336;
  m.box(c,4.754,d/2,len-.163,.113,d,0x8fabae,GLASS);
  m.box(c,4.838,d,len-.169,.133,.087,aluminium,ENAMEL);
  banner(m,c);
  if(lod)return;
  recess(m,l,r,y,h,.064,aluminium);
  blade(m,l,.14,y,h,.09,aluminium,ENAMEL);
  blade(m,r,.14,y,h,.09,aluminium,ENAMEL);
  for(const x of [c-1.924,c,c+1.924])blade(m,x,.084,y+2.34,h,.012,aluminium,ENAMEL,-.065);
  belt(m,l,r,y+2.356,y+2.443,.036,aluminium,ENAMEL,-.06);
  belt(m,l,r,4.168,4.238,.011,aluminium,ENAMEL,-.065);
  for(let j=0;j<=6;j++)m.box(.176+j*(len-.352)/6,4.674,d/2,.062,.134,d+.022,shadow,ENAMEL);
  address(m,'227',c,y+2.842,.084,.201,[1.89,1.85,1.76]);
  for(const s of [-1,1]){
    m.panel(c+s*2.88,y+1.424,.016,.477,.819,0xccc9c0);
    for(let j=0;j<5;j++)m.panel(c+s*2.88,y+1.689-j*.087,.019,.345,.022,shadow)
  }
}

function henry(m,{len,level}){
  const lod=m.buildingLod,l=span,r=43.18;
  face(m,l,r,-1.883,1.011,sill,GRANITE);
  face(m,l,r,1.011,2.422,cream,BUFF_BRICK);
  face(m,l,r,3.564,7.33,cream,BUFF_BRICK);
  face(m,l,r,8.477,12.454,cream,BUFF_BRICK);
  for(const [y,h] of [[2.422,3.564],[7.33,8.477]]){
    const d=lod?0:-.14;
    recess(m,l,r,y,h,-d,cream);
    glazing(m,l,r,y,h,d,14,1,sky);
    if(!lod)belt(m,l,r,y-.124,y+.032,.039,trim,CIVIC_STONE,d)
  }
  upper(m,l,r,12.451);
  for(const t of [l,22.673,32.746,r])blade(m,t,.355,1.011,12.369,.063,trim,CIVIC_STONE);
  const y=level((r+len)/2);
  face(m,r,len,-1.85,y,sill,GRANITE);
  face(m,r,len,7.18,14.71,cream,PANELS);
  glazing(m,r,len,y,7.18,0,5,4,sky);
  if(lod)return;
  doors(m,(r+len)/2,y,.045,2,aluminium,sky);
  for(let i=0;i<=5;i++)blade(m,r+i*(len-r)/5,.104,y,7.22,.089,aluminium,ENAMEL);
  for(let i=0;i<=4;i++)belt(m,r,len,y+i*(7.18-y)/4-.037,y+i*(7.18-y)/4+.052,.099,aluminium,ENAMEL)
}

function fairchildDoor(m,r,y){
  const c=r/2,rad=2.072,h=9.886,dark=0x604736;
  face(m,0,r,-1.66,13.952,limestone,CIVIC_STONE);
  face(m,c-rad,c+rad,y,h,dark,PANELS,.062);
  glazing(m,c-rad,c+rad,y+2.84,h,.083,9,7,blue);
  const n=m.buildingLod?7:18;
  for(let j=0;j<n;j++){
    const p=(k,r)=>[c+r*Math.cos(k*Math.PI/n),h+r*Math.sin(k*Math.PI/n),.083];
    m.tri([c,h,.083],p(j,rad),p(j+1,rad),blue,GLASS);
    if(!m.buildingLod)m.quad(p(j,rad+.414),p(j+1,rad+.414),p(j+1,rad),p(j,rad),trim,CIVIC_STONE)
  }
  if(m.buildingLod)return;
  doors(m,c,y,.033,2,dark,sky);
  capitals(m,'OVERTURE CENTER',c,y+2.563,.12,3.57,.178,cream);
  belt(m,0,r,13.612,13.951,.166,trim,CIVIC_STONE)
}

function bank(m,l,r,y){
  const lod=m.buildingLod,h=13.952;
  face(m,l,r,-1.66,h,limestone,CIVIC_STONE);
  const n=r-l<8?1:2,left=l+.469,right=r-(n===1?.469:4.725);
  for(let j=0;j<n;j++){
    const a=left+j*(right-left)/n+.313,b=left+(j+1)*(right-left)/n-.313;
    glazing(m,a,b,y+.61,8.29,.051,5,2,sky);
    glazing(m,a,b,9.812,12.974,.051,8,5,sky);
    if(lod)continue;
    for(const x of [a,a+(b-a)*.264,a+(b-a)*.736,b])
      blade(m,x,.178,9.72,13.061,.169,limestone,CIVIC_STONE);
    for(const k of [8.29,9.663,13.011])belt(m,a,b,k,k+.128,.149,limestone,CIVIC_STONE);
    blade(m,a-.238,.426,y,h-.44,.128,limestone,CIVIC_STONE)
  }
  if(n===2){
    const c=r-2.414;
    face(m,c-1.264,c+1.264,y,7.689,0x5d412c,PANELS,.064);
    const slices=lod?5:14;
    for(let j=0;j<slices;j++){
      const p=(k,rad)=>[c+rad*Math.cos(k*Math.PI/slices),7.689+rad*Math.sin(k*Math.PI/slices),.064];
      m.tri([c,7.689,.064],p(j,1.264),p(j+1,1.264),0x64492b);
      if(!lod)m.quad(p(j,1.71),p(j+1,1.71),p(j+1,1.264),p(j,1.264),trim,CIVIC_STONE)
    }
    if(!lod)m.tube([c,11.68,.034],[c,11.68,.086],.674,.674,blue,14,GLASS,0,true)
  }
  if(lod===2)return;
  belt(m,l,r,13.634,13.952,.276,trim,CIVIC_STONE);
  belt(m,l,r,13.42,13.612,.175,limestone,CIVIC_STONE)
}

function state(m,{len,level}){
  const lod=m.buildingLod,v=5.367,left=len-36.32;
  upper(m,left,len,v);
  for(let j=0;j<4;j++){
    const a=len-9.08*(j+1),r=a+9.08;
    display(m,a+.418,r-.418,level(a+4.54),v,j%2!==0);
    for(const x of [a,r-.418])face(m,x,x+.418,-1.736,v,trim,CIVIC_STONE);
    if(j&&lod!==2)blade(m,r,.594,v,13.479,.067,trim,CIVIC_STONE)
  }
  bank(m,0,21.154,level(10.5));
  for(const [l,r] of [[21.154,29.73],[36.437,left]]){
    const y=level((l+r)/2);
    face(m,l,r,-1.707,13.054,cream,PANELS);
    const count=Math.round((r-l)/2.894);
    for(let j=0;j<count;j++){
      const a=l+j*(r-l)/count+.173,b=l+(j+1)*(r-l)/count-.173;
      glazing(m,a,b,y+.568,y+3.7,.026,1,1,blue,GLASS);
      glazing(m,a,b,9.323,11.645,.026,1,1,sky,GLASS)
    }
  }
  const l=29.73,r=36.437,c=(l+r)/2,y=level(c);
  face(m,l,r,-1.646,20.544,limestone,CIVIC_STONE);
  glazing(m,l+.657,r-.657,y,y+3.321,.039,5,1,blue);
  for(let j=-1;j<=1;j++){
    const x=c+1.759*j;
    glazing(m,x-.642,x+.642,7.17,12.257,.052,1,4,blue);
    if(!lod)for(let k=0;k<8;k++){
      const point=i=>[x+.641*Math.cos(i*Math.PI/8),12.257+.641*Math.sin(i*Math.PI/8),.052];
      m.tri([x,12.257,.052],point(k),point(k+1),blue,GLASS)
    }
  }
  if(!lod){
    doors(m,c,y,.099,2,shadow,sky);
    for(const k of [6.81,13.456,19.991])belt(m,l,r,k,k+.176,.143,trim,CIVIC_STONE)
  }
}

export function overture(m,b,w,lod){
  overtureRoof(m,b,lod);
  prow(m,b,w,lod);
  henry(m,facade(m,b,w,0));
  const {len}=facade(m,b,w,1);
  display(m,0,len-span,.667,5.367);
  upper(m,0,len-span,5.367);
  for(const i of [2,4]){
    const {len}=facade(m,b,w,i);
    face(m,0,len,-1.87,15.489,trim,CIVIC_STONE)
  }
  museumDoor(m,facade(m,b,w,3));
  state(m,facade(m,b,w,5));
  for(let i=6;i<=30;i++){
    const {len,foot,level}=facade(m,b,w,i);
    if(i<8){
      if(i===6)fairchildDoor(m,len,level(len*.5));
      else bank(m,0,len,level(len*.5));
      continue
    }
    face(m,0,len,foot,9.67,cream,PANELS);
    if(len<10||lod===2)continue;
    if(i===9)glazing(m,1.75,len-1.75,4.071,8.75,.027,15,2,sky);
    if(i===29){
      const l=4.2;
      face(m,0,len,-.846,3.96,0x958e80,PANELS,.03);
      for(let j=0;j<=6;j++){
        const x=l+j*(len-2*l)/6;
        if(!lod)m.cyl(x,1.623,.104,.178,4.896,trim,8);
        if(j<6)face(m,x+2,x+3.817,.292,2.926,0xaaa7a0,ENAMEL,.081)
      }
    }
  }
}
