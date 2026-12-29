// 330 State. The studio's photos show a stained-glass lamp, books, vintage
// furniture and necklace displays. Their spacing, colours and sizes are estimates.
// https://metricforreststudio.com/pages/contact
import {casework} from './street-displays.js';
import {shade} from './mesh.js';
import {BRONZE,MILK_GLASS,OAK} from './landmark-surfaces.js';

const brass=0xe1ad54,walnut=0x754632,ivory=0xffefcc;

function dresser(m,x,y,w,h){
  casework(m,x,y,-.237,w,h-.047,.264,walnut);
  casework(m,x,y+h-.047,-.218,w+.045,.047,.312,0xc58b53);
  const n=Math.ceil(w/.81);
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5);
    m.panel(u,y+h*.445,-.094,w/n-.047,h-.133,0xad6845,OAK);
    m.panel(u,y+h*.58,-.081,.106,.029,brass,BRONZE)
  }
}

function glassLamp(m,x,y){
  m.cyl(x,y+.036,-.23,.135,.072,0x85512f,7,.051,BRONZE,false);
  m.cyl(x,y+.292,-.23,.027,.445,brass,5,.015,BRONZE,false);
  // Front half of a bell shade. The flared skirt and cap catch the light
  // separately, with a ruby or amber inset between each pair of ribs.
  const point=(i,r,h)=>[x-r*Math.cos(i*Math.PI/6),y+h,-.242+r*.54*Math.sin(i*Math.PI/6)];
  for(let i=0;i<6;i++){
    const a=point(i,.32,.418),b=point(i+1,.32,.418);
    const c=point(i+1,.232,.592),d=point(i,.232,.592);
    m.quad(a,b,c,d,i%2?0x167c73:0x1b504a);
    m.quad(d,c,point(i+1,.066,.712),point(i,.066,.712),i%2?0xffb13e:ivory,MILK_GLASS);
    m.tri([a[0],a[1]+.008,a[2]+.008],[b[0],b[1]+.008,b[2]+.008],
      point(i+.5,.279,.552),i%2?0xd93620:0xfad15f,MILK_GLASS)
  }
  m.cyl(x,y+.716,-.242,.067,.052,brass,6,.021,BRONZE)
}

// Sloped velvet bust with a fine gold chain and a faceted drop.
function necklace(m,x,y,h,cloth,gem){
  casework(m,x,y,-.206,.305,.046,.226,walnut);
  const l=[x-.182,y+h*.71,-.182],r=[x+.182,y+h*.71,-.182];
  m.quad([x-.103,y+.046,-.107],[x+.103,y+.046,-.107],r,l,cloth);
  m.quad(l,r,[x+.066,y+h,-.235],[x-.066,y+h,-.235],cloth);
  m.quad([x-.066,y+h,-.235],[x+.066,y+h,-.235],[x+.066,y+h,-.3],[x-.066,y+h,-.3],cloth);
  const v=y+h*.39;
  for(const s of [-1,1]){
    const back=[x+s*.103,y+.046,-.3],front=[x+s*.103,y+.046,-.107];
    const shoulder=s<0?l:r,rear=[x+.182*s,y+h*.71,-.3];
    const neck=[x+.066*s,y+h,-.235],edge=[x+.066*s,y+h,-.3];
    if(s<0){
      m.quad(back,front,shoulder,rear,shade(cloth,.69));
      m.quad(rear,shoulder,neck,edge,shade(cloth,.81))
    }else{
      m.quad(front,back,rear,shoulder,shade(cloth,.69));
      m.quad(shoulder,rear,edge,neck,shade(cloth,.81))
    }
    const u=x+s*.097,a=x+s*.076;
    m.quad([a,v+.085,-.126],[a+.013,v+.085,-.126],[u+.013,y+h*.78,-.184],[u,y+h*.78,-.184],brass);
    m.quad([x,v,-.114],[x+.013,v,-.114],[a+.013,v+.085,-.126],[a,v+.085,-.126],brass)
  }
  const a=[x-.039,v-.012,-.089],b=[x+.039,v-.012,-.089];
  m.tri(a,b,[x,v+.031,-.107],ivory);
  m.tri(b,a,[x,v-.083,-.108],gem)
}

export function metricWindow(m,c,y,w,side){
  if(side<0){
    dresser(m,c,y,w*.88,.339);
    // Keep the journals below the painted name on this pane.
    const covers=[0xc5594e,0x36837c,0xffcb76,0x416b8e,0xe5d7a5,0x99526a,0x5e9985];
    for(let i=0;i<covers.length;i++){
      const u=c-w*.136+(i-3)*.115,h=.303+i%3*.057;
      casework(m,u,y+.339,-.212,.111,h,.25,covers[i],0);
      m.panel(u,y+.339+h*.74,-.076,.091,.033,ivory);
      m.panel(u,y+.39,-.076,.108,.022,brass)
    }
    for(let i=0;i<4;i++){
      const x=c+w*.233+(i%2)*.027,t=y+.339+i*.067;
      casework(m,x,t,-.205,.398-i*.024,.067,.245,[0x297585,0xdc854d,0xffdd8b,0x873b43][i],0);
      m.panel(x,t+.034,-.073,.176,.016,ivory)
    }
    return
  }
  dresser(m,c-w*.25,y,w*.406,.512);
  necklace(m,c-w*.343,y+.512,.486,0xe6bf87,0x034e55);
  necklace(m,c-w*.161,y+.512,.693,0x24585a,0xe25541);
  dresser(m,c+w*.25,y,w*.406,.633);
  necklace(m,c+w*.134,y+.633,.55,0x92384f,0x4bdcc2);
  glassLamp(m,c+w*.331,y+.633)
}

// Ru Yi, 334 State. The outer panes have illustrated food posters with
// yellow bands. The bowl designs and the positions of the tables are estimates.
// https://api.panoramax.xyz/#focus=pic&pic=dee42cad-3b2d-4a8a-b1b8-c633aaa82559
function poster(m,x,y,s){
  const yellow=0xffcb2f,ink=0x54282a;
  m.panel(x,y,-.121,.92,1.09,s<0?0xffefd0:0xe3f4d9);
  m.panel(x,y+.451,-.11,.92,.154,yellow);
  m.panel(x,y-.476,-.11,.92,.104,yellow);
  // A tapered foot, flared bowl and two foreshortened ellipses at the rim.
  m.panel(x,y-.308,-.104,.259,.046,ink);
  m.quad([x-.156,y-.303,-.097],[x+.156,y-.303,-.097],
    [x+.359,y-.051,-.097],[x-.359,y-.051,-.097],s<0?0xd93623:0x19817e);
  for(const [a,b,z,color] of [[.365,.122,-.084,ivory],[.317,.092,-.075,s<0?0xaa4b18:0xdd9036]]){
    for(let i=0;i<5;i++){
      const p=i*Math.PI/5,q=(i+1)*Math.PI/5;
      const u=x-a*Math.cos(p),v=x-a*Math.cos(q),t=y-.042;
      const l=t-b*Math.sin(p),r=t-b*Math.sin(q);
      if(i===0)m.tri([u,t,z],[v,r,z],[v,t+b*Math.sin(q),z],color);
      else if(i===4)m.tri([u,l,z],[v,t,z],[u,t+b*Math.sin(p),z],color);
      else m.quad([u,l,z],[v,r,z],[v,t+b*Math.sin(q),z],[u,t+b*Math.sin(p),z],color)
    }
  }
  for(const a of [-.064,0,.064])
    m.panel(x+a,y+.093,-.064,.023,.29,0xffdc73);
  for(const d of [0,.045]){
    const a=x+.1*s-.226,b=a+.452,t=y+.233+d;
    m.quad([a,t-.047*s,-.053],[b,t+.047*s,-.053],[b,t+.047*s+.023,-.053],[a,t-.047*s+.023,-.053],ink)
  }
  for(let i=0;i<(s<0?5:3);i++)
    m.panel(x+(i-2)*.104,y-.037-i%2*.047,-.048,.079,.045,i%2?0x4f963a:0xffc65b);
  if(s>0){
    m.panel(x+.154,y-.037,-.044,.148,.08,ivory);
    m.panel(x+.154,y-.037,-.038,.067,.057,0xfcb61c)
  }
}

export function noodleWindow(m,c,y,w){
  m.panel(c,y+1.615,-.374,w,.044,walnut);
  for(const s of [-1,1]){
    poster(m,c+s*w/3,y+.903,s);
    const p=c+s*w*.128,x=c+s*w*.146;
    m.quad([p-.009,y+1.458,-.27],[p+.009,y+1.458,-.27],[p+.009,y+1.615,-.374],[p-.009,y+1.615,-.374],0x41332e);
    m.cyl(p,y+1.405,-.27,.119,.118,brass,7,.041,BRONZE,false);
    m.cyl(p,y+1.318,-.27,.065,.058,ivory,5,.091,MILK_GLASS);
    casework(m,x,y,-.288,.098,.264,.111,walnut);
    casework(m,x,y+.264,-.243,1.096,.058,.28,0xdda063);
    for(const a of [-1,1]){
      const u=x+a*.398;
      for(const d of [-.135,.135])m.panel(u+d,y+.186,-.076,.036,.372,walnut);
      casework(m,u,y+.358,-.078,.339,.132,.055,0xc68249)
    }
    // A chili jar and chopsticks in a ceramic cup.
    const jars=x-s*.116;
    m.cyl(jars-.084,y+.387,-.192,.052,.13,0xc0371a,5,.052,0,false);
    m.cyl(jars-.084,y+.469,-.192,.056,.034,brass,5,.056,BRONZE,false);
    m.cyl(jars+.065,y+.392,-.208,.047,.14,ivory,5,.058,0,false);
    for(let i=-1;i<=1;i++){
      const u=jars+.059+i*.021;
      m.quad([u,y+.456,-.22],[u+.013,y+.456,-.22],[u+.013+i*.028,y+.608,-.22],[u+i*.028,y+.608,-.22],0xdb9e55)
    }
  }
}
