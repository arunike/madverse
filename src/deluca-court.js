// Two shorter flights face Babcock near the rail crossing. The masonry
// return runs square with the building and disappears under a side ramp.
import {CUT_STONE,PAVING,STAIR,ENAMEL} from './landmark-surfaces.js';
import {course} from './deluca-steps.js';
import {bough} from './botany.js';
import {random} from './geo.js';
import {unit} from './mesh.js';
import {along,terrace,foot,low,high,edge,inner,outer,tail,side,top,half,
  rise,run,bank,head,descent,nose,rails,sides} from './deluca-east.js';

const stone=0xd8cdb6,cap=0xebe2d1,steel=0xb8babb,mulch=0xe3d1c2;
const v=([x,z],y)=>[x,y,z];

function rail(m,list){
  // The inner horizontals in this run are fine stainless strips.
  for(let i=0;i<list.length;i++){
    const [x,z,y]=list[i];
    m.tube([x,y-.091,z],[x,y+.94,z],.023,.023,steel,4,ENAMEL);
    if(!i)continue;
    const [X,Z,Y]=list[i-1];
    m.tube([X,Y+.934,Z],[x,y+.934,z],.027,.027,steel,4,ENAMEL);
    for(const u of [.336,.642])
      m.quad([X,Y+u,Z],[x,y+u,z],[x,y+u+.032,z],[X,Y+u+.032,Z],steel,ENAMEL)
  }
}

function flights(m,lod){
  const bankEnd=terrace(bank,0);
  const entry=[...bankEnd,-957.3,348.5,-955.9,345.8,-949.6,349,-941.8,349,-941.8,inner,
    side,inner,...edge(high),...terrace(bank,high)];
  m.flat([entry],top,stone,PAVING,2.94);
  const row=d=>[terrace(bank,d),edge(d)];
  const mid=high+3*run;
  m.flat([[...terrace(bank,mid),...edge(mid),...edge(low),...terrace(bank,low)]],
    half,stone,PAVING,2.94);
  const strip=(a,b,y,h,tile)=>{
    for(let k=1;k<a.length;k++)
      m.quad(v(b[k-1],h),v(b[k],h),v(a[k],y),v(a[k-1],y),stone,tile,5,.691)
  };
  if(lod){
    strip(row(high),row(mid),top,half,STAIR);
    strip(nose(0),nose(3),half,foot,STAIR)
  }else{
    for(let i=0;i<4;i++){
      const a=high+i*run;
      course(m,row(a),row(a+run),top-i*rise,i===3,false,rise,run);
      course(m,nose(i),nose(i+1),half-i*rise,false,i===3,rise,run)
    }
    for(const a of rails){
      const pts=[];
      for(const [d,y] of [[high,top],[low,half]]){
        pts.push([...terrace(a,d-run/2),y],[...terrace(a,d+3.5*run),y-rise*4])
      }
      rail(m,pts)
    }
  }
  const y=foot-.237*run*2;
  strip(nose(lod?3:4),nose(6),foot,y,PAVING);
  if(!lod){
    const a=low+run*4,b=low+run*6;
    m.quad(v(terrace(bank-.68,b),y-.187),v(terrace(bank,b),y),
      v(terrace(bank,a),foot),v(terrace(bank-.68,a),foot-.187),stone,PAVING)
  }
}

function ramp(m,lod){
  for(const [x,X] of [[side,head],[head,tail+.46]])
    m.quad([x,descent(x),outer],[X,descent(X),outer],[X,descent(X),inner],[x,descent(x),inner],
      stone,PAVING,(X-x)/3,1);
  for(const [x,z,X,Z] of sides){
    const len=Math.hypot(X-x,Z-z);
    const h=z===349?top:descent(x);
    const p=z===349?top:descent(X);
    if(lod){
      m.quad([x,h-1.574,z],[X,p-1.574,Z],[X,p+.127,Z],[x,h+.127,z],stone,CUT_STONE,len/1.255,1.263);
      continue
    }
    m.at(x,0,z,Math.atan2(Z-z,X-x));
    for(const s of [-.126,.126]){
      const a=[0,h-1.574,s],b=[len,p-1.574,s],c=[len,p+.127,s],d=[0,h+.127,s];
      if(s>0)m.quad(a,b,c,d,stone,CUT_STONE,len/1.255,1.263);
      else m.quad(b,a,d,c,stone,CUT_STONE,len/1.255,1.263)
    }
    m.quad([0,h+.127,.126],[len,p+.127,.126],[len,p+.127,-.126],[0,h+.127,-.126],cap,CUT_STONE);
    if(X===tail){
      m.quad([len,p-1,.126],[len,p-1,-.126],[len,p+.127,-.126],[len,p+.127,.126],stone,CUT_STONE)
    }
    const n=Math.ceil(len/2.077);
    rail(m,[[0,0,h+.124],[len,0,p+.124]]);
    for(let j=1;j<n;j++)m.cyl(j*len/n,h+(p-h)*j/n+.592,0,.021,.929,steel,4,.021,ENAMEL,false)
    m.at()
  }
}

// Round tapered pots sit on the two capped ends visible from Babcock.
function pot(m,x,z,y){
  const n=11,t=y+.493;
  m.cyl(x,y+.224,z,.385,.538,0x80746a,n,.693,CUT_STONE,false);
  const rim=(k,r)=>[x+r*Math.sin(k*2*Math.PI/n),t,z+r*Math.cos(k*2*Math.PI/n)];
  for(let k=0;k<n;k++){
    const a=rim(k,.607),b=rim(k+1,.607);
    m.quad(a,rim(k,.693),rim(k+1,.693),b,stone,CUT_STONE);
    m.tri([x,t-.04,z],a,b,0x645138)
  }
  for(let i=0;i<3;i++){
    const s=Math.sin(2.09*i),c=Math.cos(2.09*i);
    bough(m,[x,t-.08,z],[s*.186,.561+i*.119,c*.194],1.283,.12*i-.101,
      i===1?0xf2af72:0xfce3b9,41,unit([s,1.32,c]),.116)
  }
}

function plantedWall(m,lod){
  const mid=(bank+2.56)/2,len=bank-2.56;
  m.at(-1006.1,0,328.1,along);
  m.panel(mid,8.64,5.143,len,2.15,stone,CUT_STONE,len/1.48,1.544);
  m.quad([bank,7.66,5.143],[bank,7.66,0],[bank,9.715,0],[bank,9.715,5.143],stone,CUT_STONE,3,1.6);
  m.quad([2.56,9.61,5.143],[bank,9.61,5.143],[bank,9.61,0],[2.56,9.61,0],mulch,38,len/2.23,2.584);
  if(lod)return;
  m.box(mid,9.766,5.012,len+.017,.138,.366,cap,CUT_STONE);
  m.box(bank-.123,9.766,2.415,.342,.138,4.81,cap,CUT_STONE);
  pot(m,1.86,3.79,9.556);
  pot(m,48.54,3.84,9.61);
  const r=random(181);
  for(let j=0;j<25;j++){
    const x=3.591+j*1.777,z=3.63+.441*r(),h=.662+.473*r();
    for(let i=0;i<2;i++){
      const a=.36+r()*.629+i*1.91,s=Math.sin(a),c=Math.cos(a);
      bough(m,[x,9.532,z],[s*.361,h,c*.361],2.532,r()*.484-.232,0xe6dcb2,41,unit([s,1.49,c]),.14)
    }
  }
  for(let j=0;j<13;j++){
    const x=4.89+j*3.445,d=1.18+r()*.561;
    bough(m,[x,9.496,d],[.212,.733+.247*r(),.476],3.265,.167,
      j%3?0xe9bf83:0xdbe7b8,41,unit([.112,1,.386]),.186)
  }
}

export function babcockCourt(m,lod){
  flights(m,lod);
  ramp(m,lod);
  plantedWall(m,lod)
}
