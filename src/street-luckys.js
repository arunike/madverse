// Lucky’s 1313 Brew Pub, 1313 Regent St, with Clover Commons above and
// behind it. See tests/street-luckys.md for the surveys and photographs.
import {address,entrance,lettering,railing} from './street-kit.js';
import {belt,blade,doors,face,glazing,shelf} from './landmark-corridor-kit.js';
import {capitals,STREET_BRICK,CUT_STONE,ENAMEL,FAR_WALL,LOUVRES,MILK_GLASS,
  PANELS,PICKETS,SIDING} from './landmark-surfaces.js';
import {SEAM_ROOF} from './building-masonry.js';
import {regentAngle,front,origin,insets,bays,skin,roofSkin,podium,walkup,ledge,garden,
  tower,link,rooftop,screen,north,west,south,passage,supports,stoops,ramp,wings,
  tables,courtyard,machines} from './street-luckys-site.js';

const clay=0x96694e,brick=0xb7886c,ink=0x252326,steel=0x58595b,metal=0x999794;
const light=0xfbf8eb,stone=0xc2b8a4,red=0x904239,glass=0xb7cddd;
const foot=-.81;
function endFace(m,x,a,b,y,h,tint,tile){
  m.quad([x,y,a],[x,y,b],[x,h,b],[x,h,a],tint,tile)
}

// Thick brick jambs, a dark steel frame and a shorter row of transoms
// above the tall panes of each of the old garage doors.
function garage(m,l,r,y,h,d,cols){
  if(m.buildingLod===2)return glazing(m,l,r,y,h,d,cols,3,0xd4dfeb);
  const t=d-.142;
  endFace(m,l,d,t,y,h,clay,STREET_BRICK);
  endFace(m,r,t,d,y,h,clay,STREET_BRICK);
  shelf(m,l,r,h,t,d,0x675344,false);
  shelf(m,l,r,y,t,d,0x968b7c);
  glazing(m,l,r,y,h-.97,t,cols,2,0xd4dfeb);
  glazing(m,l,r,h-.97,h,t,cols,1,0xdfeaf0);
  if(m.buildingLod)return;
  for(const v of [y+.035,h-.97,h-.033])belt(m,l,r,v-.037,v+.037,t+.059,ink,ENAMEL,t);
  for(let i=0;i<=cols;i++)blade(m,l+(r-l)*i/cols,.065,y,h,t+.051,ink,ENAMEL,t)
}

// A deep, open vestibule under the lettering, and a second recess at
// the west end. Keep the reveals and entrances even at driving distance.
function entry(m,index,g){
  const {l,r,depth}=insets[index],d=-depth,h=index?4.51:3.83;
  endFace(m,l,0,d,foot,h,clay,STREET_BRICK);
  endFace(m,r,d,0,foot,h,clay,STREET_BRICK);
  shelf(m,l,r,h,d,0,0x928573,false,CUT_STONE);
  face(m,l,r,h,podium,clay,STREET_BRICK);
  const c=index?l+1.69:(l+r)/2;
  if(index){
    for(const a of [l+3.34,l+7.91]){
      garage(m,a,a+4.09,g,4.17,d,4);
      face(m,a,a+4.09,4.17,h,clay,STREET_BRICK,d);
      face(m,a,a+4.09,foot,g,steel,ENAMEL,d)
    }
    for(const [a,b] of [[l+2.78,l+3.34],[l+7.43,l+7.91],[l+12,r]])
      face(m,a,b,foot,h,clay,STREET_BRICK,d)
  }
  const L=c-1.074,R=c+1.074;
  face(m,l,L,foot,h,clay,STREET_BRICK,d);
  face(m,R,index?l+2.78:r,foot,h,clay,STREET_BRICK,d);
  face(m,L,R,foot,g,steel,ENAMEL,d);
  face(m,L,R,g+2.33,h,clay,STREET_BRICK,d);
  glazing(m,L,R,g+2.39,g+3.04,d+.03,2,1,0x8b9294);
  face(m,L,R,g,g+2.33,ink,ENAMEL,d);
  doors(m,c,g,d,1,0x462b25,0xd2c0a3);
  entrance(m,index?'13Thirteen':"Lucky's 1313",c,g,d+.067);
  if(m.buildingLod)return;
  belt(m,l,r,h-.031,h+.084,.032,0x523b31,ENAMEL,-.061);
  for(let i=0;i<(index?5:3);i++){
    const x=l+(i+.5)*(r-l)/(index?5:3);
    shelf(m,x-.098,x+.098,h-.014,d*.5-.098,d*.5+.098,0xffe4b7,false,MILK_GLASS)
  }
  if(index)return;
  m.box(l+.92,1.97,d+.047,.846,1.09,.11,ink,ENAMEL);
  m.panel(l+.92,1.97,d+.109,.723,.964,0x653933,ENAMEL);
  lettering(m,'BREW PUB',l+.92,2.314,d+.13,.61,.09,light);
  for(let i=0;i<7;i++)m.panel(l+.92,2.16-i*.087,d+.13,.48-i%3*.068,.024,0xd8cda9);
  address(m,'1313',c,g+3.276,d+.052,.236,0xe9e4d6)
}

function pubSign(m){
  if(m.buildingLod===2)return;
  // Separate back plates give the raised letters depth in the shade.
  for(const [shift,d,tint] of [[.052,.119,ink],[0,.18,0xcf6258]]){
    const start=m.tile.length;
    capitals(m,"LUCKY'S",19.16+shift,4.91-shift,d,5.54,.83,tint);
    address(m,'1313',23.71+shift,4.92-shift,d,.765,shift?ink:[1.338,.411,.408]);
    // Address strokes and the apostrophe are bare quads. Keep their
    // contrast close to that of the letter masks on the shaded wall.
    if(!shift&&!m.buildingLod)
      for(let i=start;i<m.tile.length;i++)if(!m.tile[i])m.tile[i]=MILK_GLASS
  }
  if(m.buildingLod)return;
  // Small red and ivory badge in the space to the east of the name.
  m.box(15.21,4.895,.095,1.444,1.44,.195,ink,ENAMEL);
  capitals(m,'BREW',15.21,5.043,.204,1.189,.251,light);
  m.panel(15.21,4.664,.205,1.22,.321,0x93251f,ENAMEL);
  capitals(m,'PUB',15.21,4.672,.212,.627,.166,light);
  m.box(39.62,4.37,.205,.495,2.297,.412,0xdedcd5,ENAMEL);
  address(m,'13',39.62,5.275,.422,.204,ink);
  for(const [i,letter] of [...'THIRTEEN'].entries())
    capitals(m,letter,39.62,4.988-.208*i,.422,.175,.163,ink)
}

function regent(m,w,y){
  m.at(origin[0],y,origin[1],regentAngle);
  for(const [l,r] of [[0,12.32],[18.69,27.12],[39.36,40.3]])
    face(m,l,r,4.65,podium,clay,STREET_BRICK);
  const ground=(u,d)=>w.floor(...front(u,d))-y;
  const windows=[[1.04,4.62,4],[5.21,10.41,6],[20.06,25.27,5]];
  for(const [l,r,n] of windows){
    const g=ground((l+r)*.5,0)+.258;
    garage(m,l,r,g,4.061,0,n);
    face(m,l,r,foot,g,clay,STREET_BRICK);
    face(m,l,r,4.061,4.65,clay,STREET_BRICK);
    if(!m.buildingLod)belt(m,l-.06,r+.06,g-.107,g,.041,0x826052,CUT_STONE)
  }
  for(const [l,r] of [[0,1.04],[4.62,5.21],[10.41,12.32],[18.69,20.06],[25.27,27.12],[39.36,40.3]])
    face(m,l,r,foot,4.65,clay,STREET_BRICK);
  entry(m,0,ground(15.5,-2.04)+.022);
  entry(m,1,ground(28.81,-1.94)+.02);
  if(m.buildingLod<2){
    belt(m,0,40.3,5.97,podium+.033,.074,0x783e3a,ENAMEL,-.08);
    belt(m,0,40.3,5.72,5.937,.027,0x80583d,STREET_BRICK,-.014);
    for(const [a,b] of [[.5,10.9],[27.11,39.21]]){
      for(const j of [4.683,5.684])belt(m,a,b,j,j+.051,.048,0xab8462,STREET_BRICK);
      for(const j of [a,b])blade(m,j,.101,4.73,5.684,.048,0xab8462,STREET_BRICK)
    }
    if(!m.buildingLod)face(m,4.27,7.51,4.747,5.622,0xb3997d,STREET_BRICK,.019);
  }
  pubSign(m)
}

// Follow the outside of a clockwise plan. Each run gets its own local
// coordinate frame, left to right seen from the street.
function perimeter(m,y,p,draw){
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=p[j]-p[i],dz=p[j+1]-p[i+1];
    m.at(p[i],y,p[i+1],Math.atan2(dz,dx));
    draw(Math.hypot(dx,dz),j)
  }
}
function run(m,l,r,y,n,tint,tile,centers){
  if(m.buildingLod===2&&centers.length){
    m.panel((l+r)*.5,y+n*1.7425,0,r-l,n*3.485,tint,FAR_WALL,centers.length,n);
    return
  }
  face(m,l,r,y,y+n*3.485,tint,tile);
  for(const [u,width] of centers)for(let j=0;j<n;j++){
    const a=y+.571+j*3.485,d=m.buildingLod?.081:.037;
    glazing(m,u-width/2,u+width/2,a,a+2.27,d,width>1.43?2:1,width>1.88?3:2,glass)
  }
}

function passageWall(m,y){
  const roof=4.24;
  m.at(0,y,0);
  // Independent soffit and square brick piers. No wall cuts across the
  // service way, even on the coarsest block.
  shelf(m,west,passage,roof,north,south,0x93897b,false,CUT_STONE);
  for(const [a,b] of supports){
    if(m.buildingLod===2&&a>north&&b<south)continue;
    m.box(west+.47,(roof+foot)*.5,(a+b)*.5,.94,roof-foot,b-a,brick,STREET_BRICK,3,true);
    if(!m.buildingLod)m.box(west+.47,.186,(a+b)*.5,.996,.598,b-a+.048,stone,CUT_STONE)
  }
  // Short boundary on the outside edge overlooks the lower garage.
  m.box(west+.21,.168,1049.96,.26,1.622,19.38,0x978575,CUT_STONE,3,true);
  m.at(west,y,north,Math.PI/2);
  face(m,0,south-north,roof,podium,brick,STREET_BRICK);
  m.at(west,y,south);
  face(m,0,passage-west,roof,podium,brick,STREET_BRICK);
  m.at(passage,y,north,Math.PI);
  face(m,0,passage-west,roof,podium,brick,STREET_BRICK);
  if(m.buildingLod===2)return;
  m.at(passage,y,front(40.3)[1],Math.PI/2);
  // Directional blade faces the entrance from Randall.
  m.panel(.96,4.03,.041,1.182,2.916,0xe9e0d1,ENAMEL);
  for(const [i,c] of [...'ENTER'].entries())capitals(m,c,.96,4.91-.421*i,.062,.299,.318,0x723433);
  m.panel(1.073,2.946,.064,.546,.09,0x723433);
  m.tri([1.27,2.774,.064],[1.56,2.946,.064],[1.27,3.118,.064],0x723433);
  if(!m.buildingLod){
    address(m,'1313',.96,5.248,.065,.177,ink);
    for(const u of [5.83,15.02,22.08]){
      m.box(u,1.34,.041,1.016,2.35,.09,0x51352b,ENAMEL);
      m.panel(u,1.72,.095,.61,.8,0x3a3c40,PANELS)
    }
    m.at(0,y,0);
    for(const z of [1041.32,1047.96,1054.8,1060.4]){
      m.box(-686.46,4.142,z,1.164,.159,.263,ink,ENAMEL);
      shelf(m,-686.98,-685.95,4.059,z-.103,z+.103,0xf7e6bc,false,MILK_GLASS)
    }
  }
}

function balconies(m,l,r,d,i){
  const outer=!i||i===10,front=i===5?-.07:-.172;
  for(const base of [podium,9.58]){
    glazing(m,l+.373,r-.373,base+.08,base+2.58,d+.067,2,1,0x99abb1);
    if(base>podium&&m.buildingLod<2){
      m.box((l+r)*.5,base-.127,(d+front)*.5,r-l-.056,.253,front-d,steel,ENAMEL);
      if(!m.buildingLod)face(m,l+.033,r-.033,base-.089,base-.048,0xa9a69e,ENAMEL,front+.012)
    }
    railing(m,l+.049,r-.049,base,front-.038,outer?d:front-.038,'picket',ink)
  }
}

// The two outer ends and the three inner cuts have different depths.
// The lighter panels keep the broad garage grid below in the new sashes.
function apartments(m,y){
  const near=!m.buildingLod;
  m.at(-642.5,y,north,Math.PI);
  for(let i=0;i<skin.length;i++){
    const l=bays[i],r=bays[i+1],d=-skin[i];
    const balcony=skin[i]>1,paint=skin[i]===.59;
    const tint=paint?red:balcony?metal:light;
    const tile=paint?SIDING:SEAM_ROOF;
    if(m.buildingLod===2){
      const e=-roofSkin[i];
      m.panel((l+r)*.5,(podium+ledge)*.5,e,r-l,ledge-podium,tint,FAR_WALL,r-l>7?2:1,2);
      if(i){
        const old=-roofSkin[i-1];
        if(old!==e)endFace(m,l,old,e,podium,ledge,metal,SEAM_ROOF)
      }
      shelf(m,l,r,ledge,-5.02,e,0x5d5e5b);
      continue
    }
    face(m,l,r,podium,ledge,tint,tile,d);
    if(i)endFace(m,l,-skin[i-1],d,podium,ledge,metal,SEAM_ROOF);
    if(balcony){
      balconies(m,l,r,d,i);
      if(i===5){
        face(m,l,r,12.261,ledge,light,SEAM_ROOF);
        shelf(m,l,r,12.261,d,0,0x918f87,false)
      }else if(i===2||i===8){
        face(m,l,r,12.202,ledge,red,SIDING,-.59);
        shelf(m,l,r,12.202,d,-.59,0x7a6655,false)
      }
    }else{
      const n=i===1||i===9?2:1,size=n>1?2.967:2.108;
      for(let k=0;k<n;k++){
        const u=l+(k+.5)*(r-l)/n;
        for(const g of [6.39,9.91]){
          const z=d+(near?.032:.093);
          glazing(m,u-size/2,u+size/2,g,g+2.334,z,n+1,4,glass);
          if(near)face(m,u-size/2-.04,u+size/2+.04,g-.065,g+.026,0x393737,ENAMEL,d+.067)
        }
        if(near)m.box(u,12.584,d+.091,.162,.087,.191,steel,ENAMEL)
      }
    }
    const e=-roofSkin[i];
    shelf(m,l,r,ledge,-5.02,e,0x5d5e5b);
    if(near)belt(m,l,r,ledge-.055,ledge+.049,e+.065,light,ENAMEL,e-.056)
  }
  // The long return to the east lot and the wall above the west lane.
  for(const side of [-1,1]){
    const z=north+skin[0],x=side<0?west:-642.5;
    m.at(x,y,side<0?z:1062.48,-side*Math.PI/2);
    const L=1062.48-z;
    const bays=[[2.11,2.04],[5.43,1.016],[8.56,2.04],[11.86,1.26],[16.091,1.11]];
    run(m,0,L,podium,2,0xb3afa9,SEAM_ROOF,side<0?bays:bays.map(([u,w])=>[L-u,w]));
    if(!m.buildingLod)belt(m,0,L,podium,podium+.131,.088,metal,ENAMEL)
  }
  m.at(west,y,1062.48);
  run(m,0,48.02,podium,2,metal,SEAM_ROOF,[[1.63,1.5],[5,1.83],[13.1,1.04],[18.9,2.16],[44.9,2.11]]);
  const back=1063.42-1062.48;
  for(const [l,r] of [[0,3.05],[44.48,48.02]]){
    shelf(m,l,r,ledge,0,back,steel);
    if(m.buildingLod<2){
      shelf(m,l,r,9.55,0,back,steel);
      for(const g of [6.16,9.58])railing(m,l+.05,r-.05,g,back-.05,0,'picket',ink)
    }
  }
  // Stair core and west balconies return into the parking court.
  m.at(-683.36,y,1065.67);
  run(m,0,5.94,podium,2,metal,SEAM_ROOF,[[1.48,1.11],[3.85,1.92]]);
  endFace(m,0,-3.19,0,podium,ledge,metal,SEAM_ROOF);
  endFace(m,5.94,0,-3.19,podium,ledge,metal,SEAM_ROOF);
  shelf(m,0,5.94,podium,-3.19,0,steel,false);
  m.at(west,y,1063.42);
  shelf(m,3.05,44.48,ledge,-back,0,steel,false);
  m.at(0,y,0);
  shelf(m,west,-642.5,ledge,north+5.02,1062.48,0x7b8380);
  // Flat planting beds on the north and south wings, roof membrane
  // along the narrower link and a screened mechanical court above.
  m.flat([tower],garden,0xdcd59c,1,2.187);
  m.flat([link],16.56,0x858587,0);
  m.flat([screen],garden+.021,0x797b7b,0);
  perimeter(m,y,tower,len=>{
    const offsets=[];
    if(len>3){
      const count=Math.round(len/4.12);
      for(let j=0;j<count;j++)offsets.push([len*(j+.5)/count,j%2?1.14:1.98])
    }
    if(len<3.1)face(m,0,len,ledge,garden,0xa2a09e,SEAM_ROOF);
    else{
      run(m,0,len,ledge,1,0xa2a09e,SEAM_ROOF,offsets);
      face(m,0,len,ledge+3.485,garden,0xb3b0a6,ENAMEL)
    }
    if(!m.buildingLod)belt(m,0,len,garden-.012,garden+.123,.041,0xc5c1b7,ENAMEL,-.138)
  });
  perimeter(m,y,screen,len=>{
    face(m,0,len,garden,17.83,steel,LOUVRES);
    if(!m.buildingLod)m.quad([len,garden,0],[0,garden,0],[0,17.83,0],[len,17.83,0],0x757877,LOUVRES)
  });
  if(m.buildingLod)return;
  m.at(0,y,0);
  for(const [x,z,width,depth,h] of machines){
    m.box(x,(16.54+h)*.5,z,width,h-16.54,depth,metal,LOUVRES,0,true);
    shelf(m,x-width*.41,x+width*.41,h+.02,z-depth*.41,z+depth*.41,steel,true,LOUVRES)
  }
  for(const [x,z,n] of [[-682.16,1052.36,5],[-676.28,1052.36,3],[-650.55,1052.36,3],[-663,1067.27,2],[-663,1073.27,2]])
    for(let i=0;i<n;i++)m.box(x+i*1.095,17.012,z,.723,.809,.73,0xaaa9a2,LOUVRES,0,true)
}

// The west side of the link has two recessed stacks above the patio.
// Their grey end panels carry a continuous return below the metal roof.
function courtBays(m,L){
  const h=podium+3*3.485,tint=0x838281;
  face(m,0,.98,podium,h,tint,SEAM_ROOF);
  run(m,4.075,14.35,podium,3,tint,SEAM_ROOF,[[6.12,2.08],[11.48,2.43]]);
  run(m,17.445,L,podium,3,tint,SEAM_ROOF,[[19.92,2.146]]);
  for(const l of [.98,14.35]){
    const r=l+3.095;
    endFace(m,l,0,-1.41,podium,h,steel,SEAM_ROOF);
    endFace(m,r,-1.41,0,podium,h,steel,SEAM_ROOF);
    face(m,l,r,podium,h,metal,SEAM_ROOF,-1.41);
    shelf(m,l,r,h,-1.41,0,steel,false);
    for(const base of [podium,9.545,ledge]){
      glazing(m,l+.34,r-.34,base+.056,base+2.58,-1.346,2,1,glass);
      m.panel(l+1.548,base+.52,-.067,r-l,1.04,ink,PICKETS,25,1);
      face(m,l,r,base+1.026,base+1.076,ink,ENAMEL,-.045);
      if(base===podium)continue;
      face(m,l,r,base-.19,base,steel,ENAMEL);
      shelf(m,l,r,base,-1.41,0,steel);
      shelf(m,l,r,base-.19,-1.41,0,steel,false)
    }
  }
}

// The west and east returns, parking court and the dark central link.
function returns(m,b){
  const y=b[3],p=b[6][0];
  const g=[...front(0),...p.slice(8,20),-642.5,1094.7,...courtyard(p),...front(40.3)];
  perimeter(m,y,g,(len,j)=>{
    if(j===g.length-2||g[j+1]===1094.7&&g[j+3]===1094.7)return;
    const rear=g[j+1]>=1083&&g[j+3]>=1083;
    const co=j===0?0xc6b79e:brick;
    face(m,0,len,foot,rear?walkup:podium,co,STREET_BRICK);
    if(m.buildingLod===2)return;
    if(j===0){
      for(let i=0;i<6;i++)glazing(m,len-3.1-3.93*i,len-.88-3.93*i,1.29,3.41,.062,2,1,glass);
      face(m,0,len,5.17,podium,brick,STREET_BRICK,.064)
    }else if(g[j]===-669.98){
      for(const t of [.51,3.88])glazing(m,t,t+3.04,.219,3.82,.052,3,3,0xb0c4ce);
      belt(m,.35,len-.35,3.85,4.03,.17,ink,ENAMEL)
    }else if(rear&&len>5){
      for(const x of [len*.274,len*.726])for(const v of [1.47,5.66])glazing(m,x-1,x+1,v,v+2.29,.051,2,2,glass)
    }else if(len>10&&g[j]!==passage){
      for(let i=2;i<len-1;i+=3.845)glazing(m,i-1.14,i+1.14,1.22,3.85,.065,2,2,0x9c998c)
    }
  });
  m.at(0,y,0);
  // The low wall follows the old diagonal. The addition squares up
  // above it. Close the transition all the way to the first ledge.
  m.flat([[...front(0),-642.5,1062.48,west,1062.48,west,north,passage,north,...front(40.3)]],podium,steel);
  m.flat([[...p.slice(8,12),-649,1083.941,-670,1084.3,-669.98,1062.6,...p.slice(70,76),passage,1062.48,-642.57,1062.48]],podium,steel);
  m.flat([[-688.9,1094.7,...p.slice(52,64),-670,1084,-642.5,1084,-642.5,1094.7]],walkup,0x686665);
  for(const side of [-1,1]){
    const x=side<0?-669.98:-649;
    m.at(x,y,side<0?1062.48:1085.4,-side*Math.PI/2);
    const L=22.92;
    if(side<0&&m.buildingLod<2)courtBays(m,L);
    else run(m,0,L,podium,3,0x838281,SEAM_ROOF,[[2.069,2.03],[5.6,2.4],[9.43,2.1],[13.28,2.16],[17.47,2.34],[20.61,1.85]]);
    face(m,0,L,podium+3*3.485,16.56,metal,ENAMEL)
  }
  m.at(-669.98,y,1085.4);
  face(m,0,20.98,ledge,16.56,0x898887,SEAM_ROOF);
  if(m.buildingLod<2)for(const u of [2.59,6.07,12.46,16.43])glazing(m,u-1.29,u+1.29,ledge+.032,ledge+2.47,.092,3,2,glass);
  shelf(m,1.051,13.729,ledge+.036,0,4.201,0xc7bdad,true,CUT_STONE);
  if(m.buildingLod===2)return;
  m.box(7.274,16.04,.626,12.551,.231,1.32,metal,ENAMEL);
  railing(m,1.13,13.66,ledge+.042,4.19,0,'picket',ink);
  if(m.buildingLod)return;
  for(const u of [3.44,6.78,10.81]){
    m.box(u,ledge+.87,2.18,1.394,.076,.882,0xb53335,ENAMEL);
    m.box(u,ledge+.481,2.18,.15,.744,.15,ink,ENAMEL,0,true);
    for(const side of [-1,1]){
      const z=2.18+side*.863;
      shelf(m,u-.254,u+.254,ledge+.517,z-.244,z+.244,0xc4433a);
      face(m,u-.254,u+.254,ledge+.202,ledge+1.039,0xb4352c,ENAMEL,z+side*.233);
      m.quad([u+.254,ledge+.202,z+side*.233],[u-.254,ledge+.202,z+side*.233],
        [u-.254,ledge+1.039,z+side*.233],[u+.254,ledge+1.039,z+side*.233],0xad302a,ENAMEL)
    }
  }
}

// Small metal patio sets in the recessed corner, clear of the drive.
// Their footprint is shared with the collision walls in street-luckys-site.
function patio(m,w){
  if(m.buildingLod===2)return;
  for(const [x,z] of tables){
    m.at(x,w.floor(x,z),z);
    if(m.buildingLod){
      m.box(0,.788,0,.946,.111,.849,steel,ENAMEL,0,true);
      face(m,-.821,.821,.12,.55,ink,ENAMEL);
      continue
    }
    m.box(0,.77,0,.941,.062,.846,steel,ENAMEL);
    m.box(0,.368,0,.109,.767,.109,ink,ENAMEL,0,true);
    m.box(0,.033,0,.447,.084,.447,ink,ENAMEL,0,true);
    for(const k of [-1,1]){
      m.box(k*.73,.463,0,.432,.058,.492,0x45484c,ENAMEL);
      endFace(m,k*.936,-.236,.236,.468,.927,0x353939,ENAMEL);
      endFace(m,k*.936,.236,-.236,.468,.927,0x353939,ENAMEL);
      for(const t of [-.197,.197])for(const u of [.581,.879])
        m.tube([u*k,-.083,t],[u*k,.442,t],.022,.02,ink,3,ENAMEL)
    }
  }
}

function bowen(m,y){
  m.at(0,y,0);
  m.flat([rooftop],ledge,0xdcd59c,1,1.86);
  perimeter(m,y,rooftop,(len,j)=>{
    if(!j){
      run(m,0,15.02,walkup,1,metal,SEAM_ROOF,[[2.06,1.92],[6.32,1.84],[11.31,1.91]]);
      face(m,15.02,len,walkup,ledge,metal,SEAM_ROOF);
      return
    }
    const row=j===4?Array.from({length:10},(_,i)=>[1.925+3.83*i,i%3?1.847:1.051]):[[2.71,1.89],[7.23,1.895]];
    run(m,0,len,walkup,1,0x8a8784,SEAM_ROOF,row);
    face(m,0,len,walkup+3.485,ledge,light,ENAMEL)
  });
  m.at(0,y,1094.7);
  for(let j=1;j<wings.length;j++)face(m,wings[j-1][1],wings[j][0],foot,walkup,brick,STREET_BRICK);
  for(const [a,b] of wings){
    const n=Math.round((b-a)/3.4);
    endFace(m,a,0,.79,foot,walkup,brick,STREET_BRICK);
    endFace(m,b,.79,0,foot,walkup,brick,STREET_BRICK);
    shelf(m,a,b,walkup,0,.79,0xb4b0ab);
    if(!n){
      face(m,a,b,foot,walkup,brick,STREET_BRICK,.79);
      continue
    }
    if(m.buildingLod===2){
      m.panel((a+b)*.5,4.36,.79,b-a,walkup-foot,brick,FAR_WALL,n,2);
      continue
    }
    face(m,a,b,foot,walkup,brick,STREET_BRICK,.79);
    for(let j=0;j<n;j++){
      const u=a+(j+.5)*(b-a)/n;
      for(const g of [1.61,5.79])glazing(m,u-1.084,u+1.084,g,g+2.5,.857,2,2,glass)
    }
    belt(m,a,b,9.344,walkup+.089,.868,0xd1cbc0,ENAMEL,.76);
  }
  for(const [i,s] of stoops.entries()){
    const g=s.top-y;
    if(i===4)entrance(m,'Clover Commons',s.x,g,.076);
    if(m.buildingLod===2)continue;
    face(m,s.x-.582,s.x+.582,g,g+2.57,0x4f352e,ENAMEL,.047);
    glazing(m,s.x-.454,s.x+.454,g+.185,g+2.42,.076,1,1,glass);
    glazing(m,s.x-.548,s.x+.548,5.84,8.317,.073,1,2,glass);
    if(!m.buildingLod){
      m.box(s.x+.507,g+1.081,.109,.038,.337,.106,0xc0b097,ENAMEL);
      belt(m,s.x-.573,s.x+.573,g+.012,g+.104,.134,metal,ENAMEL,.082)
    }
  }
  if(m.buildingLod===2)return;
  if(!m.buildingLod)address(m,'1320',-657.84,3.274,.049,.25,ink);
  for(const [l,r] of [[-684.72,-679.49],[-672.04,-667.23],[-659.36,-656.32],[-651.85,-649.56]])
    m.box((l+r)*.5,4.435,.881,r-l,.187,1.788,0xb5afa3,CUT_STONE)
}

// Use sloping quads for the sidewalk switchback and for the railings.
// The ramp and the smoothed stair collision share the same endpoints.
function stoopSteps(m,w){
  m.at();
  const near=!m.buildingLod;
  const rail=(a,b)=>{
    const up=([x,y,z])=>[x,y+1.004,z];
    const n=Math.max(3,Math.round(Math.hypot(a[0]-b[0],a[2]-b[2])/.12));
    m.quad(a,b,up(b),up(a),ink,PICKETS,n,1);
    m.quad(b,a,up(a),up(b),ink,PICKETS,n,1);
    if(near&&a[0]!==b[0])m.tube(up(a),up(b),.033,.033,0x333538,4,ENAMEL)
  };
  for(const [index,s] of stoops.entries()){
    const {x,start,end,top,half}=s;
    const l=x-half,r=x+half,bottom=w.altitude(x,end);
    shelf(m,l,r,top,1094.611,start,stone,true,CUT_STONE);
    const n=near?s.count:1;
    for(let k=0;k<n;k++){
      const a=start+(end-start)*k/n,d=start+(end-start)*(k+1)/n;
      const Y=top+(bottom-top)*(k+.5)/n;
      if(near){
        if(!k)face(m,l,r,Y,top,0xa39788,CUT_STONE,a);
        const h=k===n-1?.41:Y+(bottom-top)/n;
        shelf(m,l,r,Y,a,d,stone,true,CUT_STONE);
        face(m,l,r,h,Y,0x9c9385,CUT_STONE,d);
        endFace(m,l,a,d,.41,Y,brick,STREET_BRICK);
        endFace(m,r,d,a,.41,Y,brick,STREET_BRICK)
      }else m.quad([l,bottom,end],[r,bottom,end],[r,top,start],[l,top,start],stone,CUT_STONE)
    }
    for(const u of [l,r]){
      const back=index===4&&u===l?start:1094.69;
      const post=u===l?l+.024:r-.024;
      if(back<start){
        endFace(m,u,u===l?back:start,u===l?start:back,.52,top,brick,STREET_BRICK);
        rail([post,top,back],[post,top,start])
      }
      rail([post,top,start],[post,bottom,end-.059]);
      if(!near){
        if(u===l)m.quad([u,.41,start],[u,.41,end],[u,bottom,end],[u,top,start],brick,STREET_BRICK);
        else m.quad([u,.41,end],[u,.41,start],[u,top,start],[u,bottom,end],brick,STREET_BRICK)
      }
    }
  }
  const {left,right,turn,split,foot}=ramp;
  const landing=1.175,toe=w.altitude(right,split+.37);
  const slab=(l,r,a,b,A,B)=>m.quad([l,A,b],[r,B,b],[r,B,a],[l,A,a],stone,CUT_STONE);
  slab(left,turn,1094.68,foot,landing,landing);
  slab(turn,right,1094.68,split,landing,1.39);
  slab(turn,right,split,foot,landing,toe);
  endFace(m,left,1094.68,foot,.48,landing,stone,CUT_STONE);
  face(m,left,turn,.45,landing,0x948e83,CUT_STONE,foot);
  m.quad([turn,.45,foot],[right,.45,foot],[right,toe,foot],[turn,landing,foot],stone,CUT_STONE);
  m.tri([turn,landing,split-.013],[right,toe,split-.013],[right,1.39,split-.013],steel);
  rail([left,landing,1094.68],[left,landing,foot]);
  rail([left,landing,foot],[turn,landing,foot]);
  rail([turn,landing,foot],[-659.96,toe+.084,foot]);
  rail([turn,landing,split],[right,1.39,split])
}

export function luckys(m,b,w,lod){
  const y=b[3];
  regent(m,w,y);
  returns(m,b);
  passageWall(m,y);
  apartments(m,y);
  patio(m,w);
  bowen(m,y);
  if(lod<2)stoopSteps(m,w);
  m.at()
}
