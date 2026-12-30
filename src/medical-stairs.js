// University Avenue, outside the Medical Sciences Center. The upper
// apron is much wider than the four flights down to the crosswalk.
import {CUT_STONE,ENAMEL,BALUSTER,PAVING,STAIR} from './landmark-surfaces.js';
import {door,angle,half,terrace,flights,widths,bow,rails,postRun,plan,cheek} from './medical-center-site.js';

const stone=0xcabcaa,tread=0xbfb9b0,riser=0xb5ac9e,edge=0xd8cbb8,iron=0x303231;
const paved=(m,x,X,z,Z,y,Y,material=PAVING)=>{
  m.quad([x,y,Z],[X,y,Z],[X,Y,z],[x,Y,z],tread,material,(X-x)/1.67,(Z-z)/1.67)
};
function stoneRail(m,s){
  // The cap bridges a row of turned stone balusters. Front and back
  // masks leave daylight between them in the view down the stairs.
  const x=(half+cheek)/2*s,w=half-cheek-.703;
  m.panel(x,9.872,11.598,half-cheek,.882,riser,CUT_STONE);
  m.box(x,10.252,11.37,w,.22,.558,stone,CUT_STONE,0,true);
  for(const k of [-1,1]){
    m.quad([x-k*w/2,10.346,11.37+.127*k],[x+k*w/2,10.346,11.37+.127*k],
      [x+k*w/2,11.03,11.37+.127*k],[x-k*w/2,11.03,11.37+.127*k],stone,BALUSTER,26,1)
  }
  m.box(x,11.089,11.37,w,.153,.529,stone,CUT_STONE);
  for(const u of [cheek+.317,half-.322]){
    m.box(s*u,10.521,11.37,.611,1.181,.632,stone,CUT_STONE,0,true);
    m.box(s*u,11.147,11.37,.715,.134,.704,edge,CUT_STONE,0,true)
  }
}
function flank(m,s){
  for(let k=1;k<plan.length;k++){
    const [u,d]=plan[k-1],[U,D]=plan[k];
    const h=k===1?10.331:k<4?9.96:k<6?9.43:8.976;
    const l=s*u,r=s*U,z=s*.379;
    const a=[l,h,d],b=[r,h,D],c=[r+z,h,D],e=[l+z,h,d],bottom=p=>[p[0],h-1.399,p[2]];
    const q=(a,b,c,d,color=stone)=>s>0?m.quad(a,b,c,d,color,CUT_STONE):m.quad(b,a,d,c,color,CUT_STONE);
    q(bottom(a),bottom(b),b,a);
    q(bottom(c),bottom(e),e,c);
    q(a,b,c,e,edge);
    if(k!==2&&k!==4)q(bottom(b),bottom(c),c,b);
    if(k===plan.length-1){
      // Overhanging coping above the long straight walls.
      const x=(l+z/2);
      m.box(x,h+.023,(D+d)/2,.573,.127,D-d+.153,stone,CUT_STONE)
    }
  }
}
function railing(m,j){
  const [l,r,h,g]=flights[j];
  const bar=(a,b,r=.037)=>m.tube(a,b,r,r,iron,3,ENAMEL);
  for(const x of rails){
    const b=bow(j,Math.abs(x)),top=l-b-postRun,bottom=r-b+postRun;
    const end=j===3?.253:0;
    bar([x,h+.964,top+end],[x,g+.907,bottom-end]);
    for(const k of [0,1]){
      const z=k?bottom:top,y=k?g:h;
      const height=y+(k?.907:.964);
      bar([x,y-.051,z],[x,height+.016,z],.044);
      if(end)bar([x,height,z],[x,height,z+(k?-end:end)],.028);
      m.tri([x+.044,height+.016,z],[x-.022,height+.016,z-.038],
        [x-.022,height+.016,z+.038],iron,ENAMEL)
    }
  }
}
function run(m,j){
  const [l,r,h,g,n]=flights[j],step=(r-l)/(n-1),rise=(h-g)/n;
  const curve=j===1||j===2,bays=curve?widths:[-cheek,cheek],limit=bays.length;
  for(let i=1;i<limit;i++)for(const s of curve?[-1,1]:[1]){
    const a=s*bays[i-1],b=s*bays[i],x=Math.min(a,b),X=Math.max(a,b);
    const joint=(X-x)/1.51,u=x/1.51,left=bow(j,Math.abs(x)),right=bow(j,Math.abs(X));
    for(let k=0;k<n;k++){
      const d=l+step*k,y=h-rise*k;
      const A=[x,y,d-left],B=[X,y,d-right];
      // The last outer riser of the lower bow meets the inner
      // retaining wall directly. Share its face at the ends.
      if(j!==2||k!==n-1||i<=2)
        m.quad([x,y-rise,A[2]],[X,y-rise,B[2]],B,A,riser,STAIR,joint,.09,u);
      if(k){
        const previous=l+step*(k-1);
        m.quad(A,B,[X,y,previous-right],[x,y,previous-left],tread,STAIR,joint,.23,u)
      }
    }
  }
}
function landing(m,j){
  const [,r,,h]=flights[j],[l,,g]=flights[j+1];
  // The diagonal edges taper out to meet the first bowed nosing.
  if(j===0)for(const s of [-1,1]){
    const a=[s*cheek,h,plan[1][1]],b=[s*cheek,g,l-bow(1,cheek)];
    const c=[s*4.26,g,l-bow(1,4.26)],d=[s*5.46,g,l-bow(1,5.46)];
    const fan=(u,v)=>s>0?m.tri(a,u,v,tread,PAVING):m.tri(a,v,u,tread,PAVING);
    fan(b,c);fan(c,d)
  }
  const count=j===1?widths.length:3;
  for(let i=1;i<count;i++)for(const s of [-1,1]){
    const a=s*widths[i-1],b=s*widths[i],x=Math.min(a,b),X=Math.max(a,b);
    const back=u=>[u,h,r-bow(j,Math.abs(u))];
    const front=u=>[u,g,l-bow(j+1,Math.abs(u))];
    m.quad(front(x),front(X),back(X),back(x),tread,PAVING,(X-x)/1.51,(l-r)/1.51,x/1.51)
  }
}
export function medicalSteps(m,lod){
  if(lod===2)return;
  m.at(door[0],0,door[1],angle);
  paved(m,-half,half,0,11.47,terrace,terrace);
  if(lod){
    // The flights on the far side of University Avenue merge into
    // four sloping faces separated by the long stone landings.
    let start=11.47,h=terrace;
    for(const [l,r,y,g] of flights){
      if(l>start)paved(m,-cheek,cheek,start,l,y,h);
      paved(m,-cheek,cheek,l,r,g,y,STAIR);
      start=r;h=g
    }
    for(const s of [-1,1]){
      const x=(half+cheek)*s*.5,w=half-cheek;
      m.panel(x,9.989,11.533,w,.746,riser,CUT_STONE);
      m.panel(x,10.671,11.51,w,.68,stone,BALUSTER,26,1);
      m.panel(x,11.089,11.607,w,.153,stone,CUT_STONE)
    }
    m.at();return
  }
  for(const s of [-1,1]){
    stoneRail(m,s);flank(m,s);
    const x=half*s;
    m.quad([x,terrace-.48,s<0?0:11.39],[x,terrace-.48,s<0?11.39:0],
      [x,terrace,s<0?11.39:0],[x,terrace,s<0?0:11.39],riser,CUT_STONE)
  }
  for(let j=0;j<flights.length;j++){
    run(m,j);railing(m,j);
    if(j)landing(m,j-1)
  }
  // Sink the end of the lowest landing into the surveyed sidewalk.
  paved(m,-cheek,cheek,25.64,27.58,7.767,7.927);
  m.at()
}
