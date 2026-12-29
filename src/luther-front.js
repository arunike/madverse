// University Avenue front. Six lights, tracery, bronze lanterns and seven
// steps in the congregation's photos. Moulding and opening sizes estimated.
// https://www.luthermem.org/wp-content/uploads/2015/06/building-01.jpg
// https://www.luthermem.org/wp-content/uploads/2022/11/building-fall-03.jpg
// Banner wording and placement on 28 April 2026, Panoramax, hobbesvsboyle
// (CC BY-SA 4.0). No photographs or text textures added to the game.
// https://api.panoramax.xyz/#focus=pic&pic=d11779a5-1915-4b69-8299-afbc59a18a28
import {CIVIC_STONE} from './building-masonry.js';
import {BRONZE,CUT_STONE,ENAMEL,GLASS,GRILLE,IRON_SASH,MILK_GLASS,PAVING,
  PATINA,ROSETTE,STAIR,capitals} from './landmark-surfaces.js';
import {arch,ashlar,blue,bronze,head,oakDoors,trim,weather} from './luther-gothic.js';
import {elevation,portal} from './luther-site.js';

const iron=0x343434,copper=0x547a71;
function stairs(m){
  const {half,run,rise,edge,steps,top,rail}=portal;
  const far=m.buildingLod===2;
  for(let i=0;i<steps;i++){
    const n=steps-1-i,r=half-i*run,h=top-n*rise,d=edge-i*run;
    if(far&&i!==0&&n!==0)continue;
    const b=i===0?-.18:far?top-rise*(steps-1):h-rise;
    m.box(0,(h+b)/2,d*.5,r*2,h-b,d,0xe4cfb1,STAIR,1,true);
    if(!m.buildingLod){
      m.panel(0,h-.056,d+.004,r*2,.044,0xc5ad91,STAIR);
      m.box(0,h-.017,d+.015,r*2+.039,.034,.045,0xe7dbc8,STAIR)
    }
  }
  if(far)return;
  for(const x of [-rail,rail]){
    const d=edge-run*.45,y=top-(steps-1)*rise;
    const post=i=>[x,y+i*rise,d-i*run];
    for(let i=0;i<=6;i+=m.buildingLod?6:1){
      const [X,Y,Z]=post(i);
      const r=i%3?.012:.026;
      m.tube([X,Y,Z],[X,Y+.943,Z],r,r,iron,m.buildingLod?4:6,ENAMEL);
      if(i&&i<6&&!m.buildingLod){
        m.tube([X,Y+.38,Z],[X,Y+.46,Z-.081],.013,.013,iron,4,ENAMEL);
        m.tube([X,Y+.46,Z-.081],[X,Y+.59,Z],.013,.013,iron,4,ENAMEL);
        m.tube([X,Y+.59,Z],[X,Y+.52,Z+.081],.013,.013,iron,4,ENAMEL);
        m.tube([X,Y+.52,Z+.081],[X,Y+.38,Z],.013,.013,iron,4,ENAMEL)
      }
    }
    for(const h of [.126,.936]){
      const r=h>.9?.031:.018;
      m.tube([x,y+h,d],[x,top+h,d-run*6],r,r,iron,6,ENAMEL,0,true)
    }
  }
}

function banner(m,x){
  for(const y of [4.64,12.86]){
    m.box(x,y,.816,.083,.15,1.8,copper,PATINA);
    if(!m.buildingLod)m.box(x,y,.155,.24,.49,.101,bronze,BRONZE)
  }
  for(const s of [-1,1]){
    // Rotate the same mipmapped Roman capitals used on university buildings.
    const point=([u,v,d])=>[x+s*d,u,.95+s*v];
    const face={quad:(a,b,c,d,...rest)=>m.quad(point(a),point(b),point(c),point(d),...rest)};
    face.quad([4.82,-.642,.013],[12.791,-.642,.013],[12.791,.642,.013],[4.82,.642,.013],0x1e325a);
    if(m.buildingLod)continue;
    if(x<0)capitals(face,'LUTHER MEMORIAL',8.9,0,.033,6.43,.496,0xeae8da);
    else{
      capitals(face,'PARROQUIA LUTERANA',8.9,.229,.033,6.26,.266,0xeae8da);
      capitals(face,'SANTA MARIA',8.9,-.19,.033,6.13,.419,0xeae8da)
    }
  }
}

function lantern(m,x){
  const z=.462,y=3.48;
  if(m.buildingLod){
    m.box(x,y,z,.47,1.05,.42,0xd9dfd9,MILK_GLASS);
    return
  }
  m.box(x,y,.156,.142,.29,.395,bronze,BRONZE);
  m.cyl(x,y,z,.233,1.05,0xe7ede0,8,.233,MILK_GLASS,false);
  for(const v of [-.554,.551]){
    m.cyl(x,y+v,z,.274,.102,copper,8,.274,PATINA)
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,X=x+.241*Math.cos(a),Z=z+.241*Math.sin(a);
    m.cyl(X,y+.03,Z,.023,1.42,copper,4,.023,PATINA,false);
    m.cyl(X,y+.742,Z,.047,.238,copper,4,.007,PATINA,false)
  }
  for(const offset of [-.282,.342])m.cyl(x,y+offset,z,.251,.038,bronze,8,.251,BRONZE,false)
}

function tympanum(m){
  // Model the shallow relief as two cut shields and a robed silhouette.
  const p=(x,y)=>[x,y,.065];
  for(const s of [-1,1]){
    const x=s*.824,lo=x-.227,hi=x+.227;
    m.quad(p(x-.171,4.264),p(x+.171,4.264),p(hi,4.614),p(lo,4.614),ashlar,CUT_STONE);
    m.tri(p(x,4.11),p(x+.171,4.264),p(x-.171,4.264),trim,CUT_STONE);
    m.panel(x,4.406,.079,.233,.233,weather,ROSETTE);
    m.panel(s*.49,4.734,.042,.537,.106,0xb5a897,CUT_STONE);
    m.tube([0,4.768,.085],[s*.592,4.564,.071],.081,.052,0xd7c8b3,5,CUT_STONE)
  }
  m.cyl(0,4.416,.08,.218,.826,0xd5c7b2,9,.171,CUT_STONE);
  m.oval(0,4.906,.11,.117,.147,.162,0xcdbb9e,8,5,CUT_STONE);
  m.oval(0,4.892,.182,.097,.127,.123,0xe3d2b5,8,5,CUT_STONE);
  for(const s of [-1,1]){
    m.tube([s*.052,4.794,.215],[s*.181,4.034,.181],.034,.048,0xd0bfa5,5,CUT_STONE);
    m.tube([s*.108,4.789,.169],[s*.497,4.538,.128],.109,.081,0xccbaa2,5,CUT_STONE);
    for(let j=0;j<2;j++){
      const X=s*(.366+j*.194);
      m.panel(X,4.265,.063,.22,.343,0xc4b195,ROSETTE)
    }
  }
}

function recess(m){
  const near=!m.buildingLod;
  // Deep jambs with the tympanum and doors at the back of the reveal.
  m.panel(0,3.814,-.105,7.33,6.315,0xfae2c1,CUT_STONE);
  m.panel(0,2.412,-.082,2.89,2.85,0x382817);
  head(m,0,3.913,1.463,1.4,-.06,0xb8a890,CUT_STONE,near?12:5);
  oakDoors(m,0,portal.top,-.025,2.726,2.591);
  if(m.buildingLod===2)return;
  if(near){
    tympanum(m);
    m.box(0,3.816,.043,2.94,.135,.28,ashlar,CUT_STONE);
    let r=1.439,d=.039;
    for(const [R,Z,tint] of [
      [1.505,.111,trim],[1.62,.082,weather],[1.797,.209,0xdacdb9],
      [1.872,.265,trim],[1.947,.222,weather],[2.059,.281,0xd9ccb6],
      [2.159,.342,trim],[2.228,.31,0xb6a999],[2.413,.385,ashlar]
    ]){
      arch(m,0,3.911,portal.top,r,r*.986,d,R,R*.986,Z,tint,12);r=R;d=Z
    }
    capitals(m,'LUTHER MEMORIAL CHURCH',0,6.612,.423,5.406,.204,0x6e6050)
  }else arch(m,0,3.91,portal.top,1.42,1.39,.021,2.37,2.32,.31,ashlar,5);
  m.box(0,6.618,.128,6.43,.29,.53,0xd1c4b1,CUT_STONE,0,true);
  m.box(0,6.911,.091,6.76,.251,.762,0xb4a997,CUT_STONE,0,true);
  for(const s of [-1,1]){
    m.box(s*2.796,3.879,.034,.887,5.843,.61,trim,CUT_STONE,0,true);
    lantern(m,s*2.918);
    if(!near)continue;
    m.box(s*3.234,5.359,.373,.139,3.482,.151,ashlar,CUT_STONE);
    m.cyl(s*3.234,7.151,.373,.116,.481,trim,5,.016,CUT_STONE);
    m.panel(s*3.234,6.52,.475,.184,.536,weather,GRILLE)
  }
}

function tracery(m){
  const near=!m.buildingLod,r=2.986,y=16.817,h=3.286,base=7.135;
  const gap=r/3;
  m.panel(0,(y+base)*.5,-.234,2*r,y-base,blue,IRON_SASH,6,5);
  head(m,0,y,r,h,-.234,0x758798,GLASS,near?12:4);
  if(m.buildingLod===2)return;
  arch(m,0,y,base,r-.012,h-.012,-.216,r+.491,h+.383,.044,0xc1b39f,near?11:5);
  if(near){
    arch(m,0,y,base,r+.491,h+.383,.044,r+.604,h+.534,.103,trim,11);
    arch(m,0,y,y,r+.604,h+.534,.103,r+.756,h+.611,.042,weather,11)
  }
  for(let i=-2;i<=2;i++){
    const top=y+Math.sqrt(1-Math.abs(i)/3)*h-.059;
    m.box(i*gap,(base+top)*.5,-.124,.119,top-base,.259,trim,CUT_STONE,0,true)
  }
  if(!near)return;
  m.box(0,10.532,-.124,6,.134,.262,trim,CUT_STONE,0,true);
  for(let i=-3;i<3;i++){
    const x=(i+.5)*gap;
    for(const base of [10.153,15.593]){
      arch(m,x,base,base,.411,.438,-.09,gap/2,.548,-.015,trim,5)
    }
    for(const s of [-1,1]){
      const X=x+s*gap*.25;
      m.panel(X,16.509,-.07,.063,1.144,ashlar,CUT_STONE);
      arch(m,X,17.022,17.022,.179,.313,-.121,.239,.417,-.022,trim,4)
    }
  }
  for(let i=-1;i<=1;i++){
    const x=2*i*gap,Y=i?18.037:18.718;
    arch(m,x,16.852,16.852,.878,.815,-.106,.979,.959,.01,trim,5);
    const r=i?.616:.84;
    const p=(j,k)=>[x+k*Math.sin(j*Math.PI/6),Y+k*Math.cos(j*Math.PI/6),-.066];
    for(let j=0;j<12;j++)m.quad(p(j,r),p(j,r-.084),p(j+1,r-.084),p(j+1,r),trim,CUT_STONE);
    m.panel(x,Y,-.079,r*1.28,r*1.28,0xc5b8a3,ROSETTE)
  }
}

function apron(m,w){
  // The mapped sidewalk stops short of the first tread. Fit the missing
  // paving to the terrain without smoothing the sidewalk or the street.
  const point=(x,z)=>{
    const [X,,Z]=m.point(x,0,z);
    return [x,w.altitude(X,Z)-portal.base+.03,z]
  };
  for(let i=0;i<6;i++){
    const x=(i-3)*1.914,X=x+1.914;
    m.quad(point(x,3.054),point(X,3.054),point(X,2.39),point(x,2.39),0xe8d7bf,PAVING)
  }
}

export function front(m,w){
  elevation(m,0,0,Math.PI);
  // Centre wall sits behind the lights. Return its four stepped corners in
  // front of the nave so the arched moulding and banners cast real shadows.
  m.box(0,5.791,-.683,11.985,20.328,.815,ashlar,CIVIC_STONE,3,true);
  const apex=[0,26.589,-.275],left=[-5.993,15.955,-.275],right=[5.993,15.955,-.275];
  m.tri(left,right,apex,ashlar,CIVIC_STONE);
  for(const side of [-1,1]){
    const a=side===1?apex:left,b=side===1?right:apex;
    m.quad(a,b,[b[0],b[1],-1.67],[a[0],a[1],-1.67],ashlar,CIVIC_STONE);
    if(!m.buildingLod){
      m.quad(a,b,[b[0],b[1]+.227,-.231],[a[0],a[1]+.227,-.231],trim,CUT_STONE);
      m.quad([a[0],a[1]+.227,-.231],[b[0],b[1]+.227,-.231],
        [b[0],b[1]+.227,-.758],[a[0],a[1]+.227,-.758],weather,CUT_STONE)
    }
  }
  for(const s of [-1,1]){
    const X=s*5.054;
    m.box(X,6.276,-1.243,2.028,14.637,2.661,ashlar,CIVIC_STONE,3,true);
    m.box(s*5.525,9.75,-1.969,4.06,17.62,2.053,ashlar,CIVIC_STONE,3,true);
    m.box(X,16.737,-1.357,1.963,6.709,1.942,ashlar,CIVIC_STONE,3,true);
    if(m.buildingLod===2)continue;
    m.box(s*4.659,19.889,-1.237,1.623,2.38,1.391,ashlar,CIVIC_STONE,3,true);
    m.box(X,1.082,-.499,2.167,2.249,1.363,0xf0d7b3,CUT_STONE,0,true);
    m.box(X,2.202,-.503,2.246,.182,1.465,weather,CUT_STONE,0,true);
    m.box(X,13.424,-1.124,2.238,.237,2.548,weather,CUT_STONE,0,true);
    m.box(X,20.124,-1.355,2.079,.14,2.111,weather,CUT_STONE,0,true);
    if(!m.buildingLod){
      m.box(s*6.75,1.099,-1.562,1.764,2.21,1.447,0xe4d9c7,CUT_STONE,0,true);
      m.box(s*6.75,2.166,-1.552,1.894,.157,1.547,weather,CUT_STONE,0,true);
      m.box(s*6.75,15.562,-1.552,1.683,.154,1.475,weather,CUT_STONE,0,true);
      m.box(s*6.75,18.555,-1.773,1.821,.147,1.849,weather,CUT_STONE,0,true);
      m.box(s*7.716,6.173,-2.012,.116,12.832,.159,bronze,BRONZE,0,true);
      m.panel(X,.763,.202,.579,.323,0x312e26,ENAMEL);
      m.panel(X,.763,.219,.547,.295,0x9d8d76,GRILLE);
      for(const d of [-.352,.352]){
        m.box(X+d,16.699,-.313,.122,6.453,.204,trim,CUT_STONE,0,true);
        m.box(X+d,16.781,-.261,.186,.143,.201,weather,CUT_STONE,0,true)
      }
      m.panel(X,18.647,-.343,.543,2.341,weather,GRILLE);
    }
    banner(m,X)
  }
  if(m.buildingLod<2)apron(m,w);
  stairs(m);
  recess(m);
  tracery(m);
  if(m.buildingLod!==2){
    m.box(0,23.379,-.159,.556,3.32,.349,trim,CUT_STONE,0,true);
    m.box(0,22.142,-.067,.734,.393,.214,ashlar,CUT_STONE,0,true);
    m.panel(0,22.367,.067,.503,.514,ashlar,ROSETTE);
    arch(m,0,24.841,22.451,.224,.498,.036,.482,.717,.082,weather,5)
  }
  m.box(0,26.298,-1.18,.638,.94,.722,trim,CUT_STONE,0,true);
  m.box(0,27.703,-1.18,.196,2.194,.213,bronze,BRONZE);
  m.box(0,28.131,-1.18,1.087,.193,.207,bronze,BRONZE)
}
