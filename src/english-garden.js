// Open wood pergola, sunken flower garden and the summerhouse at
// the far end of the English lawn. See tests/english-garden.md.
import {random,TAU} from './geo.js';
import {unit,shade} from './mesh.js';
import {bough} from './botany.js';
import {OAK,PAVING,CUT_STONE,PICKETS,STAIR} from './landmark-surfaces.js';
import {angle,arbor,point,level,gx,gz,posts,rows,hedges,seats,urns,stairs,paving as walk} from './garden-site.js';

const paint=0xf4f0e5,white=0xf0ede5,trim=0xe2e3d9,stone=0xccbea9;
const ground=(w,x,z)=>w.altitude(...point(x,z));

function terrace(m,lod){
  // This brick pavement sits on the retained edge of the earthwork.
  // Ease the west and east ends into the mapped path at both junctions.
  const south=1.982;
  const at=(u,v)=>[u,walk(u,v),v];
  m.quad(at(-10.32,south),at(10.39,south),at(10.39,-1.72),at(-10.32,-1.72),0xdec7ad,PAVING,96,17);
  const wall=(u,v,a,b)=>{
    const p=at(u,v),q=at(a,b),len=Math.hypot(a-u,b-v);
    m.quad([u,6.51,v],[a,6.51,b],q,p,0xab9981,46,len/2.28,(walk(a,b)-6.51)/2.28)
  };
  wall(-10.32,south,10.39,south);
  wall(-10.32,-1.72,-10.32,south);
  wall(10.39,south,10.39,-1.72);
  wall(10.39,-1.72,-10.32,-1.72);
  if(lod>1)return;
  const base=walk(.22,south);
  m.box(.22,base+.053,south,11.43,.213,.348,stone,CUT_STONE,.86,true);
  for(const h of [.273,1.026])m.box(.22,base+h,south,11.45,.083,.1,paint,OAK);
  for(let i=0;i<9;i++){
    const u=-5.44+i*1.415;
    m.box(u,base+.607,south,.092,.969,.096,trim,OAK,0,true);
    if(i===8||lod)continue;
    for(const d of [-1,1])
      m.tube([u,base+.643+d*.351,south],[u+1.415,base+.643-d*.351,south],.034,.034,white,4)
  }
}

function descent(m,lod){
  const {u,half,start,run,top,bottom,count}=stairs;
  const rise=(top-bottom)/count,tread=run/count;
  m.box(u,top-.391,start-.642,2*half,.782,1.284,0xd6c9b3,PAVING,.594,true);
  for(let i=0;i<count;i++){
    const v=start+tread*(i+.5),h=top-rise*(i+.5);
    m.box(u,h-.39,v,2*half,.78,tread,0xd5ccbc,STAIR,.506,true);
    if(!lod)m.box(u,h-.025,v+tread*.5,.019+half*2,.051,.049,0xe0d6c3,CUT_STONE)
  }
  if(lod>1)return;
  for(const d of [-1,1]){
    const a=u+d*(half+.097);
    m.quad([a,bottom-.21,start-.46],[a,bottom-.21,start+run+.22],
      [a,bottom+.207,start+run+.22],[a,top+.185,start-.46],stone,46,.978,.472);
    m.tube([a,top+.188,start-.46],[a,bottom+.193,start+run+.22],.143,.143,stone,4,CUT_STONE,1,true)
  }
}

function whiteSeat(m,x,y,z,lod){
  const bench=0xc9d7d2;
  m.box(x,y+.438,z,1.874,.074,.495,bench,OAK);
  m.panel(x,y+.731,z-.229,1.848,.58,bench,PICKETS,16,1);
  if(lod)return;
  m.box(x,y+1.016,z-.228,1.924,.068,.076,0xe6ece7,OAK);
  for(const d of [-.838,.838]){
    m.box(x+d,y+.454,z-.233,.071,1.146,.075,bench,OAK);
    m.box(x+d,y+.294,z+.202,.07,.756,.072,bench,OAK);
    m.box(x+d,y+.688,z+.043,.084,.059,.574,0xdee6df,OAK);
  }
  for(const v of [-.152,-.05,.052,.154])m.quad([x-.934,y+.477,z+v],[x+.934,y+.477,z+v],
    [x+.934,y+.477,z+v-.009],[x-.934,y+.477,z+v-.009],0x716853)
}

// Late perennials and rough grasses use the existing cutouts in the
// game atlas. Turn fans away from one another to keep them full from
// above as well as from an eye-level path.
export function clump(m,x,y,z,h,color,tile,r,n){
  const start=r()*TAU;
  for(let j=0;j<n;j++){
    const a=start+j*2.39996,s=Math.sin(a),c=Math.cos(a),H=h*(.797+r()*.26);
    const k=tile===72&&j===0&&n>1?41:tile;
    const tone=k===tile?color:0xd6d89e;
    bough(m,[x,y,z],[s*H*.395,H,c*H*.395],H*(k===41?1.51:1.13),r()*.35,
      shade(tone,.864+.228*r()),k,unit([s,1.333,c]),.089)
  }
}

function planters(m,lod,r){
  for(const [u,v] of urns){
    const y=walk(u,v),iron=0x754038;
    m.box(u,y+.189,v,.322,.384,.322,iron,CUT_STONE,0,true);
    m.cyl(u,y+.64,v,.112,.516,iron,lod?6:10,.284,0,false);
    if(!lod){
      m.box(u,y+.387,v,.381,.066,.38,0x663c31,CUT_STONE);
      m.cyl(u,y+.877,v,.292,.059,0x8e5044,10,.302,0,false);
      m.cyl(u,y+.542,v,.14,.177,iron,10,.205,0,false);
      m.cyl(u,y+.856,v,.262,.037,0x4b3829,10)
    }
    clump(m,u,y+.843,v,.517,0xe4bb67,72,r,lod?2:4)
  }
}

function climbing(m,u,v,H,r,lod){
  // Coil outside the corners. A straight chord between opposite sides
  // would run through the post, leaving the shoots disconnected.
  const start=level(u,v)+.033;
  const phase=u*.117+v;
  const vine=t=>{
    const angle=phase+t*8.979,a=Math.sin(angle),b=Math.cos(angle);
    const radius=(.182+.01*Math.sin(angle*3.37))/Math.max(Math.abs(a),Math.abs(b));
    return [u+a*radius,start+t*H,v+b*radius]
  };
  let p=vine(0);
  if(!lod)for(let i=1;i<=19;i++){
    const k=i/19,q=vine(k);
    m.tube(p,q,.036-.019*k,.035-.019*k,0x684631,4,11,.434);
    p=q
  }
  const n=lod?3:9;
  for(let i=0;i<n;i++){
    const k=(i+.317)/n;
    const [x,y,z]=vine(k);
    const s=(x-u)*5.1,c=(z-v)*5.1;
    const size=(.466+r()*.196)*(lod?1.347:1),tile=r()<.64?41:r()<.472?34:75;
    const tint=tile===41?0xd9d2a7:tile===75?0xf2c584:0xecc49b;
    bough(m,[x,y,z],[s*.183,size,c*.134],size*(.972+k*.369),.078,tint,tile,unit([s,1.18,c]),.149);
    if(!lod)bough(m,[x,y,z],[c*.202+s*.095,size*.724,-s*.219+c*.094],
      size*.691,.174,tint,tile,unit([s+.23,1.35,c]),.137)
  }
}

function pergola(m,lod){
  const near=lod===0,r=random(661);
  const wings=10.427,high=11.443;
  for(const [i,u] of posts.entries()){
    const tall=i===2||i===3,H=tall?high:wings;
    for(const v of rows){
      const y=level(u,v)-.226;
      m.box(u,(H+y)*.5,v,.206,H-y,.22,paint,OAK,0,true);
      if(near){
        m.box(u,y+.354,v,.268,.337,.278,trim,CUT_STONE,0,true);
        m.box(u,H-.432,v,.273,.085,.293,trim,OAK,0,true)
      }
      if(lod<2&&(tall||i===1||i===4))climbing(m,u,v,H-y-.233,r,lod)
    }
    if(lod<2)m.box(u,H-.25,.115,.146,.202,3.82,white,OAK);
  }
  for(const v of rows){
    m.box(.262,wings-.135,v,20.346,.238,.178,paint,OAK);
    m.box(.427,high-.137,v,6.12,.245,.17,paint,OAK)
  }
  // Raised, slightly deeper centre and lower side wings. Air and
  // shadows fall between separate members, even in the middle mesh.
  for(const [l,h,n,y,depth] of [[-9.912,-2.521,17,wings,4.63],[-2.437,3.418,14,high,5.57],[3.607,10.457,16,wings,4.63]]){
    const total=lod>1?3:lod?Math.ceil(n*.53):n;
    for(let i=0;i<total;i++){
      const u=l+i*(h-l)/(total-1);
      if(lod)m.quad([u,y,.107+depth*.5],[u+.175,y,.107+depth*.5],
        [u+.175,y,.107-depth*.5],[u,y,.107-depth*.5],paint);
      else m.box(u,y+.068,.107,.09,.152,depth,paint,OAK)
    }
  }
  if(lod>1)return;
  for(const v of rows)for(let j=0;j<(near?38:14);j++){
    const u=-5.597+(near?.325:.867)*j,raised=u> -2.03&&u<2.96;
    const y=(raised?high:wings)+.172;
    const size=.478+r()*.421,k=j%7<3?75:r()<.248?34:41;
    const tint=k===75?0xf1be9d:k===34?0xecba88:0xd4d4a9;
    const offset=r()*.349-.174;
    bough(m,[u,y,v+offset],[.122+r()*.579,-size*(.399+.34*r()),v*.269],
      size*(near?1.12:1.857),.13,tint,k,unit([.28,1,v*.418]),.125);
    if(near)for(let n=0;n<2;n++){
      const z=v*(.96-n*.523)+offset,w=.462+r()*.341;
      const drift=-.119+r()*.364;
      bough(m,[u-.167,y-.044,z],[drift,-.105+r()*.274,-v*(.481+r()*.236)],
        w,.04+r()*.384,shade(tint,1.227),k,unit([.15,1,z*.26]),.127)
    }
  }
  for(const u of seats)whiteSeat(m,u,walk(u,-1.34),-1.34,lod);
  planters(m,lod,r)
}

// The pyramid roof has a low flare over the lattice and steeper
// shingled faces above. Eave and peak are common to all detail levels.
function summerhouse(m,lod){
  const {u,v,post:a,floor:y}=arbor;
  const h=9.931;
  m.box(u,y-.187,v,3.6,.374,3.59,0xccbdac,PAVING,.602,true);
  m.box(u,h-.733,v-a,3.198,1.522,.123,trim,OAK);
  m.box(u,y+.632,v-a,3.195,1.361,.139,trim,OAK);
  for(const d of [-1,1]){
    for(const s of [-1,1])m.box(u+d*a,(h+y)*.5,v+s*a,.184,h-y,.182,white,OAK,0,true);
    m.box(u+d*a,y+.418,v,.116,.904,3.106,trim,OAK,0,true)
  }
  m.box(u,h+.034,v,4.147,.181,4.16,white,OAK);
  const ring=(w,z)=>[[-w,w],[w,w],[w,-w],[-w,-w]].map(([x,b])=>[u+x,z,v+b]);
  const low=ring(2.151,10.056),high=ring(1.617,10.235);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    m.quad(low[i],low[j],high[j],high[i],0xcdbdb1,13,1.96,.263);
    m.tri(high[i],high[j],[u,11.418,v],0xb39c90,13,1.595,.991)
  }
  if(lod>1)return;
  m.cyl(u,11.635,v,.062,.691,0x7f7d72,6,.013);
  m.cyl(u,11.691,v,.087,.137,0x7b776b,6,.065);
  m.box(u,9.861,v,3.322,.215,3.311,trim,OAK);
  if(lod)return;
  for(const d of [-1,1]){
    for(const t of [-1,1])m.box(u+d*a,9.599,v+t*a,.252,.14,.25,trim,OAK);
    m.box(u+d*a,8.256,v,.192,.086,3.109,white,OAK);
    for(let j=-6;j<=6;j++){
      const delta=j*.363;
      const v0=Math.max(-1.424,delta-.747),v1=Math.min(1.424,delta+.747);
      if(v1<=v0)continue;
      for(const s of [-1,1]){
        const x=u+d*a+s*.018;
        m.tube([x,9.021+(v0-delta)*s,v+v0],[x,9.021+(v1-delta)*s,v+v1],.031,.031,trim,4)
      }
    }
  }
  m.box(u,9.301,v+a,2.941,.052,.09,white,OAK);
  for(const d of [-1,1])for(let i=-5;i<5;i++){
    const x=u+i*.28;
    m.tube([x,9.312,v+a+d*.014],[x+d*.438,9.756,v+a+d*.014],.034,.034,trim,4)
  }
  whiteSeat(m,u,y,v-1.102,lod)
}

function border(m,w,lod,r){
  for(const [x,north,end,y] of hedges){
    const top=y-.14,n=lod===0?18:lod===1?8:3;
    for(let i=0;i<n;i++){
      const z=north+(end-north)*(i+.5)/n,h=ground(w,x,z)-.159,span=(end-north)/n;
      const peak=top+.097*r(),foliage=shade(0xb7c592,.845+.174*r());
      for(const d of [-1,1]){
        const a=x+d*.73;
        m.quad([a,h,z-d*span*.5],[a,h,z+d*span*.5],[a-d*.12,peak,z+d*span*.5],
          [a-d*.12,peak,z-d*span*.5],0x7d8858,41,1,1,0,0,unit([d,.54,.017]));
        if(lod<2)bough(m,[a,h,z],[d*.031,peak-h+.147,.06],span*1.837,
          r()*.114,foliage,41,unit([d,.315,.18]),.113)
      }
      m.quad([x-.68,peak,z+span*.5],[x+.68,peak,z+span*.5],[x+.68,peak,z-span*.5],
        [x-.68,peak,z-span*.5],0xc1cc91,41);
      if(!lod)clump(m,x,h,z,(peak-h)*.945,0x9faa7d,41,r,3)
    }
    if(lod>1)continue;
    for(const d of [-1,1]){
      const z=d>0?end:north,h=ground(w,x,z)-.14;
      bough(m,[x,h,z],[d*.066,y-h,-d*.186],2.289,.03,0x8d9d70,41,unit([.1,.523,d]),.15)
    }
  }
  if(lod>1)return;
  for(const u of [-8.882,9.473]){
    const n=lod?11:33;
    for(let j=0;j<n;j++){
      const v=-2.08-j*15.76/n,x=u+.479*(r()-.5);
      const y=ground(w,x,v)-.12;
      clump(m,x,y,v,(lod?1.21:.56)+.613*r(),0xdfd7a6,j%7===2?75:j%4===1?43:41,r,lod?1:3)
    }
  }
}


// Mixed borders, a pair of urns flanking the little white summerhouse
// and a low evergreen planting below the south rail.
function gardenBeds(m,w,lod,r){
  if(lod>1)return;
  const bank=(u,v,h,n=3,k=41,tint=0xd9d599)=>{
    clump(m,u,ground(w,u,v)-.092,v,h,tint,k,r,lod?2:n)
  };
  for(const d of [-1,1]){
    // Leave the path from the NE clear. This angles back towards
    // the east entrance outside the summerhouse.
    const n=lod?6:15;
    for(let i=0;i<n;i++){
      const f=(i+.36)/n,u=arbor.u+d*(3.266+4.117*f),v=-26.433+(d<0?4.924:2.170)*f;
      const h=(d<0?1.463:1.263)+r()*.593;
      bank(u,v,h,4,i%6===2?75:41,0xd7c8a3);
      if(!lod&&d<0)bank(u-.28,v+.793,.636+r()*.371,3,i%5?43:42,0xe0d4b9)
    }
    for(let j=0;j<(lod?4:9);j++){
      const u=arbor.u+d*(r()*.34+j*(lod?1.56:.739));
      bank(u,-29.827+r()*.504,1.751+r()*.679,4,41,0xa9b392)
    }
    const x=arbor.u+d*(d>0?2.748:2.449),z=d>0?-24.94:-23.217;
    bank(x+d*.821,z-.37,1.178,5,41,0xc9cd94);
    if(lod)continue;
    const a=d>0?2.58:-1.319,b=d>0?-24.083:-22.897,h=ground(w,a,b);
    m.box(a,h+.082,b,.42,.224,.42,0xab9a82,CUT_STONE,0,true);
    m.cyl(a,h+.343,b,.141,.312,0xc6b192,8,.209,CUT_STONE,false);
    m.cyl(a,h+.572,b,.203,.236,0xd2bb9a,9,.345,CUT_STONE,false);
    m.cyl(a,h+.721,b,.359,.071,stone,10,.368,CUT_STONE);
    clump(m,a,h+.696,b,.413,0xeacda9,41,r,4)
  }
  if(lod)return;
  for(let i=0;i<20;i++){
    const u=-5.061+i*.546;
    bank(u,2.777+.156*r(),.486+r()*.336,3,i%6===2?75:41,0xb4bf91)
  }
}

export function englishGarden(m,w,lod){
  m.at(gx,0,gz,angle);
  terrace(m,lod);
  descent(m,lod);
  pergola(m,lod);
  summerhouse(m,lod);
  border(m,w,lod,random(1947));
  gardenBeds(m,w,lod,random(1923));
  m.at()
}
