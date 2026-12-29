// University Avenue entrance. In the close model the individual channel
// letters have their own faces and deep red returns, visible from Lake St.
import {face,belt,blade,glazing,shelf} from './landmark-corridor-kit.js';
import {capitals,GLASS,IRON_SASH,ENAMEL,CUT_STONE,MILK_GLASS} from './landmark-surfaces.js';
import {musicFrame} from './hamel-roof.js';

const bronze=0x3a302b,seal=0x1d1918,sill=0x9f9184;
const glass=[1.167,1.133,1.067],clear=[1.055,1.068,1.074];
const y=5.724,front=61.202,left=20.28,right=29.72;

// Simple centre lines in eighths of a cap height. Mitre the corners
// so the exposed returns have clean joints even on a diagonal stroke.
const C=[6,6.5,5,7.7,3.7,8,2.2,7.8,.8,6.6,.3,4,.8,1.4,2.2,.2,3.7,0,5,.3,6,1.5];
const outline={
  H:[6,[.5,-.4,.5,8.4],[5.5,-.4,5.5,8.4],[.5,4.18,5.5,4.18]],
  A:[6,[.24,-.21,3.03,8.22],[2.97,8.22,5.76,-.21],[1.31,2.45,4.69,2.45]],
  M:[7,[.5,-.4,.5,8.4],[6.5,-.4,6.5,8.4],[.58,8.07,3.5,1.56,6.42,8.07]],
  E:[5,[5,8,.5,8,.5,0,5,0],[.5,4.19,4.56,4.19]],
  L:[5,[.5,8.4,.5,0,5,0]],
  U:[6,[.5,8.4,.5,1.98,1.14,.6,2.34,0,3.66,0,4.86,.6,5.5,1.98,5.5,8.4]],
  S:[6,[5.52,6.35,4.6,7.67,3.34,8,1.88,7.88,.7,6.94,.63,5.6,1.49,4.7,4.82,3.61,5.59,2.76,5.59,1.46,4.62,.39,3.45,0,1.86,.14,.7,1.02,.32,2.04]],
  I:[1,[.5,-.4,.5,8.4]],C:[6,C],
  N:[6,[.5,-.4,.5,8.4],[5.5,-.4,5.5,8.4],[.49,8.044,5.51,-.044]],
  T:[6,[-.06,8,6.06,8],[3,8,3,-.4]],
  R:[6,[.5,-.4,.5,8,4.09,8,5.23,7.27,5.48,6.02,5.14,4.77,4.05,4.1,.5,4.1],[3.31,4.1,5.87,-.22]],
  7:[6,[0,8,5.7,8,2.12,0]],4:[6,[4.44,0,4.44,8,.14,2.68,6,2.68]],
  0:[6,[3,0,4.45,.32,5.31,1.77,5.59,4,5.31,6.23,4.45,7.68,3,8,1.55,7.68,.69,6.23,.41,4,.69,1.77,1.55,.32,3,0]]
};
function channel(m,x,y,z,sx,sy,path,red){
  const points=[],radius=red?.66:.621,depth=.178;
  let dx=0,dy=0;
  for(let i=0;i<path.length;i+=2){
    const u=path[i],v=path[i+1];
    const U=path[i+2]-u,V=path[i+3]-v,len=Math.hypot(U,V);
    const X=len?U/len:dx,Y=len?V/len:dy;
    const width=radius/Math.max(.3,1+dx*X+dy*Y);
    const q=side=>[x+(u-side*(dy+Y)*width)*sx,y+(v+side*(dx+X)*width)*sy,z];
    const a=q(-1),b=q(1);
    const back=([x,y])=>[x,y,z-depth];
    if(i){
      const [r,l]=points;
      m.quad(r,a,b,l,red?0xea1937:0xe3e5e2,ENAMEL);
      if(red){
        m.quad(back(r),back(a),a,r,0x751225);
        m.quad(l,b,back(b),back(l),0x9e1b2b)
      }
    }else if(red)m.quad(back(a),a,b,back(b),0xa10e25);
    if(red&&i===path.length-2)m.quad(a,back(a),back(b),b,0x96112a);
    points[0]=a;points[1]=b;
    dx=X;dy=Y
  }
}
function name(m,text,c,bottom,z,w,h,red){
  const advance=k=>k===' '?2.17:outline[k][0]+1.47;
  const sx=w/([...text].reduce((n,k)=>n+advance(k),0)-1.47);
  let x=c-w*.5;
  for(const k of text){
    if(k!==' '){
      const [, ...strokes]=outline[k];
      for(let j=0;j<strokes.length;j++)channel(m,x,bottom,z+.002*j,sx,h/8,strokes[j],red)
    }
    x+=sx*advance(k)
  }
}

function entry(m){
  const d=front,h=8.149,top=8.649;
  if(m.buildingLod){
    face(m,left,right,4,top,bronze,0,d);
    glazing(m,left+.65,right-.65,y+.14,top-.15,d+.044,8,1,clear,IRON_SASH);
    if(m.buildingLod!==2)capitals(m,'HAMEL MUSIC CENTER',25,9.084,d+.242,8.84,.604,0xe22136);
    return
  }
  // The projecting bank of four pairs stops just short of the surveyed
  // door plane. Keep the other side of the glass clear of dummy walls.
  for(const u of [left,right])m.box(u,7.016,61.01,.089,3.15,.49,bronze,ENAMEL);
  face(m,left,right,3.95,y+.044,seal,ENAMEL,d);
  face(m,left,right,y+.044,h,bronze,ENAMEL,d);
  glazing(m,left,right,h,top,d,4,1,glass,GLASS);
  belt(m,left,right,h-.063,h+.09,d+.063,bronze,ENAMEL,d);
  for(let j=0;j<8;j++){
    const x=25+(j-3.5)*.951,f=j%2?-1:1,u=x+.344*f;
    m.panel(x,6.991,d+.021,.824,1.971,seal);
    m.panel(x,6.991,d+.028,.79,1.939,clear,GLASS);
    m.panel(x,y+.163,d+.032,.931,.254,0x4e4034,ENAMEL);
    m.panel(x+.463*f,6.937,d+.045,.025,2.344,seal);
    m.panel(x,6.706,d+.044,.82,.059,bronze);
    // Painted steel pull and short mounting brackets.
    m.box(u,6.702,d+.134,.035,.632,.042,0x766255,ENAMEL);
    for(const t of [6.405,6.999])m.box(u,t,d+.083,.037,.047,.128,0x594e40,ENAMEL)
  }
  for(let i=0;i<=4;i++)blade(m,25+1.902*(i-2),.111,y,top,d+.095,0x4a3c35,ENAMEL,d);
  for(const u of [20.611,29.389]){
    m.panel(u,7.111,d+.049,.494,2.574,glass,GLASS);
    blade(m,u,.48,7.921,7.951,d+.078,bronze,ENAMEL,d);
    blade(m,u,.48,6.748,6.783,d+.078,bronze,ENAMEL,d)
  }
  m.panel(21.019,6.931,d+.049,.23,.191,seal);
  m.panel(21.019,6.931,d+.053,.16,.123,0x526079,ENAMEL);
  m.box(21.019,6.585,d+.069,.131,.171,.066,0xaba293,ENAMEL);
  name(m,'740',29.387,7.623,d+.103,.534,.23,false);
  // The toe of each pair lands on the nearly level pedestrian apron.
  for(let i=0;i<4;i++)belt(m,21.13+i*1.902,23.017+i*1.902,y-.103,y+.031,d+.17,sill,ENAMEL,d-.18);
  m.box(25,top,61.11,9.55,.182,.568,0x423931,ENAMEL);
  face(m,left,right,top-.084,top-.054,0x9e8e76,ENAMEL,61.413);
  for(let i=-2;i<=2;i++){
    const x=25+i*1.902;
    shelf(m,x-.075,x+.075,8.55,61.277,61.377,0xfce9bc,false,MILK_GLASS);
    m.box(x,8.805,61.266,.067,.198,.077,bronze)
  }
  m.box(25,8.871,61.217,9.041,.056,.049,bronze,ENAMEL);
  name(m,'HAMEL MUSIC CENTER',25,8.817,61.395,8.94,.567,true)
}

export function lobbyFront(m){
  // The door projects beyond the jambs, beneath a continuous glass field.
  musicFrame(m);
  const dx=60.875,l=9.88,r=42.89,top=14.852,base=6.146;
  for(const [a,b,n] of [[l,left,6],[right,r,7]]){
    face(m,a,b,3.45,base,0xbcb19e,CUT_STONE,dx);
    glazing(m,a,b,base,top,dx,n,6,glass,m.buildingLod?IRON_SASH:GLASS)
  }
  glazing(m,left,right,8.572,top,dx,5,4,glass,m.buildingLod?IRON_SASH:GLASS);
  if(!m.buildingLod){
    for(const [a,b,n] of [[l,left,6],[left,right,5],[right,r,7]]){
      for(let k=0;k<n;k++){
        const x=a+(b-a)*k/n;
        blade(m,x,.057,a===left?8.589:base,top,dx+.037,seal,ENAMEL,dx)
      }
      if(a!==left)belt(m,a,b,base-.082,base+.099,dx+.072,bronze,ENAMEL,dx)
    }
    blade(m,r,.082,base,top,dx+.043,seal,ENAMEL,dx);
    for(const h of [7.807,8.601,9.471,11.176,12.896,14.583]){
      for(const [a,b] of h>8.7?[[l,r]]:[[l,left],[right,r]]){
        belt(m,a,b,h-.039,h+.04,dx+(h<8.8?.301:.426),frameColor(h),ENAMEL,dx);
        face(m,a,b,h-.028,h+.064,seal,0,dx+.045)
      }
    }
  }
  entry(m);
  belt(m,l-.09,r+.09,14.748,14.934,61.334,bronze,ENAMEL,dx);
  // Dark bronze secondary vestibule faces west into the service walk.
  face(m,6.46,l,3.8,8.516,0x554337,ENAMEL,60.67);
  shelf(m,6.46,l,8.516,57.458,60.67,0x544d44);
  musicFrame(m,6.46,57.458,Math.PI*.5);
  face(m,0,3.212,3.8,8.516,bronze,ENAMEL);
  glazing(m,.803,2.896,5.6,7.673,.03,2,1,clear,IRON_SASH);
  if(!m.buildingLod){
    belt(m,.703,3.013,7.679,7.829,.133,bronze,ENAMEL);
    belt(m,.703,3.013,5.192,5.399,.153,sill,CUT_STONE);
    belt(m,.748,2.981,5.427,5.621,.068,0x6b553c,ENAMEL);
    face(m,.803,2.896,6.321,6.397,bronze,ENAMEL,.067);
    m.box(.425,6.329,.061,.187,.24,.094,sill,ENAMEL);
    for(const x of [1.734,1.937])m.box(x,6.36,.121,.038,.598,.044,sill,ENAMEL)
  }
  for(const [x,z,len,a] of [[l,57.458,dx-57.458,Math.PI*.5],[r,dx,dx-58.59,-Math.PI*.5]]){
    musicFrame(m,x,z,a);
    face(m,0,len,3.62,6.16,sill,CUT_STONE);
    glazing(m,0,len,6.16,top,0,2,6,glass,IRON_SASH);
    if(!m.buildingLod)for(const h of [7.807,8.601,9.471,11.176,12.896,14.781])
      belt(m,0,len,h-.043,h+.055,.236,frameColor(h),ENAMEL)
  }
}
function frameColor(h){return h>8?0x39312d:0x4c4336}
