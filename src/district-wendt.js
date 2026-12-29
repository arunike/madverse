// Wendt Commons, 215 N Randall. See tests/wendt.md. Heights relative
// to Lake Mendota. The slab over the west stair stops short of the steps.
import {capitals,ENAMEL,CUT_STONE,BUFF_BRICK,IRON_SASH,LOUVRES,STAIR,PAVING} from './landmark-surfaces.js';
import {elevations,blade,shell,curtain,lobbyDoor} from './district-kit.js';
import {shrubs} from './landmark-planting.js';
import {slope,handrail} from './district-steps.js';
import {eastSteps,westSteps,entryX,entryZ,westPiers,tunnel,terrace} from './wendt-site.js';

const bronze=0x463d33,brick=0xc69c7e,concrete=0xb9ac99,trim=0xb6b0a3;
const silver=0xa5a6a4,shade=0x735844,glass=0x818588;
const west=Math.atan2(49.7,-.7);
const roof=20.21,cap=20.795,basement=3.02;

// Sloping handrails, or horizontal rails with a second rail and
// pickets. Thin metalwork is only visible at walking distance.
function rail(m,a,b,posts=4){
  const at=(i,h)=>[a[0]+i*(b[0]-a[0])/posts,a[1]+i*(b[1]-a[1])/posts+h,a[2]+i*(b[2]-a[2])/posts];
  for(const y of [.11,.48,.93,1.01])
    m.tube(at(0,y),at(posts,y),y===1.01?.034:.015,y===1.01?.034:.015,silver,5,ENAMEL);
  for(let k=0;k<=posts;k++)m.tube(at(k,-.06),at(k,1.01),.027,.027,silver,5,ENAMEL)
}

function forecourt(m,w,lod){
  const top=terrace,base=tunnel;
  // Stair from the east walk up to the raised platform.
  m.at(0,0,0,Math.PI);
  slope(m,eastSteps,-entryX,4.26,lod===0?0:2);
  if(!lod)for(const x of [-699.13,-694.95])handrail(m,-x,eastSteps);
  if(!lod)for(const x of [699.13,694.95]){
    const {h,g,l,r}=eastSteps;
    const lo=x-.126,hi=x+.126;
    m.quad([lo,g+.076,r],[hi,g+.076,r],[hi,h+.076,l],[lo,h+.076,l],concrete,CUT_STONE);
    m.quad([lo,6.41,l],[lo,6.41,r],[lo,g+.076,r],[lo,h+.076,l],concrete,CUT_STONE);
    m.quad([hi,6.41,r],[hi,6.41,l],[hi,h+.076,l],[hi,g+.076,r],concrete,CUT_STONE);
    m.panel(x,(g+.076+6.41)/2,r,.252,g+.076-6.41,concrete,CUT_STONE)
  }
  m.at();
  m.box(-703.862,top-.185,587.595,19.724,.37,5.61,concrete,PAVING,2.73);
  m.box(-706.445,top-.185,584.245,14.61,.37,1.09,concrete,PAVING,2.73);
  m.box(-704.01,top-1.272,583.935,9.972,1.835,.414,concrete,CUT_STONE,3.35,true);
  // Landing above the lower glass doors. Do not extend the low slab
  // to the west until the stair has descended its full twelve risers.
  m.at(0,0,0,-Math.PI*.5);
  slope(m,westSteps,-entryZ,3.91,lod===0?0:2);
  if(!lod)handrail(m,-584.52,westSteps);
  m.at();
  if(!lod)m.box(-720.447,westSteps.h-.142,586.25,.894,.284,3.91,concrete,STAIR,2.14,true);
  m.box(-714.075,base-.252,586.25,1.63,.504,3.91,trim,STAIR,2.1,true);
  m.box(-713.584,5.542,586.147,.543,3.789,4.35,concrete,CUT_STONE,2.3,true);
  m.box(-713.59,6.049,589.02,.532,4.693,1.721,concrete,CUT_STONE,2.3,true);
  m.box(-715.041,5.677,588.21,2.983,4.173,.234,brick,BUFF_BRICK,3.82,true);
  m.box(-713.589,7.92,586.053,.581,.994,4.617,trim,CUT_STONE,2.3,true);
  m.at(-713.87,0,entryZ,Math.PI*.5);
  m.panel(0,5.724,.014,3.42,3.445,0x242321,ENAMEL);
  lobbyDoor(m,0,base,.026,2,lod);
  if(!lod){
    m.panel(0,6.894,.032,2.99,.668,0x545759,IRON_SASH,3,1);
    for(const s of [-1,1])m.panel(1.378*s,5.355,.031,.71,2.6,0x454341,IRON_SASH)
  }
  m.at();
  m.box(-717.294,5.614,583.858,7.783,3.44,1.172,concrete,CUT_STONE,3.45,true);
  m.box(-711.34,5.542,583.938,4.902,3.789,.451,concrete,CUT_STONE,3.45,true);
  plantBeds(m,w,lod);
  if(!lod){
    rail(m,[-713.41,top,583.946],[-699.24,top,583.946],7);
    m.box(-717.315,7.356,583.868,7.904,.119,1.227,trim,CUT_STONE,2.12,true);
    m.box(-717.316,7.424,583.88,7.653,.069,1.09,0x694b37,10,2.17,true);
    shrubs(m,w,-717.322,583.861,7.2,12,.931,489,7.42)
  }
}

// Long planting strip against the front of the return. Cover the
// change in level above the stairwell with soil at the north walk.
function plantBeds(m,w,lod){
  const l=-720.82,r=-703.1,n=582.052,f=583.696;
  const a=6.123,b=6.803;
  m.quad([l,a,f],[r,b,f],[r,b,n],[l,a,n],0x755940,10,7.31,.654);
  m.quad([r,3.5,n],[l,3.5,n],[l,a,n],[r,b,n],trim,CUT_STONE,6.953,1.13);
  m.quad([l,3.5,n],[l,3.5,f],[l,a,f],[l,a,n],trim,CUT_STONE);
  m.quad([r,3.5,f],[r,3.5,n],[r,b,n],[r,b,f],trim,CUT_STONE);
  if(lod)return;
  m.box(-692.507,7.268,583.967,4.854,1.252,1.798,concrete,CUT_STONE,2.14,true);
  for(let i=0;i<6;i++){
    const u=(i+.5)/6;
    shrubs(m,w,l+(r-l)*u,(n+f)/2,2.961,5,.918,262+i,a+u*(b-a))
  }
  m.box(-692.507,7.89,583.966,4.566,.093,1.563,0x67472a,10,1.5,true);
  shrubs(m,w,-692.51,583.96,4.191,7,.961,221,7.927)
}

function face(m,l,r,b,t,color,mat,v=0){
  m.panel((l+r)*.5,(b+t)*.5,v,r-l,t-b,color,mat,(r-l)/3.82,(t-b)/3.82)
}

// Finish the two end walls and the underside of a recess. The open
// bottom is shared with a walk or a sill, never a second window.
function reveal(m,l,r,b,t,d,wall,mat){
  m.quad([l,b,0],[l,b,-d],[l,t,-d],[l,t,0],wall,mat,d/3.82,(t-b)/3.82);
  m.quad([r,b,-d],[r,b,0],[r,t,0],[r,t,-d],wall,mat,d/3.82,(t-b)/3.82);
  m.quad([l,t,-d],[r,t,-d],[r,t,0],[l,t,0],trim,CUT_STONE,3,1)
}

function portal(m,a,lod){
  const back=-1.399,head=19.02,band=10.877;
  for(const [l,r] of [[0,5.72],[16.46,18.25],[19.71,a]])face(m,l,r,basement,cap,brick,BUFF_BRICK);
  for(const [l,r,d] of [[5.72,16.46,-back],[18.25,19.71,1.107]]){
    reveal(m,l,r,basement,head,d,shade,BUFF_BRICK);
    face(m,l,r,head,cap,concrete,CUT_STONE);
    if(!lod)m.panel((l+r)*.5,head+.084,.017,r-l,.029,shade,ENAMEL)
  }
  curtain(m,18.25,19.71,basement,head,1,6,lod,-1.107,0x554f48);
  face(m,5.72,16.46,basement,terrace,shade,BUFF_BRICK,back);
  curtain(m,5.72,16.46,terrace,band,9,1,lod,back,0x827e77);
  curtain(m,5.72,16.46,band,head,6,3,lod,back,glass);
  if(!lod){
    lobbyDoor(m,8.79,terrace,back+.019,2,lod,'',1.035);
    lobbyDoor(m,11.976,terrace,back+.019,2,lod,'',1.035);
    m.box(11.09,band+.793,-.667,10.802,1.616,1.487,0xb4a897,CUT_STONE,3.06);
    capitals(m,'KURT F WENDT COMMONS',11.09,band+.603,.095,6.62,.32,0x302a25);
    for(const x of [2.87,17.27]){
      m.box(x,12.74,.067,.444,.281,.157,bronze,ENAMEL);
      m.panel(x,12.74,.156,.345,.154,0xeee8d6,ENAMEL)
    }
  }else face(m,5.72,16.46,band,band+1.586,concrete,CUT_STONE,.066)
}

function randall(m,a,lod){
  const l=westPiers[0]-588.1,r=westPiers[4]-588.1,t=16.43,d=1.492;
  face(m,0,l,basement,cap,brick,BUFF_BRICK);
  face(m,r,a,basement,cap,brick,BUFF_BRICK);
  face(m,l,r,14.91,t,concrete,CUT_STONE);
  face(m,l,r,t,cap,brick,BUFF_BRICK,-4.62);
  if(lod){
    curtain(m,l,r,basement,14.91,12,3,lod);
    return
  }
  reveal(m,l,r,basement,14.91,d,shade,CUT_STONE);
  for(let k=0;k<4;k++){
    const u=westPiers[k]-588.1,v=westPiers[k+1]-588.1;
    for(const [b,h] of [[basement,5.71],[7.256,10.37],[11.964,14.91]])
      curtain(m,u,v,b,h,3,1,lod,-d,0x97968c);
    for(const [b,h] of [[5.71,7.256],[10.37,11.964]]){
      m.box((u+v)*.5,(b+h)*.5,-1.49,v-u,h-b,.127,concrete,CUT_STONE,3.41);
      m.panel((u+v)*.5,(b+h)*.5,-1.404,v-u,.027,0x827b72,ENAMEL)
    }
    if(k)blade(m,u,basement,14.91,.422,1.527,concrete,CUT_STONE,-1.49)
  }
  // Identification plate on the brick by the light well.
  m.box(4.07,9.838,.048,2.581,1.079,.095,0x27292a,ENAMEL);
  m.panel(4.07,9.433,.106,2.581,.088,0xa32539,ENAMEL);
  capitals(m,'WENDT COMMONS',4.07,9.748,.113,2.19,.149,0xfff4df);
  m.panel(4.07,10.073,.113,.158,.236,0xe7d2a5,ENAMEL)
}

function lightWell(m,w){
  // Approach from Randall falls 42 cm along the length of the wall.
  const a=[-723.22,5.786,595.906],b=[-723.657,5.368,622.236];
  m.at(a[0],0,a[2],Math.atan2(b[2]-a[2],b[0]-a[0]));
  const n=26.33;
  const [h,g]=[a[1]+.429,b[1]+.429];
  m.quad([0,3.32,.074],[n,3.32,.074],[n,g,.074],[0,h,.074],concrete,CUT_STONE,6,.746);
  m.quad([0,h,.074],[n,g,.074],[n,g,-.38],[0,h,-.38],trim,CUT_STONE,7,.121);
  m.quad([n,3.32,-.38],[0,3.32,-.38],[0,h,-.38],[n,g,-.38],shade,CUT_STONE,6,.746);
  m.box(0,5.01,-1.43,.28,2.48,3.17,concrete,CUT_STONE,3.13,true);
  m.box(n,4.755,-1.43,.28,2.24,3.17,concrete,CUT_STONE,3.13,true);
  shrubs(m,w,n*.5,-1.839,n-2.29,22,1.981,404);
  shrubs(m,w,4.01,-1.936,3.94,3,2.861,405);
  shrubs(m,w,n-4.637,-1.9,3.887,3,2.438,406);
  m.at();
  rail(m,a,b,13)
}

// Deep concrete bands and wide piers on the plaza. The solid
// southwest end of the long wall faces the approach from Dayton.
function outer(m,a,i,lod){
  if(i>=4||a<5){
    face(m,0,a,basement,cap,brick,BUFF_BRICK);
    return
  }
  const l=i===3?5.64:1.29,r=a-(i===3?.88:4.721);
  const d=i===3?1.331:1.188;
  const b=8.49,t=18.978;
  face(m,0,l,basement,cap,brick,BUFF_BRICK);
  face(m,r,a,basement,cap,brick,BUFF_BRICK);
  face(m,l,r,basement,b,concrete,CUT_STONE);
  face(m,l,r,t,cap,concrete,CUT_STONE);
  if(lod){
    curtain(m,l,r,b,t,9,3,lod,0,0x918c80);
    return
  }
  reveal(m,l,r,b,t,d,concrete,CUT_STONE);
  m.quad([l,b,0],[r,b,0],[r,b,-d],[l,b,-d],concrete,CUT_STONE,4,1);
  const bays=3,step=(r-l)/bays;
  for(const [lo,hi] of [[b,11.053],[12.583,15.059],[16.63,t]]){
    for(let k=0;k<bays;k++){
      const x=l+k*step;
      curtain(m,x,x+step,lo,hi,3,1,lod,-d,0x928876);
      if(k)blade(m,x,lo,hi,.486,d+.018,concrete,CUT_STONE,-d);
    }
  }
  for(const [lo,hi] of [[11.053,12.583],[15.059,16.63]]){
    face(m,l,r,lo,hi,concrete,CUT_STONE,.018);
    m.quad([l,hi,.018],[r,hi,.018],[r,hi,-d],[l,hi,-d],trim,CUT_STONE,4,1);
    m.quad([l,lo,-d],[r,lo,-d],[r,lo,.018],[l,lo,.018],shade,CUT_STONE,4,1)
  }
}

function roofs(m,p,lod){
  const q=[...p];
  if(lod<2){
    // The street-side gallery stops a full storey below the parapet.
    m.at(p[0],0,p[1],west);
    const l=8.6,r=33.69,d=4.62;
    const at=(x,z)=>{const [X,,Z]=m.point(x,0,z);return [X,Z]};
    q.push(...at(r,0),...at(r,-d),...at(l,-d),...at(l,0));
    m.quad([l,16.43,0],[r,16.43,0],[r,16.43,-d],[l,16.43,-d],0x797777,10,7,2);
    for(const u of [l,r]){
      const [a,b]=u===l?[0,-d]:[-d,0];
      m.quad([u,16.43,a],[u,16.43,b],[u,cap,b],[u,cap,a],brick,BUFF_BRICK,1.4,1.1)
    }
    m.at()
  }
  m.flat([q],roof,0x898885,10,5.04);
  if(!lod)elevations(m,q,roof,a=>{
    m.panel(a/2,.292,-.161,-a,.584,trim,CUT_STONE);
    m.quad([0,.585,0],[a,.585,0],[a,.585,-.19],[0,.585,-.19],trim,ENAMEL)
  });
  shell(m,[-714.3,600,-702.391,600,-702.391,623.8,-714.3,623.8],roof,23.916,0x8b847f,LOUVRES,0x757679);
  shell(m,[-715.97,623.8,-710.59,623.8,-710.59,636.72,-712.16,638.34,-715.97,638.34],
    roof,23.41,0x8e8880,ENAMEL,0x757579);
  shell(m,[-712.87,599.99,-704.57,591.76,-699.52,591.76,-699.52,596.31,
    -703.26,599.99],roof,23.457,0x9e968c,ENAMEL,0x787777)
}

export function wendtCommons(m,b,w,lod){
  const p=b[6][0];
  elevations(m,p,0,(a,i)=>{
    if(lod===2)return face(m,0,a,basement,cap,brick,BUFF_BRICK);
    if(i===0)randall(m,a,lod);
    else if(i===1)portal(m,a,lod);
    else outer(m,a,i,lod)
  });
  roofs(m,p,lod);
  if(!lod)lightWell(m,w);
  if(lod<2)forecourt(m,w,lod)
}
