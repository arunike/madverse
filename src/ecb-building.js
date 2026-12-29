// UW 376. Engineering Centers Building on University Avenue, and its
// single-level link over Engineering Drive. All elevations in campus m.
import {ENAMEL,GLASS,BUFF_BRICK,CUT_STONE,capitals} from './landmark-surfaces.js';
import {face,blade,glazing,shelf,doors,canopy} from './landmark-corridor-kit.js';
import {elevations} from './district-kit.js';
import {ecbRoof,cornice} from './ecb-roof.js';
import {bridgeFloor,bridgeTop,porchAngle,porchPiers,eastDoor,ecbFootprint} from './ecb-site.js';
import {steps} from './ecb-approach.js';

const silver=0xc1c2bf,buff=0xd9b381,precast=0xcfc4b0,shadow=0x554437;
const smoke=[1.062,1.101,1.122],sill=9.14;

function northEntry(m){
  m.at(-1065.2,0,426.4,porchAngle);
  const l=2.91,r=13.1,depth=3.29;
  face(m,0,l,8,12.38,buff,BUFF_BRICK);
  face(m,r,16.015,8,12.38,buff,BUFF_BRICK);
  shelf(m,l,r,12.19,-depth,0,0x84847f,false);
  for(const x of [l,r]){
    const f=x===r?-depth:0,b=x===r?0:-depth;
    m.quad([x,8,f],[x,8,b],[x,12.28,b],[x,12.28,f],0x978771,CUT_STONE)
  }
  glazing(m,l,r,9.07,12.2,-depth,8,2,0x656969);
  face(m,l,r,8,9.26,0x766e60,ENAMEL,-depth+.009);
  for(const p of porchPiers){
    m.box(p,10.6,-.13,.616,3.46,.658,precast,CUT_STONE,1.58,true);
    m.panel(p,10.7,.204,.117,3.1,silver,ENAMEL)
  }
  doors(m,7.96,9.24,-depth,1,0xb0aca1,0xadafa9);
  canopy(m,-1.93,18.43,12.28,-.02,1.3,0x9da3a5,0x717776,.316);
  const x=14.61;
  m.box(x,10.64,.085,2.43,.91,.148,0x272c2d,ENAMEL);
  capitals(m,'ENGINEERING CENTERS',x,10.75,.169,2.14,.122,0xf2eee3);
  capitals(m,'BUILDING',x,10.49,.169,1.21,.125,0xf2eee3)
}

// The wall follows six measured chords. Each bay has a pair of tall
// lights between continuous cast ribs, with two courses above the glass.
function north(m,i,a,lod){
  const n=i===6?4:2;
  if(lod===2){
    face(m,0,a,8,13.61,buff);
    glazing(m,0,a,13.61,23.77,0,2*n,9,smoke);
    face(m,0,a,23.77,cornice,buff);
    return
  }
  if(i===6&&lod===1){
    glazing(m,2.91,13.1,8,12.32,-.13,8,2,0x646870);
    face(m,0,2.91,8,12.32,buff);
    face(m,13.1,a,8,12.32,buff);
    face(m,-1.93,18.43,12.13,12.44,silver,0,1.3);
    shelf(m,-1.93,18.43,12.44,-.03,1.3,silver);
    for(const p of porchPiers)face(m,p-.308,p+.308,8,12.28,precast,0,.18)
  }
  const low=i===6?12.32:8;
  face(m,0,a,low,cornice,buff,BUFF_BRICK);
  const gap=i===1?1.17:0,end=i===6?1.63:0;
  const pitch=(a-gap-end)/n;
  if(lod){
    glazing(m,end+.19,a-gap-.19,13.62,23.74,.045,2*n,9,smoke);
    for(let j=1;j<=n;j++)face(m,end+pitch*j-.16,end+pitch*j+.16,12.4,cornice,precast,0,.137);
    return
  }
  const bottom=i<=3?11.7:9.69;
  if(i!==6)face(m,0,a,8.01,bottom,0x999083,CUT_STONE,.012);
  else for(const [l,r] of [[0,2.91],[13.1,a]])
    face(m,l,r,8.01,bottom,0x999083,CUT_STONE,.012);
  for(let y=13.6;y<cornice;y+=1.13){
    const last=y>23.6;
    if(last)face(m,0,a,y-.026,y+.026,shadow,0,.018);
    else if(end)face(m,0,end,y-.026,y+.026,shadow,0,.018)
  }
  for(let j=0;j<n;j++){
    const x=end+pitch*j,r=x+pitch;
    glazing(m,x+.17,r-.17,13.6,23.77,.048,2,9,smoke);
    blade(m,x,.39,12.39,cornice,.172,precast,CUT_STONE);
    blade(m,x,.094,i===6?12.42:bottom,25.99,.24,silver,ENAMEL,.135);
    for(let k=0;k<=9;k++)face(m,x+.12,r-.12,13.573+1.13*k,13.624+1.13*k,silver,ENAMEL,.108)
  }
}

// Repeated bays lining the loading court. Two north bays have
// service doors below the glazing, one metal and one glazed.
function engineeringDrive(m,a,lod){
  const n=11,pitch=a/n;
  face(m,0,a,8,cornice,buff,BUFF_BRICK);
  if(!lod){
    face(m,0,a,8,9.76,0x998e7e,CUT_STONE,.011);
    for(let y=10.37;y<cornice;y+=1.13)face(m,0,a,y-.026,y+.026,shadow,0,.015)
  }
  for(let i=0;i<n;i++){
    const c=(i+.5)*pitch,w=pitch*.487,l=c-w/2,r=c+w/2;
    const y=i>=9?13.58:9.44;
    glazing(m,l,r,y,23.83,.045,2,i>=9?9:13,smoke);
    if(lod)continue;
    for(const x of [l,r]){
      blade(m,x,.411,9.15,25.99,.151,precast,CUT_STONE);
      face(m,x-.061,x+.061,9.26,25.91,silver,ENAMEL,.179)
    }
    if(i<10){
      const x=c+pitch*.5;
      face(m,x-.77,x+.77,13.79,14.87,0xb6b2a6,ENAMEL,.047);
      face(m,x-.79,x+.79,13.764,13.813,shadow,0,.053)
    }
    if(i===9){
      face(m,l+.2,r-.2,9.11,y,0x9e9e97,ENAMEL,.065);
      face(m,c-.022,c+.022,9.11,y,0x383a38,0,.074);
      for(const d of [-.109,.109])m.box(c+d,10.35,.1,.038,.463,.063,0x584e43,ENAMEL)
    }
    if(i===10){
      glazing(m,l+.2,r-.2,sill,12.04,.054,2,1,0x747776,GLASS);
      doors(m,c,sill,.059,1,0xa5a095,0x898984)
    }
  }
  if(!lod)canopy(m,a-10.02,a+1.27,12.28,.016,1.87,0x9da3a5,0x717776,.316)
}

function eastEntry(m,lod){
  const [x,z]=eastDoor;
  m.at(x,0,z,-Math.PI*.5);
  glazing(m,-8.94,7.85,8,30.2,0,9,16,smoke);
  if(lod){
    shelf(m,-3.02,2.84,13.36,0,4.73,0xacada9);
    face(m,-3.02,2.84,13.08,13.36,0xacada9,0,4.73)
  }else{
    doors(m,0,9.18,.004,1,0xb7b4a9,0xb9bab6);
    for(const d of [-2.17,2.17])blade(m,d,.291,9.13,13.16,.443,precast);
    canopy(m,-3.02,2.84,13.22,0,4.73,0xacada9,0x605b53,.265);
    for(const u of [-1.97,-.99,.99,1.97])blade(m,u,.086,9.17,13.21,.128,silver,ENAMEL);
    face(m,-2.17,2.17,11.58,11.69,silver,ENAMEL,.13);
    face(m,-2.17,2.17,12.26,12.45,0x918d85,ENAMEL,.12);
    for(let k=1;k<16;k++){
      const y=8+22.2*k/16;
      if(y<13.2){
        face(m,-8.94,-2.17,y-.024,y+.024,silver,ENAMEL,.047);
        face(m,2.17,7.85,y-.024,y+.024,silver,ENAMEL,.047)
      }else face(m,-8.94,7.85,y-.024,y+.024,silver,ENAMEL,.047)
    }
    for(let j=1;j<=8;j++){
      const u=-8.94+16.79*j/9;
      blade(m,u,.076,Math.abs(u)<2?13.23:9.17,29.86,.094,silver,ENAMEL)
    }
  }
  m.at()
}

export function engineeringCenters(m,b,lod){
  const start=m.tile.length,p=b[6][0],shape=ecbFootprint(p);
  const rim=[...p.slice(0,16),...shape.slice(-14)];
  elevations(m,rim,0,(a,i)=>{
    if(i>=1&&i<=6)return north(m,i,a,lod);
    if(i===7)return engineeringDrive(m,a,lod);
    if(i===9)return;
    const glass=i===10;
    if(glass)glazing(m,0,a,8,30.1,0,8,16,smoke);
    else face(m,0,a,8,cornice,buff,BUFF_BRICK);
    if(!lod&&i===8){
      blade(m,.152,.304,9.15,26.02,.137,precast);
      for(let y=10.37;y<cornice;y+=1.13)face(m,.304,a,y-.026,y+.026,shadow,0,.017)
    }
    if(!lod&&a>18&&!glass){
      const n=Math.round(a/7.4);
      for(let j=0;j<n;j++){
        const c=a*(j+.5)/n;
        glazing(m,c-1.69,c+1.69,12.4,23.84,.028,2,10,smoke);
        blade(m,c-1.72,.277,11.31,cornice,.145,precast)
      }
    }
  });
  m.flat([rim],cornice,0x777878,10,4);
  if(!lod)northEntry(m);
  eastEntry(m,lod);
  ecbRoof(m,!lod);
  steps(m,lod);
  if(lod===1)(m.street||=[]).push([start,m.tile.length]);
  m.at()
}

export function engineeringBridge(m,b,lod){
  const start=m.tile.length,p=b[6][0].slice();
  // Let the deck meet the host walls through their shallow window reveals.
  p[0]-=.24;p[2]+=.25;p[4]+=.25;p[6]-=.24;
  elevations(m,p,0,(a,i)=>{
    if(i===0||i===2)return;
    face(m,0,a,bridgeFloor,17.58,0x9da6ad,ENAMEL);
    glazing(m,0,a,17.58,20.42,0,9,1,smoke);
    face(m,0,a,20.42,bridgeTop,0xbac3ca,ENAMEL);
    if(lod)return;
    for(let j=0;j<=9;j++)blade(m,j*a/9,.081,bridgeFloor,bridgeTop,.096,silver,ENAMEL)
  });
  m.flat([p],bridgeTop,0x999b9a,10,4);
  const [x,z,X,Z,a,d,u,v]=p,h=bridgeFloor;
  m.quad([x,h,z],[X,h,Z],[a,h,d],[u,h,v],0x8a8a84,ENAMEL);
  if(lod===1)(m.street||=[]).push([start,m.tile.length]);
  m.at()
}
