// Cast-in-place flights, open lower walk and tubular guards. World heights
// are shared with movement. A tread's front riser is on its north edge.
import {dairyX,dairyEnd,flights} from './babcock-steps.js';
import {ENAMEL,STAIR,PAVING,CUT_STONE} from './landmark-surfaces.js';

const pale=0xcac3b4,step=0xb2ab9f,side=0x9b9487,steel=0xd8dadd,post=0xa3a6a4;

function guards(m,x,f,landing){
  const {z,n,run,base,top}=f;
  const rise=(top-base)/n,low=z+.5*run,high=low+run*(n-1);
  const hip=landing-.36,up=base+rise;
  const rod=(z,y,v,h,r,c)=>m.tube([x,y,-z],[x,h,-v],r,r,c,6,ENAMEL);
  // Draw top, two guard rails and short level returns on both landings.
  for(const h of [.36,.65,.947]){
    const r=h>.9?.027:.018;
    rod(low,up+h,high,top+h,r,steel);
    rod(high,top+h,hip,top+h,r,steel)
  }
  const count=n>10?4:3;
  const stake=(v,y)=>{
    rod(v,y-.083,v,y+.951,.025,post);
    m.cyl(x,y+.021,-v,.058,.05,0x777b7a,7,.058,ENAMEL,false)
  };
  for(let i=0;i<=count;i++)stake(low+(high-low)*i/count,up+(top-up)*i/count);
  stake(hip,top)
}

function cheek(m,x,f,end){
  const {base,top,z,run,n}=f;
  const a=x-.119,b=x+.119,y=base+.275,h=top+.18,d=z+run*(n-1);
  // Continuous sloping concrete beside the treads. The course carries
  // through each level terrace instead of exposing the terrain behind it.
  for(const [p,q,u,v] of [[z,d,y,h],[d,end,h,h]]){
    m.quad([a,u,-p],[b,u,-p],[b,v,-q],[a,v,-q],pale,CUT_STONE);
    m.quad([a,base-.97,-q],[a,base-.97,-p],[a,u,-p],[a,v,-q],side,CUT_STONE);
    m.quad([b,base-.97,-p],[b,base-.97,-q],[b,v,-q],[b,u,-p],side,CUT_STONE)
  }
  m.panel(x,y-.68,-z,b-a,1.36,side,CUT_STONE)
}

function run(m,f,end,lod){
  const {rail,top,base,z,n,run}=f;
  const width=2*rail,stop=z+n*run;
  m.box(0,top-.784,-(stop+end)/2,width,1.568,end-stop,step,PAVING,2.4,true);
  if(lod){
    m.quad([-rail,base,-z],[rail,base,-z],[rail,top,-stop],[-rail,top,-stop],step,STAIR);
    if(lod===2)return;
    for(const s of [-1,1])cheek(m,s*rail,f,end);
    return
  }
  const rise=(top-base)/n;
  for(let i=0;i<n;i++){
    const y=base+rise*(i+1),v=z+i*run;
    const toe=i===0?y-.381:y-rise;
    m.panel(0,(toe+y)/2,-v,width,y-toe,side,STAIR,width/1.7,rise/1.7);
    m.quad([-rail,y,-v],[rail,y,-v],[rail,y,-v-run],[-rail,y,-v-run],step,STAIR,width/1.7,run/1.7);
    m.panel(0,y-.022,.012-v,width,.044,pale,STAIR,width/1.7,.026);
    m.quad([-rail,y,.012-v],[rail,y,.012-v],[rail,y,-v],[-rail,y,-v],pale)
  }
  for(const s of [-1,1]){
    cheek(m,s*rail,f,end);
    guards(m,s*(rail-.095),f,end)
  }
  const seams=Math.ceil((end-stop)/1.51);
  for(let i=1;i<seams;i++){
    const d=-(stop+(end-stop)*i/seams);
    m.quad([-rail,top+.004,d],[rail,top+.004,d],[rail,top+.004,d-.013],[-rail,top+.004,d-.013],side)
  }
}

export function dairyStairs(m,lod){
  m.at(dairyX,0,0,Math.PI);
  const [lower,upper]=flights;
  run(m,lower,upper.z,lod);
  run(m,upper,dairyEnd,lod);
  // Narrower upper run with concrete planting beds in the two returns.
  for(const s of [-1,1]){
    const a=lower.rail,b=upper.rail,x=s*(a+b)/2;
    const z=upper.z+.08,d=dairyEnd-z,h=7.87;
    m.box(x,h-1,-(z+d/2),a-b+.14,2,d,side,CUT_STONE,0,true);
    if(lod)continue;
    m.box(x,h-.063,-(z+d/2),a-b+.17,.137,d+.03,pale,CUT_STONE,0,true);
    m.box(x,h+.008,-(z+d/2),a-b-.177,.026,d-.334,0x4c392c,0,0,true)
  }
}
