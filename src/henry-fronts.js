// The four fronts between 334 and 316 State. Dimensions are in metres
// from the face of the shop, looking north. See docs/shop-windows.md.
import {address,entrance,lettering} from './street-kit.js';
import {face,glazing,recess,blade,belt,threshold} from './landmark-corridor-kit.js';
import {capitals,ENAMEL,GLASS,CUT_STONE,STREET_BRICK,PAINTED_SASH,MILK_GLASS,BALUSTER} from './landmark-surfaces.js';
import {metricWindow,noodleWindow} from './henry-cases.js';
import {teaWindow,himaliWindow} from './henry-cafe.js';

const iron=0x29292c,ivory=0xf3eddf,glass=0xbecfd7,stone=0xd6c6ac,ink=0x171a1e;
const sea=0x087779,sky=0x68d4e1,cobalt=0x184d96;

export function entry(m,wall,name,x,color,head=2.648,label=true){
  const g=wall.level(x),near=!m.buildingLod,d=near?-.193:0;
  entrance(m,name,x,g,0);
  recess(m,x-.521,x+.521,g,head,-d,color,ENAMEL);
  face(m,x-.521,x+.521,g,head,color,ENAMEL,d);
  face(m,x-.437,x+.437,g+.157,g+2.144,glass,GLASS,d+.019);
  glazing(m,x-.445,x+.445,g+2.237,head-.055,d+.016,1,1,glass);
  if(!near)return;
  threshold(m,wall.level,x-.514,x+.514,d,.506,g);
  m.box(x+.33,g+1.144,d+.094,.034,.473,.045,ivory,ENAMEL);
  for(const h of [.927,1.36])m.box(x+.33,g+h,d+.056,.036,.038,.09,ivory,ENAMEL);
  if(!label)return;
  m.panel(x-.029,g+1.547,d+.038,.337,.199,ivory);
  lettering(m,'OPEN',x-.029,g+1.54,d+.046,.309,.062,iron)
}

// Glazing stays behind the stock. In the two cheaper models only the
// pane and kick panel remain. The shell is recessed by henry-north.
function display(m,wall,l,r,y,h,tint,cols=1,mat=ENAMEL){
  const near=!m.buildingLod;
  face(m,l,r,wall.foot,y,tint,mat);
  glazing(m,l,r,y,h,near?-.415:0,cols,1,glass);
  if(!near)return;
  recess(m,l,r,y,h,.415,tint,mat);
  belt(m,l,r,y-.066,y+.008,.047,tint,mat)
}

function fluted(m,x,w,lo,hi){
  blade(m,x,w,lo,hi,.127,stone,CUT_STONE,-.18);
  if(m.buildingLod)return;
  for(const a of [-1,0,1])
    m.panel(x+a*w*.245,(lo+hi)/2,.136,w*.074,hi-lo-.2,0x998874,CUT_STONE);
  belt(m,x-w*.62,x+w*.62,hi-.092,hi+.023,.173,stone)
}

// 334. Recessed west door, three panes and raised panels under a red hood.
export function noodles(m,wall,h){
  const L=wall.len,x=1.17,g=wall.level(x),a=x+.521,b=L-.18;
  const y=g+.613,t=g+3.06,red=0x892c25,cloth=0xc03636,gold=0xffdc86;
  entry(m,wall,'Ru Yi',x,iron,t,false);
  face(m,0,x-.521,wall.foot,t,ivory,CUT_STONE);
  face(m,b,L,wall.foot,t,ivory,CUT_STONE);
  display(m,wall,a,b,y,t,red,3);
  face(m,0,L,t,h,0xbdb7ad,STREET_BRICK);
  if(!m.buildingLod){
    noodleWindow(m,(a+b)/2,y,b-a);
    for(let j=0;j<=3;j++)blade(m,a+(b-a)*j/3,.108,y,t,.059,red,ENAMEL,-.402);
    for(let j=0;j<6;j++)
      m.panel(a+(b-a)*(j+.5)/6,g+.291,.015,(b-a)/6-.119,.377,0x6d201e,ENAMEL);
    const c=(a+b)/2;
    m.panel(c,y+1.066,.012,1.15,.53,ivory);
    lettering(m,'Ru Yi',c,y+1.069,.03,.83,.177,iron);
    for(const u of [.02,.12,.22])face(m,0,L,h-u-.046,h-u,0xb0aaa4,CUT_STONE,.06)
  }
  if(m.buildingLod===2)return;
  const l=.078,r=L-.078,z=1.12;
  m.quad([l,t,z],[r,t,z],[r,h-.32,.04],[l,h-.32,.04],cloth,ENAMEL);
  for(const u of [l,r])m.tri([u,t,.04],[u,t,z],[u,h-.32,.04],red,ENAMEL);
  face(m,l,r,t-.31,t,0xa12927,ENAMEL,z);
  lettering(m,'Hand Pulled Noodle',L/2,t-.155,z+.018,3.52,.18,gold);
  // Project a bowl and the two short lines of lettering onto the cloth.
  // Use the same glyphs and texture coordinates as the vertical signs.
  const at=([u,v])=>[L/2+u,(h-.32+t)/2+v,(z+.04)/2-v*(z-.04)/(h-.32-t)+.024];
  const print=project(m,at);
  capitals(print,'RU',.267,.139,0,.508,.237,gold);
  capitals(print,'YI',.267,-.139,0,.508,.237,gold);
  print.quad([-.454,-.211],[-.173,-.211],[-.025,.009],[-.607,.009],ivory);
  print.quad([-.63,.03],[0,.03],[0,.069],[-.63,.069],gold);
  for(const X of [-.386,-.305])
    print.quad([X,.089],[X+.031,.089],[X+.223,.316],[X+.192,.316],gold)
}

// Use the normal sign atlas on an inclined surface or with slanted type.
function project(m,at){
  return {quad(a,b,c,d,...style){m.quad(at(a),at(b),at(c),at(d),...style)}}
}

// 330. A single broad green storefront with a white cornice. The name
// is painted on the small left pane, below the dark transom lights.
export function studio(m,wall,h){
  const L=wall.len,x=L*.341,g=wall.level(x),t=g+2.965,y=g+.478,green=0x20483e;
  entry(m,wall,'Metric Forrest',x,green,t,false);
  for(const [l,r,s] of [[.189,x-.521,-1],[x+.521,L-.21,1]]){
    const c=(l+r)/2;
    display(m,wall,l,r,y,t,green,s<0?1:2);
    if(!m.buildingLod){
      metricWindow(m,c,y,r-l,s);
      if(s>0)blade(m,c,.094,y,t,.044,green,ENAMEL,-.407);
      for(let j=0;j<(s<0?2:4);j++){
        const dx=(r-l)/(s<0?2:4);
        m.panel(l+dx*(j+.5),g+.21,.01,dx-.114,.262,0x173a32,ENAMEL)
      }
    }
    if(s<0){
      lettering(m,'Metric Forrest',c,y+.982,.033,r-l-.28,.104,ivory);
      lettering(m,'Studio',c,y+.852,.033,.577,.066,ivory)
    }
  }
  for(const u of [.088,L-.104,x-.521,x+.521])
    blade(m,u,.171,wall.foot,t,.078,green,ENAMEL,-.19);
  face(m,0,L,t,h,ivory,CUT_STONE);
  glazing(m,.12,L-.12,t+.047,h-.52,.024,6,1,0x889c99);
  belt(m,0,L,h-.146,h,.227,ivory);
  if(!m.buildingLod){
    for(let j=0;j<=6;j++)blade(m,.104+j*(L-.208)/6,.11,t,h-.45,.067,green,ENAMEL);
    belt(m,0,L,t-.04,t+.06,.089,green,ENAMEL);
    belt(m,0,L,h-.544,h-.443,.075,green,ENAMEL);
    address(m,'330',x,g+2.413,-.123,.104,ivory);
    m.panel(x,g+2.305,-.129,.87,.044,0xffdd97,MILK_GLASS);
    // Pendant lights behind the front displays.
    for(const u of [.884,L-4.46,L-1.96]){
      m.panel(u,g+2.624,-.298,.018,.687,iron);
      m.cyl(u,g+2.216,-.298,.173,.136,0xb28b56,8,.038,ENAMEL,false);
      m.cyl(u,g+2.122,-.298,.063,.056,0xffdc97,7,.108,MILK_GLASS)
    }
  }
}

// A black canopy and two windows at 320 occupy almost two thirds of the
// limestone building. The narrower 318 has a central, splayed entrance.
export function cafes(m,wall,h){
  const L=wall.len,end=L*.635,x=end-.855,g=wall.level(x),t=g+3.063,y=g+.55;
  const a=1.216,b=x-.521,c=(a+b)/2,blue=0x115277;
  entry(m,wall,'Taiwan Little Eats',x,blue,t,false);
  face(m,0,a,wall.foot,t,blue,ENAMEL);
  glazing(m,.27,a-.06,g+.315,g+2.22,.029,1,1,glass);
  face(m,x+.521,end,wall.foot,t,stone,CUT_STONE);
  for(const [l,r] of [[a,c-.155],[c+.155,b]]){
    display(m,wall,l,r,y,t,stone,1,STREET_BRICK);
    if(!m.buildingLod)lettering(m,'Taiwan Little Eats',(l+r)/2,y+.204,.017,1.94,.111,sky)
  }
  fluted(m,c,.325,wall.foot,t);
  if(!m.buildingLod){
    teaWindow(m,c,y,b-a);
    // A low row of small flyers and notices on the left display and door.
    for(let i=0;i<3;i++){
      const u=a+.398+i*.271;
      m.panel(u,y+.964,.017,.258,.321,ivory);
      m.panel(u,y+1.012,.026,.211,.155,[0x577989,0xcd7444,0xc79b5b][i]);
      m.panel(u,y+.878,.026,.182,.034,iron)
    }
    m.panel(x,g+.78,-.131,.724,.139,0x378b9f);
    m.panel(x+.224,g+1.34,-.128,.121,.164,0xecd971);
    for(const u of [a,b]){
      blade(m,u,.047,y,t,.024,iron,ENAMEL,-.26);
      m.panel(u,y+.961,.046,.035,1.912,0xbfc5c4,ENAMEL)
    }
  }
  face(m,0,L,t,h,stone,CUT_STONE);
  const z=m.buildingLod===2?.041:1.008;
  belt(m,.064,end-.116,t-.419,t+.39,z,ink,ENAMEL);
  const mid=end/2;
  if(m.buildingLod!==2){
    const script=project(m,([u,v])=>[u+.214*v,t+v,z+.024]);
    capitals(script,'TAIWAN',mid-1.089,-.015,0,1.653,.317,sky);
    capitals(script,'LITTLE',mid+.331,-.053,0,.927,.169,sky);
    capitals(script,'EATS',mid+1.511,-.015,0,1.192,.317,sky)
  }
  if(!m.buildingLod){
    for(const u of [.064,end-.116])
      m.quad([u,t-.419,0],[u,t-.419,z],[u,t+.39,z],[u,t+.39,0],ink,ENAMEL);
    for(const s of [-1,1]){
      const u=mid+.315+s*.057,d=z+.03;
      m.quad([u,t+.073,d],[u+.031,t+.073,d],[u+.298+s*.102,t+.314,d],[u+.267+s*.102,t+.314,d],0xffbe50)
    }
  }

  const door=(end+L)/2,base=wall.level(door)+.578,top=t-.035;
  entry(m,wall,'Himali Chulo',door,ink,top,false);
  for(const s of [-1,1]){
    const u=door+s*.521,v=u+s*.287,edge=s<0?end+.19:L-.191;
    const l=Math.min(v,edge),r=Math.max(v,edge);
    display(m,wall,l,r,base,top,sea);
    // Taper the last section of the stallboard and glass into the door.
    const d=m.buildingLod?0:-.19;
    for(const [lo,hi,tint,tile] of [[wall.foot,base,sea,ENAMEL],[base,top,glass,GLASS]])
      m.quad([u,lo,d],[v,lo,0],[v,hi,0],[u,hi,d],tint,tile);
    if(!m.buildingLod){
      himaliWindow(m,(l+r)/2,base,r-l,s);
      blade(m,v,.039,base,top,.057,ivory,ENAMEL,-.23);
      face(m,l,r,base+1.484,base+1.526,ivory,ENAMEL,.028);
      blade(m,l+(r-l)*(s<0?.722:.614),.037,base,top,.044,ivory,ENAMEL,-.015)
    }
  }
  fluted(m,end,.373,wall.foot,h);
  fluted(m,L-.112,.221,wall.foot,h);
  face(m,end+.18,L-.182,top,t+.34,sea,ENAMEL,.017);
  // Bare metal ribs of the projecting canopy. A little LED sign sits
  // inside the right bay, below the canopy.
  if(m.buildingLod!==2){
    const l=end+.206,r=L-.244,lo=top-.316,hi=t+.565;
    for(const [Y,D] of [[lo,.827],[lo+.092,.753],[hi,.032]])
      face(m,l,r,Y,Y+.036,ivory,ENAMEL,D);
    for(let j=0;j<=8;j++){
      const u=l+(r-l)*j/8;
      m.quad([u-.018,lo,.835],[u+.018,lo,.835],[u+.018,hi,.043],[u-.018,hi,.043],ivory,ENAMEL)
    }
    if(!m.buildingLod){
      m.panel(door,top-.438,-.126,.635,.242,0xc7a367);
      address(m,'318',door,top-.437,-.113,.116,iron)
    }
    const sign=door+1.335,d=m.buildingLod?.034:-.078;
    m.panel(sign,base+1.97,d,.69,.296,0xbc333c,MILK_GLASS);
    m.panel(sign,base+1.97,d+.014,.658,.264,ink);
    lettering(m,'Open',sign,base+1.97,d+.036,.574,.158,0x6986ff)
  }
  // Shallow upper lights fit below the surveyed roofline.
  if(!m.buildingLod){
    for(const u of [(a+c)/2,(c+b)/2,door]){
      const Y=h+.199;
      glazing(m,u-.672,u+.672,Y,Y+.799,.022,u===door?2:3,2,0xb2cbd6,PAINTED_SASH);
      belt(m,u-.728,u+.728,Y-.084,Y,.103,ivory);
      m.tri([u-.724,Y+.81,.042],[u+.724,Y+.81,.042],[u,Y+1.028,.042],u===door?sea:ivory,CUT_STONE)
    }
    for(const u of [.135,c,end,L-.14])fluted(m,u,.25,h,h+1.109);
    // Moulded stone arch and fan ornament over the central upper window.
    const center=(c+b)/2;
    for(let i=-5;i<5;i++){
      const point=(j,dy)=>[center+j*.305,h+1.085-.014*j*j+dy,.197];
      m.quad(point(i,0),point(i+1,0),point(i+1,.093),point(i,.093),stone,CUT_STONE);
      m.tri([center,h+1.036,.222],[center+.041*i,h+1.279-.006*i*i,.203],
        [center+.041*(i+1),h+1.279-.006*(i+1)*(i+1),.203],i%2?0xbaaa95:ivory,CUT_STONE)
    }
  }
}

// Parthenon. Three separate shades, with matching bays in the rooftop
// loggia. The right bay holds the entrance, the middle one the OPEN light.
export function gyros(m,wall,h){
  const L=wall.len,dx=(L-.324)/3,door=L-.162-dx/2;
  const g=wall.level(door),y=g+.584,t=g+3.034;
  entry(m,wall,'Parthenon Gyros',door,ink,t,false);
  for(const [l,r] of [[L-.162-dx,door-.521],[door+.521,L-.162]]){
    face(m,l,r,wall.foot,y,ink,ENAMEL);
    glazing(m,l,r,y,t,0,1,1,glass)
  }
  for(let j=0;j<2;j++){
    const l=.162+j*dx,r=l+dx,c=(l+r)/2;
    display(m,wall,l+.106,r-.106,y,t,ink);
    if(m.buildingLod)continue;
    belt(m,l+.119,r-.119,y+.58,y+.643,-.117,iron,ENAMEL,-.388);
    // Steel serving equipment to the left, stacked takeaway menus to the right.
    if(!j){
      for(let i=0;i<2;i++){
        const x=c-.455+i*.903;
        blade(m,x,.82,y,y+.567,-.209,0x999e9e,ENAMEL,-.398);
        m.panel(x,y+.409,-.196,.613,.115,iron)
      }
      belt(m,l+.16,r-.16,y+1.192,y+1.438,-.151,0xb3b5b5,ENAMEL,-.393)
    }else{
      for(const a of [.315,.974]){
        m.panel(c+.425,y+a,-.046,.722,.371,ivory);
        for(let i=0;i<3;i++){
          const x=c+.204+i*.219;
          m.panel(x,y+a+.066,-.035,.16,.118,i===1?0xca7432:0x884131);
          m.panel(x,y+a-.074,-.035,.143,.029,ink)
        }
      }
      m.panel(c-.373,y+1.404,-.254,.762,.289,0x4f328a,MILK_GLASS);
      m.panel(c-.373,y+1.404,-.233,.712,.244,ink);
      lettering(m,'Open',c-.373,y+1.404,-.2,.611,.155,0xff5064)
    }
  }
  belt(m,0,L,t,h,.116,stone);
  face(m,.165,L-.165,h-.092,h-.018,cobalt,ENAMEL,.141);
  if(!m.buildingLod)lettering(m,'Parthenon Gyros',L/2+.022,(t+h)/2-.029,.132,L-.79,.391,iron);
  lettering(m,'Parthenon Gyros',L/2,(t+h)/2,.154,L-.79,.391,cobalt);
  for(let j=0;j<=3;j++)fluted(m,.162+dx*j,.317,wall.foot,t);
  if(m.buildingLod===2)return;
  for(let j=0;j<3;j++){
    const c=.162+(j+.5)*dx,l=c-dx/2+.121,r=c+dx/2-.121;
    const n=m.buildingLod?1:15;
    for(let k=0;k<n;k++){
      const a=l+(r-l)*k/n,b=l+(r-l)*(k+1)/n;
      m.quad([a,t-.459,.831],[b,t-.459,.831],[b,t+.035,.135],[a,t+.035,.135],
        k%2?0x81d1fc:0x163463,ENAMEL)
    }
    face(m,l,r,t-.618,t-.458,0x10203b,ENAMEL,.831);
    if(!m.buildingLod){
      lettering(m,["America's Best","House Made Gyros","Since"][j],c-(j===2?.256:0),t-.539,.853,dx-.375,.112,ivory);
      if(j===2)address(m,'1972',c+.326,t-.539,.854,.084,ivory)
    }
  }
}

export function terrace(m,e,h){
  const L=e.len,dx=(L-.324)/3,lo=3.942,hi=h-.79;
  // The roof mesh stays closed. A shadowed wall behind the balusters
  // gives the shallow gallery depth without changing the roof bake.
  face(m,0,L,lo,hi,0x755444,CUT_STONE,-.74);
  recess(m,0,L,lo,hi,.74,stone);
  belt(m,0,L,hi,h,.147,stone);
  belt(m,0,L,lo-.165,lo+.063,.299,stone);
  belt(m,0,L,lo+.632,lo+.721,.252,stone);
  m.panel(L/2,lo+.35,.191,L-.31,.592,stone,BALUSTER,23);
  for(let j=0;j<=3;j++)fluted(m,.162+j*dx,.315,lo,hi);
  for(const y of [hi+.129,h-.445])face(m,0,L,y,y+.053,cobalt,ENAMEL,.166)
}
