// UW Campus Map photos 644 (entrance) and 364 (southwest) and UW Health
// front entrance. The clinic walls follow the OSM ring. The three roof
// steps and fan slope use 3DEP returns. Frame pitches, piers, colours,
// side returns and door recess depths are estimated.
// https://map.wisc.edu/api/v1/map_objects/644.geojson
// https://www.uwhealth.org/locations/american-family-childrens-hospital-169
import {elevations,curtain,lobbyDoor,plantRoom,soffit} from './district-kit.js';
import {face,belt,recess,glazing} from './landmark-corridor-kit.js';
import {ENAMEL,CUT_STONE,LOUVRES,BRONZE,capitals} from './landmark-surfaces.js';
import {hub,polar,doorWall,canopyPosts,posts,receptacle} from './childrens-site.js';
import {shrubs} from './landmark-planting.js';
import {rises} from './district-roofs.js';

const cream=0xe9dfce,sill=0xcac7be,stone=0xffdda2,brick=0xffe5c8,ash=0x948a7e,
  white=0xf2f1ee,metal=0x8c969b,dark=0x444545,glass=0x9eb2bb,iron=0x333d40,red=0x8b2421;

// Top floor of the drum is glass, with stone only at either end.
// Spread the name over the five straight sections of the curved band.
const name="AMERICAN FAMILY CHILDREN'S HOSPITAL";
function drum(m,a,j,f,lod){
  const outside=j<7||j>15;
  const cap=14.13;
  if(j===doorWall){
    const d=lod?0:-.223;
    face(m,0,a,f-1.03,f,sill,CUT_STONE);
    recess(m,0,a,f,3.62,-d,metal,ENAMEL);
    glazing(m,0,a,f,3.62,d,4,2,glass);
    lobbyDoor(m,a/2,f,d+.046,3,lod,'',1.094);
    if(!lod){
      belt(m,.061,a-.061,2.931,3.485,.087,dark,ENAMEL,d);
      capitals(m,'MAIN ENTRANCE',a*.5,3.21,.101,2.665,.234,white)
    }
  }else{
    face(m,0,a,f-1.541,3.62,stone,8);
    if(j>=9&&j<=15){
      const w=j===11||j===13?.19:.515;
      curtain(m,w,a-w,f+.21,3.62,3,2,lod,.021,glass);
      if(!lod){
        belt(m,w-.046,a-w+.046,f+.094,f+.27,.102,sill,CUT_STONE);
        for(const x of [w,a-w])m.panel(x,2,.092,.08,3.19,cream,ENAMEL)
      }
    }
  }
  if(lod===2){
    face(m,0,a,3.62,6.33,stone,CUT_STONE);
    glazing(m,0,a,6.33,cap-.54,.013,3,3,glass);
    face(m,0,a,cap-.54,cap,cream,ENAMEL);
    return
  }
  face(m,0,a,3.62,6.36,stone,CUT_STONE);
  if(!outside)glazing(m,.199,a-.199,3.71,6.361,.057,3,2,glass);
  face(m,0,a,6.36,6.934,sill,ENAMEL);
  curtain(m,0,a,6.934,8.04,2,1,lod,.026,0xc3dae0);
  face(m,0,a,8.04,8.368,cream,ENAMEL);
  // Preserve the butt joints at the turning points, including the
  // oblique back side that is seen from the Emergency Department.
  if(outside)face(m,0,a,8.368,13.419,stone,CUT_STONE);
  else curtain(m,0,a,8.368,13.419,3,3,lod,.015,glass);
  face(m,0,a,13.419,cap,cream,ENAMEL);
  const rim=(b,t,z,c)=>{
    const span=z*.131;
    if(!lod)belt(m,-span,a+span,b,t,z,c,ENAMEL);
    else face(m,-span,a+span,b,t,c,ENAMEL,z)
  };
  rim(13.309,cap,.614,cream);
  rim(7.96,8.322,.352,cream);
  rim(6.321,6.713,.372,sill);
  if(!lod){
    rim(12.296,12.399,.538,dark);
    rim(11.931,12.03,.538,metal);
    rim(13.94,14.13,.659,metal);
    rim(8.333,8.43,.292,metal);
    if(!outside){
      m.cyl(.049,10.825,.175,.143,4.979,sill,8,.143,ENAMEL,false);
      for(let k=0;k<2;k++)m.panel(a*(.25+k*.5),7.321,.101,.048,1.23,cream,ENAMEL)
    }
  }
  if(j>=10&&j<=14){
    const s=name.slice((14-j)*7,(15-j)*7);
    // The sign is raised on posts below the roof lip.
    if(!lod)capitals(m,s,a/2,12.182,.59,a,.832,iron);
    capitals(m,s,a/2,12.224,.655,a,.832,white)
  }
}

function clinic(m,a,j,f,lod){
  // Highland falls by nearly twelve metres behind the drop-off. The
  // exposed basement has a continuous retaining base below the brick.
  const depth=j===17||j===2?7.4:13.93;
  const bays=Math.max(1,Math.round(a/6.57)),pitch=a/bays;
  face(m,0,a,-depth,f,0xbfb4a3,CUT_STONE);
  if(a>36&&lod!==2){
    for(let k=0;k<3;k++){
      const b=f-3.914*(k+1);
      glazing(m,.927,a-.927,b+1,b+2.77,.018,bays*3,1,0x889595);
      face(m,0,a,b+.721,b+.99,ash,ENAMEL,.053)
    }
  }
  if(lod===2){
    face(m,0,a,f,14.13,brick,7);
    glazing(m,.269,a-.269,f+.917,12.714,.027,bays*3,3,glass);
    for(const b of [4.11,8.45,12.69])face(m,0,a,b,b+1.42,brick,7,.051);
    return
  }
  const wing=j===18||j===17,apron=1.015;
  face(m,0,a,f,f+.474,sill,CUT_STONE);
  for(let row=0;row<3;row++){
    const bottom=row?4.835+(row-1)*4.695:f,top=row===2?14.13:4.835+row*4.695;
    const left=row?apron:.474,right=row===2?.49:.429;
    // One continuous band from the window head to the next sill.
    face(m,0,a,top-right,top+(row===2?0:apron),row?brick:sill,row?7:CUT_STONE);
    for(let k=0;k<bays;k++){
      const x=k*pitch,r=Math.min(a,(k+1)*pitch),pier=row===2?.744:.238;
      if(!k)face(m,0,pier,bottom+left,top-right,brick,7);
      face(m,r-pier,k===bays-1?r:r+pier,bottom+left,top-right,brick,7);
      const d=lod?0:-.149;
      // Single grid per aperture. The sash material already supplies
      // vertical bars and individual lights without a draw per pane.
      glazing(m,x+pier,r-pier,bottom+left,top-right,d,3,2,glass);
      if(!lod){
        recess(m,x+pier,r-pier,bottom+left,top-right,-d,ash,ENAMEL);
        if(wing)m.panel(x+pitch*.5,top-right-.811,.008,pitch-pier*2,.059,metal,ENAMEL)
      }
    }
    if(!lod&&wing)belt(m,0,a,top-.267,top,.223,sill,ENAMEL)
  }
  for(let k=0;k<=bays;k+=wing?2:4){
    const x=.337+(a-.674)*k/bays;
    if(!lod)m.box(x,(14.15+f)/2,.023,.63,14.15-f,.463,stone,8,2.6);
    else face(m,x-.337,x+.337,f,14.13,stone,CUT_STONE,.181)
  }
}

// Ribbons on the upper tower follow the long arc visible from Highland.
// Surveyed west returns at z = 17, 29, 41, 50 and 56 m. The jog above
// the parking entrance and the curved end glazing break up the ribbons.
const tower=[
  -2740.36,15.09,-2742.4,14.77,-2742.4,5.393,-2736.77,4.91,
  -2735.99,-.339,-2724.34,-24.45,-2708.72,-24.49,-2693.02,-4.273,
  -2692.76,5.06,-2692.73,28.83,-2692.9,41.712,-2708.677,56.933,
  -2710.58,58.54,-2713.6,60.39,-2716.04,61.18,-2718.46,61.174,
  -2721.01,60.23,-2723.53,58.22,-2727.95,52.1,-2733.32,41.54,
  -2736.56,33.11,-2738.33,28.95,-2739.64,29.34,-2740.31,23.28
];
// The roof plant crosses the ward at z=6…14, with a shorter
// west arm above the stair and a separate long east bay. Measured
// on both sides of the 2017 return. Gaps in the fins are estimates.
const plantPlan=[
  -2742.18,14.206,-2742.17,6.09,-2722.27,6.103,-2722.227,-8.43,
  -2721.63,-15.31,-2712.101,-15.346,-2710.42,-4.681,-2702.23,-4.633,
  -2702.21,5.94,-2693.01,6.12,-2693.018,23.241,-2702.14,23.275,
  -2702.08,33.16,-2731.62,33.142,-2731.55,14.182
];
const towerRoof=41.36,clinicRoof=18.44;
function wards(m,a,j,h,lod){
  const curtainEdge=j>=13&&j<=17;
  if(curtainEdge){
    curtain(m,0,a,0,h,2,9,lod,0,0x8a9eaa);
    if(!lod)for(const y of [4.2,8.85,13.53,18.22])
      face(m,0,a,y-.052,y+.051,metal,ENAMEL,.063);
    return
  }
  // Solid limestone spines flank the rounded stair enclosure.
  if(j===18||j===12||j===2){
    face(m,0,a,0,h,stone,8);
    if(j===18||j===2)for(let i=0;i<4;i++){
      const y=4.91+i*4.658;
      glazing(m,a*.5-1.038,a*.5+1.038,y,y+1.64,.026,1,2,glass);
      if(!lod)belt(m,a*.5-1.09,a*.5+1.09,y-.113,y,.174,sill,ENAMEL)
    }
    return
  }
  const cols=Math.max(1,Math.round(a/2.014));
  if(lod===2){
    glazing(m,0,a,0,h,0,cols,5,glass);
    for(let i=0;i<5;i++)face(m,0,a,(i+1)*h/5-2.2,(i+1)*h/5,brick,7,.028);
    return
  }
  const base=4.08;
  face(m,0,a,0,base-.29,dark,LOUVRES);
  face(m,0,a,base-.29,base,sill,ENAMEL);
  for(let k=0;k<4;k++){
    const bottom=base+k*(h-base)/4,hi=base+(k+1)*(h-base)/4;
    const head=bottom+2.32,offset=lod?0:-.174;
    face(m,0,a,head,hi,brick,7);
    glazing(m,0,a,bottom,head,offset,cols,1,glass);
    face(m,0,a,head-.114,head+.014,cream,ENAMEL,.022);
    if(!lod){
      recess(m,0,a,bottom,head,.174,ash,ENAMEL);
      face(m,0,a,head-.601,head-.533,metal,ENAMEL,-.127);
      face(m,0,a,bottom,bottom+.093,cream,ENAMEL,.041);
      if(j>=19||j<3){
        belt(m,0,a,head-.247,head-.149,.419,metal,ENAMEL,-.143);
        for(let k=0;k<cols;k+=3){
          const x=a*(k+.42)/cols;
          m.quad([x,head-.377,-.07],[x,head-.342,-.07],
            [x,head-.192,.268],[x,head-.245,.268],dark,ENAMEL)
        }
      }
    }
  }
  if(!lod)belt(m,0,a,h-.194,h,.166,sill,ENAMEL)
}

function upper(m,b,lod){
  const [,,lower,,plant]=rises[b[0]],ground=b[3];
  const h=clinicRoof-lower[0],ring=lower[4];
  elevations(m,ring,ground+lower[0],(a,j)=>{
    if(a<1.99){face(m,0,a,0,h,cream,ENAMEL);return}
    glazing(m,0,a,0,h-.72,0,Math.ceil(a/1.82),1,glass);
    const edge=j===6||j===7;
    if(!lod&&edge){
      for(let i=1;i<a/7;i++)m.panel(i*7,1.71,.014,.273,3.42,sill,ENAMEL)
    }
    // Deep flat brow casts a shadow over the lighter top floor.
    belt(m,0,a,h-.72,h,edge?1.62:.29,cream,ENAMEL);
    if(!lod)face(m,0,a,h-.09,h,metal,ENAMEL,edge?1.648:.31)
  });
  m.flat([ring],ground+clinicRoof,0xc6c4bb,10,4.1);
  elevations(m,tower,ground+clinicRoof,(a,j)=>wards(m,a,j,towerRoof-clinicRoof,lod));
  // The curved stair projects beyond the clinic plate.
  soffit(m,tower.slice(22,36),ground+clinicRoof,0x99928a,ENAMEL);
  if(!lod)for(const side of [-1,1]){
    const x=-2717.36+side*2.27;
    m.tube([x,ground+14.13,57.186],[x,ground+clinicRoof,59.981],.147,.192,metal,6,ENAMEL)
  }
  m.flat([tower],ground+towerRoof,0xc5c3ba,10,4.37);
  plantRoom(m,plantPlan,ground+towerRoof,ground+plant[1],lod,0xb29d86)
}

// Fan-shaped drop-off canopy. Its inner edge springs from paired masts
// in the roundabout. Each radial truss rises towards the hospital.
function fan(m,w,lod){
  const [cx,cz]=hub,y=w.floor(cx,cz),ribs=lod===2?7:14;
  const point=(i,r,dy=0)=>{
    const [x,z]=polar(-79.7+i*90.8/ribs,r);
    return [x,y+5.04+(r-7.89)*.244+dy,z]
  };
  m.at();
  for(let i=0;i<ribs;i++){
    const a=point(i,7.86),b=point(i,16.18),c=point(i+1,16.18),d=point(i+1,7.86);
    const A=point(i,7.86,-.187),B=point(i,16.18,-.187),C=point(i+1,16.18,-.187),D=point(i+1,7.86,-.187);
    m.quad(a,d,c,b,white,ENAMEL);
    m.quad(A,B,C,D,i%2?0xd6dedb:0xced5cf,ENAMEL);
    m.quad(a,A,D,d,cream,ENAMEL);
    m.quad(b,c,C,B,cream,ENAMEL);
    if(i===0)m.quad(a,b,B,A,metal,ENAMEL);
    if(i===ribs-1)m.quad(d,D,C,c,metal,ENAMEL);
    if(lod===2)continue;
    m.tube(A,B,.097,.097,white,5,ENAMEL);
    if(!lod){
      const q=point(i,10.23,-.197);
      m.tube(q,point(i+1,10.23,-.197),.044,.044,dark,4);
      m.tube(q,point(i,14.21,-.197),.039,.039,white,5);
      if(i%2)m.cyl(q[0],q[1]-.118,q[2],.129,.106,0xfff0be,6,.129,ENAMEL)
    }
  }
  // Low, circular planting wall around the mast. No props on the
  // pedestrian strip leading to the main door.
  m.cyl(cx,y+.023,cz,2.388,.536,0xb5a489,18,2.388,CUT_STONE,false);
  m.cyl(cx,y+.324,cz,2.394,.108,0xe6decf,18,2.394,ENAMEL);
  m.cyl(cx,y+.404,cz,2.222,.063,0x56432c,18,2.222);
  // A warm, shallow octagonal plinth under the central radial frame.
  m.cyl(cx,y+1.874,cz,1.262,3.115,0xf1d3a5,8,1.262,8,false);
  m.box(cx,y+3.453,cz,2.243,.274,2.236,cream,ENAMEL);
  const mast=[cx,y+4.15,cz];
  for(const dx of [-.61,.61])for(const dz of [-.61,.61])
    m.cyl(cx+dx,y+3.933,cz+dz,.153,.82,sill,6,.153,ENAMEL,false);
  m.cyl(cx,y+4.242,cz,1.357,.413,metal,8,1.357,ENAMEL);
  for(let i=0;i<=ribs;i+=lod?Math.ceil(ribs/4):2){
    const cap=point(i,7.92,-.252);
    m.tube(mast,cap,.204,.127,cream,5,ENAMEL);
    if(!lod){
      m.tube([cx,y+3.691,cz],cap,.082,.074,metal,5,ENAMEL);
      m.tube(cap,point(i,15.13,-.211),.107,.062,metal,5,ENAMEL)
    }
  }
  // Pair the outer ends of the V truss with the two square
  // columns on the outside of the turning circle. All supports
  // are kept off the mapped entrance path.
  for(const [i,[x,z]] of canopyPosts.entries()){
    const foot=w.floor(x,z),head=y+5.965;
    m.box(x,(foot+head)*.5,z,.446,head-foot+.11,.446,white,ENAMEL,0,true);
    m.box(x,foot+1.077,z,.668,2.283,.668,stone,8,2.7,true);
    m.box(x,foot+2.215,z,.716,.186,.716,cream,ENAMEL);
    const p=point(i?ribs:0,15.598,-.19);
    m.tube([x,head,z],p,.144,.137,cream,6,ENAMEL);
    m.tube([cx,y+4.108,cz],[x,head-.618,z],.263,.175,white,5,ENAMEL);
    if(!lod){
      m.tube([cx,y+4.398,cz],[x,head-.354,z],.101,.089,metal,5);
      m.tube([x,head-.354,z],point(i?ribs-2:2,14,-.164),.105,.081,white,6,ENAMEL);
      m.box(x,foot+.201,z,.72,.452,.72,cream,CUT_STONE)
    }
  }
  if(!lod){
    // Faceted stone cladding, low bronze fins and a ring of uplights
    // stand in for the sculpture garden. No copied cast figures.
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
      const x=cx+dx*1.557,z=cz+dz*1.557;
      const h=1.16+.58*((i+1)%3);
      m.at(x,y+.391,z,Math.PI*.5-a);
      const side=i%2?1:-1;
      const A=[-.126*side,.359,.07],B=[.081*side,h*.59,-.057],C=[-.113*side,h*.83,.063],D=[.104*side,h+.029,.11];
      m.box(0,.197,0,.304,.412,.227,0x584c37,BRONZE);
      m.tube(A,B,.071,.104,0x755035,6,BRONZE);
      m.tube(B,C,.104,.17,0x5f402a,6,BRONZE);
      m.tube(C,D,.17,.033,0x825b3e,6,BRONZE);
      m.tube(C,[side*.34,h+.078,.094],.072,.025,0x654530,5,BRONZE);
      m.oval(D[0],D[1]+.131,D[2],.115,.129,.095,0x715437,6,3,BRONZE);
      m.cyl(.2,.199,.512,.076,.29,0x685343,5,.156,BRONZE);
      m.panel(0,.294,.616,.123,.071,0xffedbc,ENAMEL)
    }
    m.at()
  }
  if(!lod)for(let i=0;i<12;i++){
    const a=i*2*Math.PI/12;
    const x=cx+Math.cos(a)*1.824,z=cz+Math.sin(a)*1.824;
    shrubs(m,w,x,z,.198,1,i%3?.541:.731,801+i,y+.405)
  }
}

// The red protective posts in the UW photograph include a brushed
// metal ring and dark rubber base. Anchor each one to local grade.
function guards(m,w,lod){
  if(lod===2)return;
  m.at();
  const [x,z]=receptacle,y=w.floor(x,z);
  m.cyl(x,y+.428,z,.338,.919,red,10,.367,ENAMEL,false);
  m.cyl(x,y+.932,z,.391,.144,iron,10,.371,ENAMEL);
  if(!lod){
    m.cyl(x,y+1.048,z,.273,.104,dark,10,.188,ENAMEL);
    m.cyl(x,y+.026,z,.352,.139,iron,10,.352,ENAMEL,false);
    for(let i=0;i<14;i++){
      const a=i*2*Math.PI/14;
      m.at(x,y,z,a);
      m.panel(0,.47,.365,.029,.719,0x5c1d19,ENAMEL)
    }
    m.at()
  }
  for(const [a,b] of posts){
    const h=w.floor(a,b);
    m.cyl(a,h+.447,b,.136,1.059,0xc32427,7,.129,ENAMEL,false);
    if(lod)continue;
    m.cyl(a,h+.993,b,.134,.071,sill,7,.103,ENAMEL);
    m.cyl(a,h+.842,b,.137,.046,white,7,.137,ENAMEL,false);
    m.cyl(a,h+.047,b,.17,.163,iron,7,.17,ENAMEL,false)
  }
}

export function childrensHospital(m,b,w,lod){
  const [id,,,y,,,rings]=b;
  m.flat(rings,y+rises[id][0],0xa9a6a0,10,4.15);
  const floor=w.altitude(-2726.75,69.1)-y;
  elevations(m,rings[0],y,(a,j)=>{
    if(j>=3&&j<=16){
      // The east end of the drum stands above a lower service drive.
      if(j<=8)face(m,0,a,-14.22,floor-1.541,0xb79b75,CUT_STONE);
      drum(m,a,j,floor,lod)
    }else clinic(m,a,j,floor,lod)
  });
  upper(m,b,lod);
  fan(m,w,lod);
  guards(m,w,lod);
  m.at()
}
