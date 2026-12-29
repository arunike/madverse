// Camp Randall, 2022 South End Zone. Three banks, aisle breaks, the angled
// west return and service roof follow Dane County's 2024 three-inch ortho.
// https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2024Web/ImageServer
// https://bernersschober.com/project/university-of-wisconsincamp-randall-stadium/
// Deck heights interpolate between the existing field, west grandstand and
// north gable of the Field House. Row pitch and openings are estimates.
import {cross,rgb,unit,vec} from './mesh.js';
import {BLEACHERS} from './landmark-bleachers.js';
import {BASCOM_STONE as sandstone} from './building-masonry.js';
import {CUT_STONE,ENAMEL,IRON_SASH,LOUVRES} from './landmark-surfaces.js';
import {belt,face} from './landmark-corridor-kit.js';

const stone=0xd1c1a9,cap=0xe6dbc4,shade=0x766b60,rail=0x454341,
      silver=0xb5b1aa,seat=0xc2433b,ribbon=0xc22126,glass=0x817873;
const deck=24.22;

// North-facing strip, either the rise or the tread of a row.
function strip(m,l,r,z,y,Z,h,c,tile=0){
  m.quad([r,y,z],[l,y,z],[l,h,Z],[r,h,Z],c,tile,(r-l)/3,Math.hypot(h-y,Z-z)/3)
}
function front(m,l,r,z,y,h,c,tile=0){
  strip(m,l,r,z,y,z,h,c,tile)
}
function slab(m,l,r,z,Z,y,c){
  strip(m,l,r,z,y,Z,y,c,CUT_STONE)
}
function flank(m,x,z,y,Z,h,f,H,c,inward=false){
  const [a,b,p,q]=[[x,y,z],[x,h,Z],[x,H,Z],[x,f,z]];
  if((x>0)!==inward)m.quad(b,a,q,p,c,CUT_STONE,4,1);
  else m.quad(a,b,p,q,c,CUT_STONE,4,1)
}

// Long continuous seat backs read as rows from across the field. Break
// them at the stairs, then collapse to one face per section at distance.
function rows(m,lod,l,r,z,y,Z,h,sections,count,color){
  const step=(r-l)/sections,aisle=.56;
  for(let i=0;i<sections;i++){
    const a=l+i*step,b=a+step;
    strip(m,a,a+aisle,z,y,Z,h,stone,CUT_STONE);
    strip(m,b-aisle,b,z,y,Z,h,stone,CUT_STONE);
    const n=lod?1:count;
    for(let j=0;j<n;j++){
      const f=z+(Z-z)*j/n,F=z+(Z-z)*(j+1)/n;
      const t=y+(h-y)*j/n,T=y+(h-y)*(j+1)/n;
      if(lod)strip(m,a+aisle,b-aisle,f,t,F,T,color);
      else{
        front(m,a+aisle,b-aisle,f,t,T,color===silver?rail:0x953d38);
        slab(m,a+aisle,b-aisle,f,F,T,color)
      }
    }
  }
}

// Field-level boxes and a split bank either side of the central tunnel.
function lower(m,lod){
  const w=23;
  for(const s of [-1,1]){
    const l=s<0?-w:3.7,r=s<0?-3.7:w;
    rows(m,lod,l,r,847,6.43,857,10.11,2,6,silver);
    front(m,l,r,847,4.64,6.43,stone,CUT_STONE);
    if(lod<2){
      front(m,l,r,843.962,4.96,6.18,ribbon);
      slab(m,l,r,844,847,5.36,shade);
      for(let i=0;i<=4;i++)m.box(l+(r-l)*i/4,5.85,845.5,.19,1.31,3,stone,CUT_STONE)
    }
    flank(m,s*w,847,4.42,857,4.42,6.43,10.11,stone);
    // The outside ramp climbs past both exposed ends of the loge.
    flank(m,s*w,857,9.92,864,9.92,12.38,12.53,stone,true);
    flank(m,s*28,873.8,17.58,880.4,17.58,21.59,23.9,shade,true);
    flank(m,s*3.7,847,4.42,857,4.42,6.43,10.11,stone,true);
    if(!lod)for(const x of [l+.56,l+(r-l)/2-.56,l+(r-l)/2+.56,r-.56])
      m.tube([x,6.597,847],[x,10.277,857],.086,.086,silver,4)
  }
  // Ramp over the older survey's seating, set back under the lintel.
  strip(m,-3.7,3.7,844,5.22,851.4,6.11,stone,CUT_STONE);
  front(m,-3.7,3.7,851.4,5.66,9.25,rail,IRON_SASH);
  front(m,-3.7,3.7,851.32,9.25,10.11,stone,CUT_STONE);
  slab(m,-3.7,3.7,851.32,857,10.11,stone);
  slab(m,-w,w,857,864,10.11,stone);
  front(m,-w,w,864,9.6,13.27,glass,IRON_SASH);
  if(!lod)for(let j=-11;j<=11;j++)front(m,j*2-.05,j*2+.05,863.91,10.11,13.08,rail)
}

function bank(m,lod,l,r,z,y,Z,h,sections,count){
  rows(m,lod,l,r,z,y,Z,h,sections,count,seat);
  front(m,l,r,z,y-.92,y,ribbon);
  if(lod<2){
    front(m,l,r,z-.031,y-.063,y,cap);
    front(m,l,r,z-.031,y-.92,y-.853,rail);
    strip(m,r,l,z,y-.92,Z,h-1.64,shade);
    flank(m,l,z,y-.92,Z,h-1.64,y,h,stone);
    flank(m,r,z,y-.92,Z,h-1.64,y,h,stone)
  }
}

function stands(m,lod){
  lower(m,lod);
  bank(m,lod,-28,28,861.3,13.25,873.8,18.09,7,12);
  front(m,-28,28,873.8,3.8,18.09,shade);
  slab(m,-28,28,873.8,879.1,18.09,stone);
  front(m,-28,28,879.1,17.42,22.38,shade);
  front(m,-11,11,878.98,18.09,21.74,glass,IRON_SASH);
  for(const side of [-1,1]){
    const l=side<0?-28:11,r=side<0?-11:28;
    front(m,l,r,873.8,18.09,19.48,stone,CUT_STONE);
    if(!lod)for(let i=0;i<=4;i++){
      const x=l+(r-l)*i/4;
      m.box(x,19.33,876.38,.149,1.46,4.94,stone,CUT_STONE);
      m.box(x,20.12,876.38,.114,.107,4.94,rail)
    }
  }
  if(!lod)for(let i=-7;i<=7;i++){
    front(m,i*1.48-.047,i*1.48+.047,878.91,18.09,21.74,cap);
    if(i%2===0){
      m.box(i*2.81,10.82,859.5,1.236,.121,.72,shade);
      m.cyl(i*2.81,10.48,859.5,.077,.74,rail,5)
    }
  }
  bank(m,lod,-28,28,876,22.16,880.54,deck,8,4);
  // The east corner of the deck stops just short of Kellner Hall.
  m.flat([[-28,880.54,28,880.54,28,888.59,26.8,889.1,26.6,893.5,-28,893.5]],deck,stone,CUT_STONE);
  if(!lod){
    // Top rail in front of the terrace, below the high arched windows.
    front(m,-28,28,881,deck+.963,deck+1.031,rail);
    for(let j=-14;j<=14;j++)front(m,j*2-.033,j*2+.033,881,deck,deck+.963,rail)
  }
}

// The side stands end at 45 degrees. Join their exact last edges to
// straight rows, leaving a sloping service passage at the west corner.
function corner(m,side,lod){
  const c=Math.SQRT1_2, x=78.051*c,z=778+118.6*c;
  const a=[34.271*c,6.122,778+68.8*c],b=[x,25.98,z];
  const p=([x,y,z])=>[side*x,y,z];
  function ramp(a,b,c,d,col){
    if(side>0)m.quad(p(a),p(b),p(c),p(d),col);
    else m.quad(p(a),p(d),p(c),p(b),col)
  }
  const l=[31.4,6.39,844],r=[32.7,14.22,865.7];
  const u=[28,18.09,873.8],v=[28,deck,880.54];
  // Equal elevations follow the same course through all four cuts.
  // The 45° boundary shares the 70-row V coordinates of the sides.
  for(const tri of [[b,a,l],[b,l,r],[r,u,v],[r,v,b]]){
    const [A,B,C]=(side>0?tri:tri.reverse()).map(p);
    if(lod===2){m.tri(A,B,C,0xaaa7a0);continue}
    const k=m.tile.length,n=unit(cross(vec(A,B),vec(A,C)));
    for(const point of [A,B,C]){
      const [x,y,z]=point;
      m.v(point,n,rgb(0xd4d3cd),(Math.abs(x)-z+778)*1.39,70*(y-a[1])/(b[1]-a[1]),BLEACHERS)
    }
    m.idx.push(k,k+1,k+2)
  }
  ramp(a,l,[31.4,4,844],[a[0],4,a[2]],shade);
  ramp(l,[31.4,3,844],[32.7,3,865.7],r,shade);
  const mid=31.4+(32.7-31.4)*(857-844)/(865.7-844);
  ramp([23,5.38,844],[23,10.11,857],[mid,10.11,857],[31.4,5.38,844],stone);
  ramp([23,10.11,857],[23,13.11,865.7],[32.7,13.11,865.7],[mid,10.11,857],stone);

  // Upper splay, east and west. The lower wall meets the shaded
  // passage beneath the last section of club seats.
  ramp(r,[32.7,4,865.7],[28,4,873.8],u,stone);
  const toe=p([28,13.11,865.7]),lip=p([32.7,13.11,865.7]),end=p([28,16.8,873.8]);
  if(side>0)m.tri(toe,end,lip,shade);
  else m.tri(toe,lip,end,shade);

}

// West corner between Athletics Operations and the Field House. The
// 2017 elevation field contains the old raked seating up to 21.43 m.
// The 2024 ortho shows a flat dark roof over this part of the return.
// The service openings recall the earlier masonry wing, NRHP 98000829
// section 7 pp. 3–4. Their sizes and individual positions are estimates.
const west=[[-59.3,881.5],[-56.5,883.9],[-57.7,885.5],
  [-50.5,891],[-46.9,893],[-36.9,897],[-36,896.1],[-32.4,897.8],
  [-32.4,895.9],[-28.8,895.9],[-28.8,893.5],[-28,893.5]];
const east=[[28,888.59],[38.5,885.3],[46,880.9],[55.714,883.306]];

function wall(m,x0,p,lod){
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[X,Z]=p[i],w=Math.hypot(X-x,Z-z);
    m.at(x0+x,0,z,Math.atan2(Z-z,X-x));
    face(m,0,w,4.5,deck,0xc5aa8e,sandstone);
    face(m,0,w,deck-.29,deck,cap,CUT_STONE,.084);
    if(lod===2||p!==west||i<3||i>7)continue;
    face(m,0,w,7,8.37,stone,CUT_STONE,.06);
    face(m,0,w,13.418,13.661,stone,CUT_STONE,.109);
    face(m,0,w,22.26,22.536,stone,CUT_STONE,.093);
    if(i===5){
      for(const x of [1.789,4.63]){
        m.panel(x,10.432,.065,1.68,2.218,glass,IRON_SASH,4,5);
        if(!lod){
          belt(m,x-.99,x+.99,9.133,9.323,.153,cap);
          belt(m,x-.99,x+.99,11.54,11.93,.093,stone)
        }
      }
      m.panel(8.043,9.17,.097,2.652,3.52,rail,ENAMEL);
      m.panel(8.043,12.095,.115,2.651,1.588,0x6d6760,LOUVRES);
      if(!lod){
        m.box(8.043,10.989,.136,2.992,.213,.334,cap,CUT_STONE);
        for(const x of [6.677,8.043,9.409])m.box(x,9.176,.169,.088,3.539,.121,shade)
      }
    }
    if(i===3||i===5){
      const n=i===5?3:2;
      for(let k=0;k<n;k++){
        const x=w*(k+.5)/n;
        m.panel(x,18.47,.056,2.016,1.65,0x847b6e,LOUVRES);
        if(!lod)belt(m,x-1.21,x+1.21,17.45,17.645,.124,stone)
      }
    }
  }
}

function service(m,lod){
  const p=[[-45.91,875.42],[-34.66,881.92],[-32.7,882.73],
    [-27.05,882.73],[-27.05,888.43],[-32.73,888.43],[-35.09,892.4],
    [-36.6,891.73],[-38.44,894.67],[-50.98,887.56],[-52.44,886.28]];
  const y=26.978;
  m.flat([p.flat()],y,rail,CUT_STONE);
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
    const d=Math.hypot(x-X,z-Z);
    m.quad([X,deck,Z],[x,deck,z],[x,y-.216,z],[X,y-.216,Z],stone,CUT_STONE,d/3,1);
    m.quad([X,y-.216,Z],[x,y-.216,z],[x,y+.152,z],[X,y+.152,Z],cap,CUT_STONE,d/3,1);
    if(!lod){
      const u=.167/d;
      m.tube([x+(X-x)*u,y+.063,z+(Z-z)*u],[X+(x-X)*u,y+.063,Z+(z-Z)*u],.146,.146,cap,4,CUT_STONE)
    }
  }
  if(!lod)for(const [x,z] of [[-45,882.04],[-44,883.98],[-40.61,889.01],[-29.48,885.1]]){
    m.cyl(x,y+.41,z,.211,.82,0x989384,6);
    m.cyl(x,y+.823,z,.326,.119,cap,6)
  }
}

export function southEnd(m,x0,lod){
  m.at(x0);
  stands(m,lod);
  for(const side of [-1,1]){
    corner(m,side,lod);
    const p=side<0?west:east;
    const x=side*78.051*Math.SQRT1_2,z=778+118.6*Math.SQRT1_2;
    m.at(x0);
    // Meet the arcade at t=±5/7. The two exposed slabs run back to
    // the Field House. No changes to its footprint or collision rings.
    const seam=[[side*28,880.54],[x,z]];
    // Plate behind the last arcade, tapering to its inner pier.
    // Placing this under the ends leaves the original coping visible.
    if(side<0)seam.push([-59.3,877.55]);
    m.flat([[...p,...(side<0?seam:seam.reverse())].flat()],deck,stone,CUT_STONE);
    const a=[side*28,deck,880.54],b=[x,25.98,z],c=[x,deck,z];
    if(side<0)m.tri(a,b,c,stone);
    else m.tri(a,c,b,stone);
    wall(m,x0,p,lod);
    m.at(x0)
  }
  service(m,lod);
  m.at()
}
