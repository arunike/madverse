import {lowerBowl,upperDeck} from './landmark-stadium-stands.js';
import {PI} from './geo.js';
import {southEnd} from './landmark-stadium-south.js';
import {breese,westBay} from './landmark-stadium-breese.js';
import {inscription,ivory} from './landmark-kit.js';

const stone=0xc8bba7,white=0xdad7c9,steel=0x595b56,
      red=0xae1f26,brick=0xc99987,rail=0x323333;
const x0=-1032,z0=778;

// The two grandstands bow away from the field along different curves.
// Each segment gets a local facade facing the street to align all its bays.
const edge=(side,t)=>(side<0?93.58:96.85)-.00177*t*t-.0069*Math.max(0,Math.abs(t)-55)**2;
function facade(m,side,s){
  const a=edge(side,s-6),b=edge(side,s+6),d=Math.hypot(b-a,12);
  m.at(x0+side*(a+b)*.5,0,z0+s,Math.atan2(12,side*(b-a))+(side>0?PI:0));
  return d
}

function west(m,w,lod){
  for(let i=-8;i<=8;i++){
    const s=i*12,d=facade(m,-1,s),x=d*.5;
    const a=j=>39.5+.043*Math.abs(j);
    // Mitre the overhang where two rakers meet. A fixed 27.2 m
    // projection left a wedge at the front of each pair of bays.
    const angle=t=>Math.atan2(12,edge(-1,t-6)-edge(-1,t+6));
    const tip=j=>j*x+27.2*Math.tan((angle(s+12*j)-angle(s))*.5);
    upperDeck(m,lod,tip(-1),tip(1),x,a(s-6),a(s+6));
    westBay(m,lod,s,x,a(s-6),a(s+6),tip(-1),tip(1))
  }
  breese(m,w,lod);
  // UW Athletics' empty-stadium view shows two bands of field-facing
  // windows in the west press box and the stadium name on the east side.
  // https://dxbhsrqyrr690.cloudfront.net/sidearm.nextgen.sites/uwbadgers.com/images/2020/8/13/COVID19_CRS_empty20_5070.jpg
  m.at(x0-88.869,0,z0+2.757,-PI*.5);
  m.box(0,42.154,0,60.881,8.693,17.751,0xc3beb3,10,3.58);
  m.box(0,46.733,0,62.007,.673,18.593,white);
  m.box(0,38.978,8.664,62.089,.505,2.871,white);
  m.box(0,43.032,8.862,62.023,.383,1.894,white);
  for(const [y,h] of [[41.04,3.58],[44.74,2.98]]){
    m.panel(0,y,9.076,59.8,h,0xc8d3db,18,24,1);
    if(lod===0)for(let j=-12;j<=12;j++)m.panel(j*2.486,y,9.14,.14,h,white)
  }
  if(lod<2){
    m.panel(0,46.65,9.379,32,.98,red);
    inscription(m,'COMMUNICATIONS CENTER',0,46.65,9.427,24.71,.779,ivory)
  }
}

function east(m,lod){
  for(let i=-8;i<=8;i++){
    const d=facade(m,1,i*12),x=d*.5;
    m.panel(0,21.307,0,d+.031,36.188,brick,7,d/2.472,14.638);
    m.panel(0,11.099,.041,d-.227,6.127,0x473d38);
    m.panel(0,18.264,.072,d-.077,5.775,0xf2dacb,19,3);
    m.panel(0,30.314,.065,d-.181,15.194,0xe3ddd2,18,4,4);
    m.panel(0,39.392,.147,d+.225,1.336,white);
    m.box(-x,22.135,.041,1.027,35.79,.711,stone);
    m.box(0,40.104,-8.667,d+1.495,.394,19.254,white);
    // Face inward. Three continuous suite galleries sit behind the
    // sideline seats. The old panel was back-facing, showing the street
    // glazing through the open wall.
    m.at(m.x,0,m.z,Math.atan2(m.sin,m.cos)+PI);
    const angle=t=>Math.atan2(12,edge(1,t+6)-edge(1,t-6));
    function band(y,h,z,col,tile,u,v){
      const a=j=>j*x-z*Math.tan((angle(12*(i+j))-angle(12*i))*.5);
      m.panel((a(-1)+a(1))*.5,y,z,a(1)-a(-1),h,col,tile,u,v)
    }
    band(30.294,19.384,17.912,0xc7b9a2,10,3,5);
    if(lod===2)band(30.92,13.5,18.067,0xbfd3df,18,7,3);
    else for(const y of [25.82,30.92,36.02])band(y,3.31,18.067,0xbfd3df,18,7,1);
    if(i===0&&lod<2)inscription(m,'CAMP RANDALL STADIUM',0,38.868,18.151,11.35,.798,rail);
    facade(m,1,i*12);
    if(lod<2){
      for(let k=0;k<=4;k++)m.box(0,22.629+3.881*k,.152,d+.107,.542,.47,0x9f9b92);
      m.box(0,14.649,.188,d+.041,.56,.77,stone);
      m.box(0,21.814,.248,d+.031,.432,.938,red);
      for(let j=-2;j<=2;j++)m.panel(j*1.906,10.969,.096,.126,6.373,steel);
      if(i%3===0)m.panel(-x,16.413,.531,2.273,8.474,0xffffff,20)
    }
    if(Math.abs(i)===7||i===0){
      m.box(0,24.206,.689,8.181,39.715,8.777,brick,7,2.378);
      m.panel(0,33.593,5.142,6.359,5.766,0xffffff,22);
      m.panel(0,19.137,5.16,6.53,19.671,0xe6e1da,18,3,5);
      m.box(0,44.184,.696,8.696,.624,9.35,stone)
    }
  }
}

function ends(m,lod){
  for(const sign of [-1,1]){
    const n=sign<0?16:14,cz=sign<0?-128:115;
    const point=(t,h)=>[78*t,h,cz-sign*(sign<0?32:19)*t*t];
    m.at(x0,0,z0);
    for(let i=0;i<n;i++){
      // The south club and its two returns replace ten arcade bays.
      if(sign>0&&i>=2&&i<12)continue;
      const a=i*2/n-1,b=(i+1)*2/n-1;
      // Both ends face away from the field.
      const [l,r]=sign<0?[b,a]:[a,b];
      m.quad(point(l,2),point(r,2),point(r,25.394),point(l,25.394),brick,7,4,9.813);
      m.quad(point(l,25.394),point(r,25.394),point(r,26.27),point(l,26.27),white);
      const origin=point(a,0),q=point(b,0);
      m.box(origin[0],15.362,origin[2],1.417,22.476,1.426,stone);
      if(lod<2){
        const d=Math.hypot(q[0]-origin[0],q[2]-origin[2]);
        m.at(x0+(origin[0]+q[0])*.5,0,z0+(origin[2]+q[2])*.5,Math.atan2(q[2]-origin[2],q[0]-origin[0])+(sign<0?PI:0));
        m.panel(0,20.794,.087,d-2.036,7.761,0xf4e1d5,19,2,1);
        m.panel(0,11.955,.072,d-2.288,7.054,rail);
        m.panel(0,16.526,.144,d+.033,.472,stone);
        for(let j=-5;j<=5;j++)m.panel(j*.618,11.959,.121,.106,7.067,steel);
        m.at(x0,0,z0)
      }
    }
  }
  m.at(x0,0,z0-119.669);
  m.box(0,33.686,0,35.549,16.728,6.41,0x2b2d2d);
  m.box(0,42.369,0,36.129,1.027,6.692,0xb9bbb7);
  m.panel(0,33.824,3.261,15.16,12.548,0xffffff,22);
  m.at(x0,0,z0-119.669,PI);
  m.panel(0,33.664,3.258,35.111,16.528,red);
  m.panel(0,35.21,3.299,12.774,10.579,0xffffff,22);
  if(lod<2)inscription(m,'WISCONSIN',0,28.171,3.324,21.881,1.623,ivory,.131);
  m.at()
}

function field(m,lod){
  m.at(x0,5.041,z0);
  m.box(0,-.036,0,64.917,.263,118.28,0x487740);
  lowerBowl(m,lod);
  if(lod!==0)return;
  m.box(0,.113,0,48.918,.041,109.73,0x50884c);
  for(let j=-10;j<=10;j++)m.box(0,.144,j*4.572,48.917,.019,.102,0xdedfcc);
  for(let s of [-1,1]){
    m.box(s*24.384,.141,0,.146,.048,109.746,white);
    m.box(0,.146,s*50.287,48.634,.059,8.926,red);
    m.cyl(0,1.628,s*55.109,.109,3.146,0xfdec79,6);
    m.box(0,3.142,s*55.109,5.755,.107,.143,0xfdec79);
    for(let j of [-1,1])m.cyl(j*2.816,7.342,s*55.109,.071,8.477,0xffed6c,6)
  }
}

export function stadium(m,b,w,lod){
  field(m,lod);
  west(m,w,lod);
  east(m,lod);
  ends(m,lod);
  southEnd(m,x0,lod)
}
