// Nielsen Tennis Stadium, 1000 Highland Ave. The UW RecWell frontage
// and the Wisconsin Athletics view of the north courts show the same
// repeated folds. See tests/district-nielsen.md for sources and estimates.
import {BUFF_BRICK,CUT_STONE,ENAMEL,GLASS,GRANITE,IRON_SASH,LOUVRES,PAVING,capitals} from './landmark-surfaces.js';
import {SEAM_ROOF} from './building-masonry.js';
import {doors,face,shelf} from './landmark-corridor-kit.js';
import {point,angle,jamb,pier,half,door,bed,bins,folds,lobby} from './district-nielsen-site.js';

const clay=0xb46b4f,edge=0x643e32,shade=0x412c27,cap=0xb49e8a;
const silver=0xb7b7b6,stone=0xd2c0af,glass=0x849aab,iron=0x353438;
const foot=-2.44,white=[1.24,1.224,1.216];

function fold(m,base,lod,x,z,r,peak,high,low,wing,outer){
  const t=lod?r:wing?10.345:19.325;
  // Seal the short overhang where a square crosses a notch in the
  // mapped lower walls. Keep the visible membrane facing upwards.
  m.at(x,base,z,angle);
  if(!lod)shelf(m,-t,t,lobby-.008,-t,t,shade,false);
  for(let side=0;side<4;side++){
    m.at(x,base,z,angle+side*Math.PI/2);
    const exterior=outer.includes(side);
    const trim=lod===0||exterior&&side===0;
    const d=trim?(wing?.436:.514):0;
    const top=[0,peak,0],L=[-r,low,r],P=[0,high,r],R=[r,low,r];
    m.tri(L,P,top,white,SEAM_ROOF);
    m.tri(P,R,top,white,SEAM_ROOF);
    const b=exterior?clay:0x885844;
    const A=[-t,low-d,t],B=[0,high-d,t],C=[t,low-d,t];
    m.quad([-t,lobby-.008,t],[t,lobby-.008,t],C,A,b,BUFF_BRICK);
    m.tri(A,C,B,b,BUFF_BRICK);
    if(!trim)continue;
    const l=[-r,low-d,r],p=[0,high-d,r],q=[r,low-d,r];
    m.quad(l,p,P,L,edge,ENAMEL);
    m.quad(p,q,R,P,edge,ENAMEL);
    if(lod)continue;
    m.quad(A,B,p,l,shade);m.quad(B,C,q,p,shade);
    if(!exterior)continue;
    const lip=(i,h)=>[i*r,high-Math.abs(i)*(high-low)-h,r+.02];
    for(const a of [-1,1]){
      const i=Math.min(0,a),j=Math.max(0,a);
      m.quad(lip(i,.052),lip(j,.052),lip(j,0),lip(i,0),0x9a8278,ENAMEL);
      m.quad(lip(i,d),lip(j,d),lip(j,d-.056),lip(i,d-.056),shade);
    }
    // Thin dark strips at the shadow lines between halls.
    for(const x of [-t+.37,t-.37]){
      const width=.146;
      m.box(x,(low+lobby-d)/2,t+.073,width,low-d-lobby,.148,shade,ENAMEL);
      m.panel(x,low-d-.229,t+.155,.232,.077,edge,ENAMEL)
    }
    if(side===2&&!wing){
      // Small dark outlets interrupt the otherwise blank north elevation.
      for(const x of [-13.3,-6.65,0,6.65,13.3]){
        m.panel(x,5.939,t+.042,.426,.394,shade);
        m.panel(x,5.94,t+.054,.307,.275,iron,LOUVRES);
        m.panel(x,5.871,t+.063,.367,.051,0x15171a)
      }
    }
  }
}

function roof(m,b,lod){
  const base=b[3],p=b[6][0];
  // The black membrane of the connecting hall remains visible between
  // folds and over the lobby. Stop the lower walls at the lobby opening.
  m.flat(b[6],base+lobby,0x625c56,GRANITE);
  for(let i=0;i<p.length;i+=2){
    if(i===18)continue;
    const j=(i||p.length)-2,dx=p[j]-p[i],dz=p[j+1]-p[i+1];
    m.at(p[i],base,p[i+1],Math.atan2(dz,dx));
    const len=Math.hypot(dx,dz);
    face(m,0,len,foot,lobby,clay,BUFF_BRICK);
  }
  folds((x,z,r,peak,high,low,wing,outer)=>
    fold(m,base,lod,x,z,r,peak,high,low,wing,outer));
}

function porch(m,lod){
  const top=5.714,head=4.473,w=jamb+.603;
  // A rectangular stone frame with two independent inner supports.
  for(const d of [-1,1]){
    const a=d<0?-10.035:w,b=d<0?-w:10.035;
    face(m,a,b,foot,lobby,clay,BUFF_BRICK);
    const x=d*jamb;
    face(m,Math.min(x,d*w),Math.max(x,d*w),foot,head,stone,CUT_STONE,.08);
    const near=d>0?door:.08,back=d>0?.08:door;
    m.quad([x,foot,near],[x,foot,back],[x,head,back],[x,head,near],0xba9e8b,CUT_STONE);
    const u=d*pier;
    if(lod)face(m,u-half,u+half,foot,head,stone,CUT_STONE,.079);
    else{
      m.box(u,(head-.56)/2,-.205,half*2,head+.56,.57,stone,CUT_STONE,1.42,true);
      m.box(u,-.181,-.203,.644,.181,.607,0xbba488,GRANITE,1,true);
      for(const a of [u,jamb*d+d*.3]){
        for(const y of [1.35,2.89])m.panel(a,y,.098,.588,.014,0xac937b)
      }
      m.box(d*7.764,2.59,.077,.089,6.01,.156,iron,ENAMEL,1,true);
      for(const y of [.16,2.578,5.118])m.box(d*7.764,y,.14,.122,.042,.156,0x7a6751);
      m.box(d*8.055,5.53,.037,3.561,.148,.204,cap,CUT_STONE);
      const side=d*w,lo=d<0?0:.08,hi=d<0?.08:0;
      m.quad([side,foot,lo],[side,foot,hi],[side,top,hi],[side,top,lo],stone,CUT_STONE)
    }
  }
  face(m,-w,w,head,top,0xc8b39f,CUT_STONE,.08);
  shelf(m,-jamb,jamb,head,door,.081,0x977d67,false,CUT_STONE);
  shelf(m,-w,w,top,-.27,.154,cap,true,CUT_STONE);
  if(!lod){
    face(m,-w,w,top-.159,top-.099,0x957866,ENAMEL,.097);
    m.box(0,top-.03,.022,2*w+.133,.129,.292,0xe1cdb3,CUT_STONE);
    m.box(0,top+.098,-.056,2*w+.088,.159,.171,edge,ENAMEL);
    m.panel(0,(lobby+top)/2,-.247,-2*w,top-lobby,0x665448,ENAMEL);
    for(let i=-3;i<=3;i++){
      const x=1.792*i;
      m.panel(x,(top+head)/2,.099,.013,top-head,0xac9886)
    }
    for(const u of [-3.71,-1.21,1.21,3.71]){
      m.cyl(u,head-.217,-1.261,.116,.435,iron,7);
      m.cyl(u,head-.436,-1.261,.094,.016,0xf7edcc,7);
    }
    capitals(m,'NIELSEN TENNIS STADIUM',.038,5.019,.104,6.42,.278,0x654434);
    capitals(m,'NIELSEN TENNIS STADIUM',0,5.057,.138,6.42,.27,0xf8f7ed)
  }
  if(lod){
    face(m,-jamb,jamb,foot,head,0x9c8168,CUT_STONE,door);
    m.panel(0,2.108,door+.03,7.88,4.72,0x858785,IRON_SASH,8,2);
    return
  }
  const threshold=-.21,span=3.922;
  face(m,-jamb,jamb,foot,head,0x9c8168,CUT_STONE,door);
  face(m,-span,span,threshold-.06,head,silver,ENAMEL,door+.014);
  for(const d of [-1,1]){
    const x=d*2.968;
    m.panel(x,.986,door+.046,1.784,2.031,glass,GLASS);
    m.panel(x,.914,door+.067,1.786,.072,silver,ENAMEL);
    m.box(x,.012,door+.067,1.842,.186,.066,0xa79b90,ENAMEL);
    m.box(d*4.733,.971,door+.064,.177,.358,.127,iron,ENAMEL);
    m.panel(d*4.733,.983,door+.146,.132,.221,0xaeb7bb,ENAMEL)
  }
  const bottom=threshold+2.448;
  m.panel(0,(bottom+head)/2,door+.036,7.734,head-bottom-.01,glass,GLASS);
  for(const x of [-3.86,-1.946,-.897,.897,1.946,3.86]){
    m.panel(x,3.346,door+.057,.068,2.274,silver,ENAMEL);
    m.box(x,3.351,door+.087,.041,2.258,.072,silver,ENAMEL)
  }
  doors(m,0,threshold,door+.033,2,silver,glass);
  // Pale notices on the four inner doors in the 2026 view.
  for(const x of [-1.443,-.481,.481,1.443]){
    m.panel(x,1.14,door+.139,.189,.273,0xb9baba);
    m.panel(x,1.186,door+.145,.133,.023,0x807778)
  }
  // The inset transom carries the street number.
  m.panel(-.192,2.598,door+.097,.021,.133,0xe0d4c8);
  for(const x of [-.061,.061,.183]){
    for(const a of [-1,1]){
      m.panel(x+a*.042,2.598,door+.097,.018,.132,0xe0d4c8);
      m.panel(x,2.598+a*.057,door+.097,.088,.018,0xe0d4c8)
    }
  }
}

function approach(m,lod){
  if(lod===2)return;
  for(const a of [-1,1]){
    const u=a*(bed.inner+bed.outer)/2,width=bed.outer-bed.inner;
    const v=(bed.front+bed.back)/2,d=bed.front-bed.back;
    if(lod){
      face(m,u-width/2,u+width/2,-1.51,.66,clay,BUFF_BRICK,bed.front);
      face(m,u-width/2,u+width/2,.66,.75,cap,CUT_STONE,bed.front);
      shelf(m,u-width/2,u+width/2,.75,bed.back,bed.front,0x545137);
      continue
    }
    m.box(u,-.447,v,width,2.193,d,clay,BUFF_BRICK,3,true);
    m.box(u,.694,v,width+.077,.125,d+.073,cap,CUT_STONE,1,true);
    m.panel(u,.623,bed.front+.047,width,.048,0x83533e);
    shelf(m,u-width/2+.209,u+width/2-.209,.761,bed.back+.162,bed.front-.208,0x644e3d,true,GRANITE)
  }
  if(lod)return;
  // Low stacks above the dark membrane appear just over the sign.
  for(const [x,v,r,h] of [[4.19,-3.24,.179,.826],[4.841,-3.09,.079,.961]]){
    m.cyl(x,lobby+h/2,v,r,h,0x99928c,6);
    m.cyl(x,lobby+h,v,r*1.28,.114,0xe1ded1,6)
  }
  for(const x of bins){
    m.cyl(x,.137,5.45,.294,1.071,iron,10);
    m.cyl(x,.669,5.45,.313,.068,0x252323,10);
    m.cyl(x,.709,5.45,.246,.02,0x171412,10);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,v=t=>[x+.3*Math.cos(a+t),5.45+.3*Math.sin(a+t)];
      const [l,n]=v(.055),[r,f]=v(-.055);
      m.quad([l,-.307,n],[r,-.307,f],[r,.636,f],[l,.636,n],0x181a1b,ENAMEL)
    }
  }
}

// Two metal covers and a short contrasting panel in the approach,
// positioned from the 2026 Dane County aerial. Follow the 2 m terrain
// grid toward Marsh Lane. These details lie flush with the walking grade.
function pavement(m,base,w){
  const at=(u,v,h)=>{
    const [x,z]=point(u,v);
    return [u,w.altitude(x,z)-base+h,v]
  };
  for(const [u,v,r] of [[-2.04,10.21,.449],[1.38,8.12,.346]]){
    const here=(a,d,h)=>at(u+Math.cos(a)*d,v+Math.sin(a)*d,h);
    const p=at(u,v,.015);
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7,b=(i+1)*Math.PI/7;
      const A=here(a,r-.045,.016),B=here(b,r-.045,.016);
      m.quad(A,B,here(b,r,.012),here(a,r,.012),0x493a32,ENAMEL);
      m.tri(p,B,A,0x72635c,LOUVRES)
    }
  }
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){
    const u=-2.076+i*.693,v=12.33+j*.51;
    m.quad(at(u,v,.017),at(u,v+.51,.017),at(u+.693,v+.51,.017),at(u+.693,v,.017),
      0xb88678,PAVING,1,.547)
  }
}

export function nielsen(m,b,w,lod){
  roof(m,b,lod);
  const [x,z]=point(0,0);
  m.at(x,b[3],z,angle);
  porch(m,lod);
  approach(m,lod);
  if(!lod)pavement(m,b[3],w);
  m.at()
}
