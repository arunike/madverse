// Street batch for Union South's lower tree court and the tables one
// storey above it. All coordinates are in metres. No added texture slots.
import {polar,lip,start,end,low,rise,stage,planter,rim,seat,rails,vent,lights} from './union-court.js';

const paving=37,stone=0xfaf6ef,face=0xb9ac9d,gold=0xffc663;
const at=(p,i,y)=>[p[i],y,p[i+1]];
function side(m,a,b,bottom,y,tint){
  const len=Math.hypot(b[0]-a[0],b[2]-a[2]);
  m.quad([a[0],bottom,a[2]],[b[0],bottom,b[2]],[b[0],y,b[2]],[a[0],y,a[2]],tint,paving,len*.71,(y-bottom)*.71)
}
function block(m,p,y,top,body,lod){
  m.flat([p],y,top,p===stage?10:paving,p===stage?5.72:1.96);
  const reverse=p===stage||p===planter;
  for(let i=0;i<p.length;i+=2){
    const j=(i+2)%p.length;
    const a=at(p,reverse?j:i,y),b=at(p,reverse?i:j,y);
    if(lod)side(m,a,b,6.89,y,body);
    else{
      side(m,a,b,6.89,y-.062,body);
      side(m,a,b,y-.062,y,0xeee5d6)
    }
  }
}

// Pale stone caps, darker vertical reveals and a narrow recess of rock
// mulch along the curved walk. The platform is higher than either bed.
function court(m,lod){
  block(m,stage,7.945,stone,face,lod);
  block(m,rim,7.91,0xf1ebe0,0xc8bdac,lod);
  block(m,seat,7.675,stone,0xc6bcae,lod);
  block(m,planter,7.699,stone,face,lod);
  if(lod===2)return;
  const p=[-678.45,590.08,-678.06,588.86,-674.04,590.62,-670.71,592.39,
    -668.17,594.23,-668.55,594.99,-670.94,593.46,-675.57,591.03];
  m.flat([p],7.711,0xafa598,5,.572);
  if(!lod){
    // Angular limestone pieces in the trough. Fixed placement keeps the
    // campus random streams independent of the number of rocks.
    const base=[[-.168,0,-.076],[.088,0,-.125],[.187,0,.084],[-.095,0,.145]];
    const palette=[0xb9b3a2,0x9a908c,0xcabda9,0x969183,0x76695e];
    for(let j=0;j<3;j++)for(let i=0;i<18;i++){
      const t=(i+.26*j)/18,q=i*17+j*7,h=.069+.021*Math.sin(q);
      const x=-677.97+t*9.41+j*.181,z=590.01+t*(3.9+t*1.12)-j*.328;
      m.at(x,7.697,z,q);
      const c=palette[q%5];
      const top=base.map(([u,,v],k)=>[u*.76+.016,h+.021*Math.cos(q+k),v*.62]);
      m.quad(top[0],top[3],top[2],top[1],c,paving,.24,.13);
      for(let k=0;k<4;k++){
        const b=(k+1)%4;
        m.quad(base[k],top[k],top[b],base[b],c,paving,.125,.27)
      }
    }
    m.at()
  }
}

// Five broad, nearly level curved treads. Build the edge returns down
// into the terrain so the flight reads as a stair from both sides.
function steps(m,w,lod){
  const n=lod===2?7:14;
  const point=(r,a,y)=>{const [x,z]=polar(r,a);return [x,y,z]};
  for(let i=0;i<5;i++){
    const y=low+rise*(i+1);
    function section(t){
      const r=lip(i,t),q=i<4?lip(i+1,t):r+.37;
      return [point(r,t,low-.3),point(r,t,y),point(r+.128,t,y),point(q,t,y)]
    }
    let a=section(start);
    for(let j=1;j<=n;j++){
      const t=start+(end-start)*j/n,b=section(t),u=(j-1)*.74;
      m.quad(a[0],a[1],b[1],b[0],0x897669,paving,.42,.78);
      m.quad(a[1],a[2],b[2],b[1],gold,paving,.089,.74,0,u);
      const width=Math.hypot(a[3][0]-a[2][0],a[3][2]-a[2][2]);
      // Narrow contraction joints lie in the same plane as the top
      // slabs. Shared edges keep the two surfaces flush.
      if(!lod&&!(j%2)){
        const joint=(p,q)=>[q[0]+.014*(p[0]-q[0]),y,q[2]+.014*(p[2]-q[2])];
        const p=joint(a[2],b[2]),q=joint(a[3],b[3]);
        m.quad(p,q,b[3],b[2],0xada599,paving,width/1.94,.01,0,u+.73);
        m.quad(a[2],a[3],q,p,stone,paving,width/1.94,.73,0,u)
      }else m.quad(a[2],a[3],b[3],b[2],j%3?stone:0xf2eee6,paving,width/1.94,.74,0,u);
      if(j===1)side(m,a[1],a[3],low-.3,y,face);
      if(j===n)side(m,b[3],b[1],low-.3,y,face);
      if(i===4){
        // Fade the outer apron into the higher Wendt approach.
        const outer=angle=>{
          const p=point(lip(4,angle)+1.74,angle,0);
          p[1]=w.altitude(p[0],p[2])-.02;
          return p
        };
        const p=outer(t-(end-start)/n),q=outer(t);
        m.quad(a[3],p,q,b[3],stone,paving,.71,.74,0,u);
        if(j===1)m.tri(a[3],p,[a[3][0],low,a[3][2]],face,paving);
        if(j===n)m.tri(b[3],[b[3][0],low,b[3][2]],q,face,paving)
      }
      a=b
    }
  }
  if(lod===2)return;
  for(const [x,z,X,Z] of rails){
    const a=[x,w.floor(x,z)+.871,z],b=[X,w.floor(X,Z)+.871,Z];
    const tube=(p,q)=>m.tube(p,q,.028,.028,0x948e81,6,-3);
    tube([x,w.altitude(x,z)-.06,z],a);tube(a,b);tube([X,w.altitude(X,Z)-.06,Z],b)
  }
}

function fittings(m,w,lod){
  const bronze=0x48403b;
  for(const [x,z,h] of lights){
    const y=w.altitude(x,z);
    m.at(x,h,z,x< -665?-.52:.748);
    m.cyl(0,(y-h)*.5-.08,0,.078,h-y+.1,bronze,lod?5:8,.061,0,false);
    m.box(0,-.118,0,1.095,.076,.089,bronze);
    for(const d of [-.528,.528]){
      m.box(d,-.107,0,.578,.149,.434,bronze);
      if(!lod)m.box(d,-.19,0,.487,.036,.368,0xf4ead6)
    }
  }
  // The short, open-ended silver vent by the outermost riser.
  const [x,z]=vent;
  m.at(x,w.altitude(x,z),z,.38);
  const n=lod?8:16,point=(i,r,top)=>{
    const t=Math.PI*2*i/n,s=Math.sin(t);
    return [r*Math.cos(t),top?2.743-s*.169:-.097,r*s]
  };
  for(let i=0;i<n;i++){
    const a=point(i,.329,true),b=point(i+1,.329,true);
    const c=point(i,.276,true),d=point(i+1,.276,true);
    m.quad(point(i,.329,false),a,b,point(i+1,.329,false),0xada99f,-3);
    m.quad(a,c,d,b,0xf0ead9);
    m.quad(c,point(i,.276,false),point(i+1,.276,false),d,0x372e27)
  }
  m.at()
}


// The orange, yellow and green tables are on the second floor. The
// chairs have the radial cut-outs visible through the parapet rail.
const colours=[0xf48e27,0xf7c340,0x388867];
function chair(m,c){
  m.cyl(0,.447,0,.214,.036,c,8);
  for(const x of [-.163,.163])for(const z of [-.143,.143])
    m.tube([x*1.18,0,z*1.18],[x,.446,z],.015,.016,c,3);
  for(const x of [-.133,.133])
    m.tube([x,.442,.135],[x,.597,.205],.016,.016,c,3);
  const p=(i,r)=>[r*Math.cos(i),.73+r*Math.sin(i),.224+r*.18*Math.sin(i)];
  const d=2*Math.PI/12;
  for(let i=0;i<12;i++){
    const t=i*d;
    m.quad(p(t,.22),p(t+d,.22),p(t+d,.19),p(t,.19),c);
    m.quad(p(t,.19),p(t+.129,.19),p(t+.22,.071),p(t,.071),c);
    m.tri(p(t,.071),p(t+d,.071),[0,.73,.224],c)
  }
}
function tables(m){
  // Centre, heading along the rail, colour. Verify support on the
  // stepped-down roof slab of Union South above the lower walk.
  const floor=11.858;
  for(const [x,z,a,k] of [[-662.8,583.9,.582,1],[-656.32,588.61,.716,2],
    [-651.46,593.58,.855,0],[-647.29,600.09,1.052,1]]){
    const c=colours[k];
    m.at(x,floor,z,a);
    m.cyl(0,.741,0,.525,.056,c,12,.515,-2);
    for(const i of [.66,2.75,4.84]){
      const u=Math.cos(i),v=Math.sin(i);
      m.tube([u*.382,0,v*.382],[u*.145,.728,v*.145],.019,.018,c,4)
    }
    for(const d of [-1,1]){
      const [u,,v]=m.at(x,floor,z,a).point(d*.78,0,.187*d);
      m.at(u,floor,v,a+(d<0?1.81:-1.335));
      chair(m,colours[(k+d+3)%3])
    }
  }
  m.at()
}

export function courtArt(m,w,lod){
  m.at();
  court(m,lod);
  steps(m,w,lod);
  fittings(m,w,lod);
  if(!lod)tables(m)
}

export function courtProps(w,tiles){
  if(!w.southCourt)return;
  const [x,z]=lights[0];
  tiles.insert({kind:'union-court',x,z,a:0,y:w.floor(x,z)},x,z)
}
