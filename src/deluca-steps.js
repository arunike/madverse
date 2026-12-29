// The ramp wall cuts off the upper flight on the west. The lower
// flight turns the corner at a mitre with the side approach.
import {CUT_STONE,ENAMEL,PAVING,STAIR} from './landmark-surfaces.js';
import {bough} from './botany.js';
import {random} from './geo.js';
import {unit} from './mesh.js';
import {axis,corner,east,handrails,labPoint,level,lip,lower,ramp,rampY,
  rise,run,turn,upper,atTurn,upramp} from './deluca-site.js';

const stone=0xd8cdb6,shade=0xafa28f,cap=0xebe2d1,steel=0xb8babb;
const xyz=([x,z],h)=>[x,h,z];
const distance=([x,z],[X,Z])=>Math.hypot(x-X,z-Z);

// Adjacent nosings have different lengths. End every tread and riser
// at the shared corner, including the small west-facing end of each.
export function course(m,p,q,h,last,apron,drop=rise,going=run){
  for(let i=0;i<p.length-1;i++){
    const a=p[i],b=p[i+1],c=q[i+1],d=q[i];
    const depth=apron ? .43 : drop,span=distance(a,b)/1.584;
    m.quad(xyz(a,h-depth),xyz(b,h-depth),xyz(b,h),xyz(a,h),shade,STAIR,span,.09);
    if(!last){
      const y=h-drop;
      m.quad(xyz(d,y),xyz(c,y),xyz(b,y),xyz(a,y),stone,apron?PAVING:STAIR,span,going/1.584)
    }
    const bright=([x,z],[X,Z],v)=>[x+.013*(X-x),h+v,z+.013*(Z-z)];
    m.quad(bright(a,d,-.028),bright(b,c,-.028),bright(b,c,0),bright(a,d,0),cap,STAIR,span,.031)
  }
}

// Three slender horizontal steel tubes. Continuous across the landing
// with a short level return just beyond the last tread on each flight.
function guard(m,points,lod){
  if(lod===2)return;
  const pipe=(p,q,r)=>m.tube(p,q,r,r,steel,4,ENAMEL);
  for(let i=0;i<points.length;i++){
    const [x,z,y]=points[i];
    if(!lod){
      pipe([x,y-.102,z],[x,y+.951,z],.024);
      // A flush foot plate. Its hidden underside need not be batched.
      if(points.length>2)m.quad([x-.056,y+.008,z+.056],[x+.056,y+.008,z+.056],
        [x+.056,y+.008,z-.056],[x-.056,y+.008,z-.056],0x868982,ENAMEL)
    }else if(i===0||i===points.length-1)m.panel(x,y+.427,z,.06,1.011,steel,ENAMEL);
    if(i===0)continue;
    const [X,Z,H]=points[i-1];
    if(lod){
      m.quad([X,H+.917,Z],[x,y+.917,z],[x,y+.975,z],[X,H+.975,Z],steel,ENAMEL);
      continue
    }
    for(const u of [.332,.633,.934])
      pipe([X,H+u,Z],[x,y+u,z],u>.9 ? .029 : .016)
  }
}

function stairGuard(m,u,lod,wrap=false){
  const rail=[];
  const push=(d,h)=>rail.push([...labPoint(u,d),h]);
  push(wrap?lower-.34:upper-.34,wrap?level-5*rise:level);
  for(const [d,h] of [[upper,level],[lower,level-5*rise]]){
    if(wrap&&d===upper)continue;
    for(let i=0;i<=5;i+=5)push(d+run*(i-.5),h-rise*i);
  }
  push(lower+run*5,level-10*rise);
  guard(m,rail,lod)
}

function court(m,lod){
  const t=upper+4*run;
  // Egress platform at door height, then the intermediate landing.
  m.flat([[ramp.west,ramp.top,...corner,...labPoint(east,0),...labPoint(east,upper),
    ...atTurn(upper),ramp.west,turn]],level,stone,PAVING,2.9);
  m.flat([[...atTurn(t),...labPoint(east,t),...labPoint(east,lower),...lip(0)[1]]],
    level-5*rise,stone,PAVING,2.91);
  const edge=d=>[atTurn(d),labPoint(east,d)];
  if(lod){
    const slope=(a,b,y)=>{
      for(let k=1;k<a.length;k++)
        m.quad(xyz(b[k-1],y-5*rise),xyz(b[k],y-5*rise),xyz(a[k],y),xyz(a[k-1],y),stone,STAIR,5,1)
    };
    slope(edge(upper),edge(t),level);
    slope(lip(0),lip(4),level-5*rise)
  }else for(let i=0;i<=4;i++){
    course(m,edge(upper+i*run),edge(upper+(i+1)*run),level-i*rise,i===4,false);
    course(m,lip(i),lip(i+1),level-(5+i)*rise,false,i===4)
  }
  // The last tread joins a narrow pitched apron, then the sidewalk.
  const a=lip(lod?4:5),b=lip(9);
  const y=level-10*rise;
  for(let i=1;i<a.length;i++)
    m.quad(xyz(b[i-1],y-.234),xyz(b[i],y-.234),xyz(a[i],y),xyz(a[i-1],y),stone,PAVING,5,.572);
  for(const s of handrails)stairGuard(m,s,lod);
  stairGuard(m,-.708,lod,true)
}

function rampWall(m,lod){
  const {west,east,base,top}=ramp;
  const first=rampY(base);
  m.quad([west,level,top],[east,level,top],[east,first,base],[west,first,base],
    stone,PAVING,1,(top-base)/2.84);
  // West bed, turn and recessed return under the windows. The cast
  // walls close the gap between the exposed ramp and the survey.
  for(const [x,z,X,Z] of upramp){
    const a=Math.atan2(Z-z,X-x),len=Math.hypot(X-x,Z-z);
    const f=rampY(z),t=rampY(Z);
    m.at(x,0,z,a);
    for(const s of [-1,1]){
      const h=s*.135;
      const A=[0,f-2.017,h],B=[len,t-2.017,h],C=[len,t+.128,h],D=[0,f+.128,h];
      if(s>0)m.quad(A,B,C,D,stone,CUT_STONE,len/1.323,2);
      else m.quad(B,A,D,C,stone,CUT_STONE,len/1.323,2)
    }
    m.quad([0,f+.128,.135],[len,t+.128,.135],[len,t+.128,-.135],[0,f+.128,-.135],
      cap,CUT_STONE,len/1.323,1);
    for(const [u,y,s] of [[0,f,-1],[len,t,1]]){
      // Only the two open ends are visible beyond sidewalk range.
      if(lod&&(u||z!==291.95))continue;
      const h=s*.135;
      m.quad([u,y-2.017,h],[u,y-2.017,-h],[u,y+.128,-h],[u,y+.128,h],stone,CUT_STONE)
    }
    if(lod===2)continue;
    guard(m,[[0,0,f+.107],[len,0,t+.107]],lod);
    if(!lod){
      const n=Math.ceil(len/1.921);
      for(let j=1;j<n;j++)m.cyl(j*len/n,f+(t-f)*j/n+.579,0,.023,.956,steel,4,.023,ENAMEL,false)
    }
  }
  m.at()
}

// The low bed west of the ramp follows the curve of the walk. Vary
// the spacing and crown heights, keeping each on the surveyed bank.
function westBed(m,w){
  const r=random(9971);
  for(let row=0;row<3;row++)for(let i=0;i<18;i++){
    const z=293.54+i*1.62+row*.328+(r()-.5)*.37;
    const width=Math.max(0,1-.0098*Math.max(0,z-312)**2);
    const x=-1024.39-width*(.235+row*2.045)+(r()-.5)*.207;
    const y=w.altitude(x,z)-.146;
    const tint=r()<.23 ? 0xe7c681 : 0xe4edbe;
    for(let k=0;k<3;k++){
      const a=k*2.094+r()*.867,s=Math.sin(a),c=Math.cos(a);
      const axis=[s*.368,.771+r()*.381,c*.368];
      bough(m,[x,y,z],axis,(2.23+r()*.364)*(.777+.216*width),r()*.424-.212,tint,41,unit([s,1.46,c]),.137)
    }
  }
}

function planting(m,w,lod){
  m.at(corner[0],0,corner[1],axis);
  if(lod){
    m.box(east+1.305,8.59,5.871,2.868,2.281,5.141,stone,CUT_STONE,1.26,true);
    return
  }
  // Raised east bed. Its long cheek is flush with the upper terrace.
  m.box(east,8.59,5.871,.257,2.281,5.141,stone,CUT_STONE,1.26,true);
  m.box(east+1.301,8.59,8.31,2.345,2.281,.251,stone,CUT_STONE,1.26,true);
  m.box(east+2.581,8.59,5.786,.24,2.281,4.91,stone,CUT_STONE,1.26,true);
  m.box(east+1.313,8.41,5.743,2.371,2.293,4.874,0x615045,0,0,true);
  m.box(east,9.755,5.871,.316,.106,5.233,cap,CUT_STONE);
  m.box(east+1.437,9.755,8.295,2.573,.106,.289,cap,CUT_STONE);
  m.box(east+2.58,9.755,5.725,.293,.106,4.82,cap,CUT_STONE);
  m.at();
  westBed(m,w)
}

export function delucaSteps(m,w,lod){
  court(m,lod);
  rampWall(m,lod);
  planting(m,w,lod)
}
