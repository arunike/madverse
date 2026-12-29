// Luther Memorial Church (1923), 1021 University Avenue
// https://www.luthermem.org/history/
// https://www.openstreetmap.org/way/412588608
// https://www.luthermem.org/wp-content/uploads/2015/07/building-05-main-n.jpg
// https://www.luthermem.org/wp-content/uploads/2015/06/building-06.jpg
// https://api.panoramax.xyz/#focus=pic&pic=4c5bec50-4152-441c-a1f7-a7b16ca44ac1
// East, south and tower heights use the 2017 county lidar, including
// high returns over the belfry excluded by the building classification.
// The rear openings, buttress spacing and parapet returns are estimates.
import {CIVIC_STONE,TILE_ROOF} from './building-masonry.js';
import {CUT_STONE,ENAMEL,GLASS,IRON_SASH,ROSETTE} from './landmark-surfaces.js';
import {arch,ashlar,blue,bronze,gabled,green,head,oakDoors,trim,weather,window} from './luther-gothic.js';
import {crossing,elevation,nave,portal,tower} from './luther-site.js';
import {front} from './luther-front.js';

const turn=Math.PI/2,flat=0xb5b1a5;
function lowerWalls(m,rings){
  // Follow the surveyed ground ring, including the diagonal courtyard
  // entrance. The sidewalk datum falls over 3 m towards W Johnson.
  const Y=portal.base+4.11,L=portal.base-4.43,p=rings[0];
  m.at().flat(rings,Y,flat,13,3);
  for(let i=0;i<p.length;i+=2){
    if(i===14)continue; // recessed main entrance
    const j=(i+2)%p.length;
    m.quad([p[j],L,p[j+1]],[p[i],L,p[i+1]],[p[i],Y,p[i+1]],[p[j],Y,p[j+1]],ashlar,CIVIC_STONE)
  }
}

function apse(m){
  // A polygonal hip closes the nave south of the crossing.
  elevation(m,nave.u,42.44);
  const r=nave.r,e=nave.eave,P=[0,nave.peak,0];
  const points=[[-r,e,0],[-5.6,e,4.58],[-2.32,e,5.704],[2.32,e,5.704],[5.6,e,4.58],[r,e,0]];
  for(let i=1;i<points.length;i++){
    const A=points[i-1],B=points[i];
    m.tri(A,B,P,green,TILE_ROOF);
    m.quad([A[0],7,A[2]],[B[0],7,B[2]],B,A,ashlar,CIVIC_STONE);
    if(!m.buildingLod)m.tube(A,B,.085,.085,0x677a6e,5,ENAMEL)
  }
  m.box(0,8.31,2.784,19.328,2.55,5.799,ashlar,CIVIC_STONE,3,true)
}

function belfry(m){
  const {u,v,top}=tower,far=m.buildingLod===2;
  elevation(m,u,v);
  m.box(0,20.081,0,4.97,26.036,5.16,0xd5cbbb,CIVIC_STONE,3,true);
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=a*2.219,z=b*2.344;
    m.box(x,21.159,z,.91,25.799,.933,ashlar,CIVIC_STONE,3,true);
    if(far){
      m.cyl(x,35.16,z,.541,2.48,trim,4,.054,CUT_STONE,true);
      continue
    }
    m.cyl(x,34.85,z,.543,1.72,trim,4,.077,CUT_STONE,false);
    m.box(x,(top+35.368)/2,z,.135,top-35.368,.135,bronze,ENAMEL,0,true);
    if(!m.buildingLod){
      m.box(x,35.971,z,.454,.106,.416,bronze,ENAMEL);
      m.box(x,34.041,z,1.034,.146,1.052,weather,CUT_STONE,0,true)
    }
  }
  if(!far)for(const y of [19.8,22.37,31.8,33.126]){
    m.box(0,y,0,5.31,.236,5.489,trim,CUT_STONE,0,true)
  }
  for(let i=0;i<4;i++){
    const d=i%2?2.485:2.58;
    elevation(m,u-Math.sin(i*turn)*d,v+Math.cos(i*turn)*d,turn*i);
    for(const s of [-1,1]){
      window(m,s*.898,22.84,30.861,.745,2,true);
      if(!m.buildingLod)window(m,s*.887,11.62,19.132,.391,1)
    }
    if(m.buildingLod)continue;
    for(let k=-3;k<=3;k++){
      const h=1.355-.322*Math.abs(k);
      m.box(k*.501,33.114+h*.5,-.091,.223,h,.298,ashlar,CUT_STONE,0,true);
      if(Math.abs(k)<3)m.panel(k*.501,33.036+h,.026,.522,.179,trim,CUT_STONE)
    }
    m.panel(0,32.63,.181,3.221,.641,weather,ROSETTE,6,1);
    m.panel(0,21.692,.016,3.312,.753,weather,ROSETTE,6,1)
  }
}

function flyingButtress(m,x){
  m.box(x,10.071,.47,.572,6.04,1.38,ashlar,CIVIC_STONE,3,true);
  if(m.buildingLod)return;
  m.box(x,13.44,.251,.524,2.513,.712,ashlar,CIVIC_STONE,3,true);
  for(const [y,d] of [[12.979,1.208],[14.674,.674]]){
    const a=[x-.355,y,d],b=[x+.355,y,d],c=[x+.355,y+.527,d-.654],e=[x-.355,y+.527,d-.654];
    m.quad(a,b,c,e,trim,CUT_STONE);
    m.tri([a[0],y,e[2]],a,e,ashlar,CIVIC_STONE);
    m.tri(b,[b[0],y,c[2]],c,ashlar,CIVIC_STONE);
    m.box(x,y,d-.31,.721,.092,.64,weather,CUT_STONE,0,true)
  }
}

function aisles(m,s){
  // Five upper bays, then a wider pointed window in the transept.
  const U=nave.u+s*nave.r;
  elevation(m,U,0,-s*turn);
  for(let i=0;i<5;i++){
    const v=8.54+i*4.433;
    window(m,-s*(v+2.216),7.773,14.771,1.312);
    if(m.buildingLod<2)flyingButtress(m,-s*v)
  }
  elevation(m,s>0?14.93:-14.85,crossing.v,-s*turn);
  window(m,0,7.997,16.627,2.402,4);
  if(m.buildingLod!==2){
    for(const side of [-1,1]){
      m.box(side*4.667,11.668,.072,.628,8.961,.503,ashlar,CIVIC_STONE,3,true);
      m.box(side*4.667,16.226,.089,.8,.175,.66,weather,CUT_STONE)
    }
  }
  if(!m.buildingLod){
    // Raised masonry coping outlines the side gable beyond the tile edge.
    for(const q of [-1,1]){
      const l=q>0?0:-crossing.r,r=q>0?crossing.r:0;
      const a=q>0?crossing.peak:crossing.eave,b=q>0?crossing.eave:crossing.peak;
      m.quad([l,a,.054],[r,b,.054],[r,b+.294,.054],[l,a+.294,.054],trim,CUT_STONE);
      m.quad([l,a+.294,.054],[r,b+.294,.054],[r,b+.294,-.264],[l,a+.294,-.264],weather,CUT_STONE)
    }
  }
  // Smaller gable and window over the side entry.
  elevation(m,0,5.211,-s*turn);
  const end=s>0?11.396:9.96;
  gabled(m,0,end,6.34,2.619,4.067,12.219,14.999);
  elevation(m,s*end,5.211,-s*turn);
  window(m,0,6.763,12.951,1.066,2);
  if(m.buildingLod!==2){
    for(const side of [-1,1]){
      m.box(side*2.059,6.481,.012,.504,11.64,.248,ashlar,CIVIC_STONE,3,true);
      m.box(side*2.059,12.319,.046,.621,.164,.402,trim,CUT_STONE,0,true)
    }
  }
  if(s<0){
    sideEntry(m,.346);
    if(m.buildingLod<2){
      elevation(m,-9.997,0,turn);
      for(const v of [10.78,15.18,19.63,24.12]){
        window(m,v,.783,4.733,.862,2);
        if(!m.buildingLod)m.box(v-1.918,2.413,.058,.361,6.063,.242,ashlar,CIVIC_STONE,3,true)
      }
    }
  }
}

function sideEntry(m,lo){
  const y=lo+2.481;
  oakDoors(m,0,lo,.081,2.24,2.48);
  head(m,0,y,1.12,1.073,.076,blue,GLASS,m.buildingLod?2:5);
  if(m.buildingLod===2)return;
  arch(m,0,y,lo,1.1,1.052,.086,1.439,1.401,.188,weather,7);
  arch(m,0,y,lo,1.439,1.401,.188,1.564,1.514,.126,trim,7);
  m.panel(0,y,.126,2.221,.073,bronze,ENAMEL);
  for(const s of [-1,1])m.tube([0,y,.116],[s*.639,y+.709,.104],.038,.038,bronze,4,ENAMEL)
}

function addition(m){
  elevation(m,0,0);
  // Low, flat-roofed classroom block and flat returns below the apse.
  for(const [l,r,a,b] of [[8,25.806,11.244,41.205],[-15.1,15.332,25.326,42.28],[-15.1,14.206,42.28,48.181]]){
    m.box((l+r)*.5,5.653,(a+b)*.5,r-l,3.099,b-a,ashlar,CIVIC_STONE,3,true);
    m.quad([l,7.206,b],[r,7.206,b],[r,7.206,a],[l,7.206,a],flat,13,(r-l)/3,(b-a)/3)
  }
  // Narrow shed roof above the west aisle.
  // Close the pitched end before the deeper transept return.
  m.tri([-7.17,5.301,7.488],[-9.992,5.301,7.488],[-7.17,7.261,7.488],ashlar,CIVIC_STONE);
  m.box(-8.576,4.707,16.484,2.786,1.216,18.053,ashlar,CIVIC_STONE,3,true);
  m.quad([-9.992,5.301,25.41],[-7.17,7.261,25.41],[-7.17,7.261,7.488],[-9.992,5.301,7.488],green,TILE_ROOF);
  elevation(m,0,5.224,-turn);
  gabled(m,0,14.68,11.18,2.596,4.061,4.864,6.999,trim);
  elevation(m,14.68,5.224,-turn);
  window(m,0,1.483,4.714,.522,1);
  elevation(m,12.657,2.594,Math.PI);
  window(m,0,1.493,4.343,.496,1);
  // The courtyard entry follows the diagonal edge in the OSM ring.
  elevation(m,17.325,7.319,-Math.PI*.75);
  m.box(0,4.613,-1.542,4.233,1.033,3.091,ashlar,CIVIC_STONE,3,true);
  sideEntry(m,-.239);
  if(m.buildingLod===2)return;
  m.box(0,5.12,-.073,4.35,.181,.41,trim,CUT_STONE,0,true);
  for(const s of [-1,1])m.box(s*1.96,2.107,.023,.356,5.284,.28,ashlar,CIVIC_STONE,3,true);
  // Fanlight entrance, parapet caps and regular three-sash openings.
  elevation(m,0,0);
  m.box(25.563,7.71,26.219,.496,1.093,30.147,ashlar,CIVIC_STONE,3,true);
  m.box(16.981,7.77,11.403,17.769,1.197,.397,ashlar,CIVIC_STONE,3,true);
  if(!m.buildingLod){
    m.box(25.564,8.294,26.21,.612,.147,30.287,trim,CUT_STONE,0,true);
    m.box(17,8.395,11.396,17.995,.137,.508,trim,CUT_STONE,0,true)
  }
  for(const [x,z,a,n] of [[25.81,41.18,-turn,7],[25.8,11.244,Math.PI,2],[-15.105,25.34,turn,5],[-15.086,48.188,0,7]]){
    elevation(m,x,z,a);
    for(let i=0;i<n;i++){
      const X=(i+.5)*4.243;
      for(const y of [.688,4.703]){
        m.panel(X,y,.039,2.27,1.902,blue,IRON_SASH,3,1);
        if(m.buildingLod)continue;
        m.box(X,y-.983,.051,2.49,.139,.202,trim,CUT_STONE,0,true);
        m.panel(X,y+1.411,.042,2.254,.717,weather,ROSETTE,3,1)
      }
      if(!m.buildingLod)m.box(X-2.088,3.206,.024,.451,9.427,.249,ashlar,CIVIC_STONE,3,true)
    }
  }
}

export function luther(m,b,w){
  lowerWalls(m,b[6]);
  addition(m);
  elevation(m,0,0,Math.PI);
  gabled(m,-nave.u,-1.025,-42.44,nave.r,4.072,nave.eave,nave.peak);
  elevation(m,0,crossing.v,-turn);
  gabled(m,0,14.93,-14.85,crossing.r,7.022,crossing.eave,crossing.peak);
  for(const s of [-1,1])aisles(m,s);
  apse(m);
  belfry(m);
  front(m,w)
}
