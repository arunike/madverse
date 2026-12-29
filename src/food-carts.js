// Movable trailers in the tree / light strips of State Street's 700
// block. Representative fall lunch layout, see tests/food-carts.md.
import * as T from 'three';
import {libraryId} from './library-site.js';
import {cartArtwork} from './food-cart-print.js';

const sites=[
  // x, z, angle from east, body finish, accent, hitch (-1 left, 1 right, 0 rear), gable
  [100.95,221.25,-.585,0xbc2226,0xf2bb46,-1],
  [123.85,225.46,.067,0xffc820,0x211e22,0],
  [125.96,235.46,3.27,0xe96d25,0x3a2b2a,1],
  [143.45,225.43,-.214,0x78b53f,0xf6cf61,-1],
  [140.87,235.43,2.95,0x2593b6,0xc93624,-1,true],
  [155.60,236.01,3.33,0x493635,0xeae2c9,1],
  [164.15,235.38,3.51,0xd44934,0xfcd668,1],
  [172.89,225.94,.41,0x12805e,0xef432f,-1,true],
  [183.38,236.45,2.94,0xf3db9b,0xc82e22,-1,true]
];
const steel=0xbcc2c2,bright=0xe2e2db,tire=0x212024,dark=0x353835,iron=0x626564;
const coat=-2,metal=-3,print=-27,axle=.273,sides=[-1,1];

export function placeCarts(w,tiles){
  if(!w.buildings.some(b=>b[0]===libraryId))return;
  sites.forEach(([x,z,a,paint,accent,hitch,gable],i)=>{
    // The yellow cart serves over the short end. The others face
    // customers across a wheel arch, with their drawbar to one side.
    const length=i===1?1.094:i===6?1.038:1.158,width=i===0?.875:.912;
    const half=hitch?length:width,depth=hitch?width:length;
    const c=Math.cos(a),s=Math.sin(a);
    const local=(u,v)=>hitch?[-hitch*v,hitch*u]:[u,v];
    const point=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
    const support=([u,v])=>[u,v,w.altitude(...point(u,v))];
    const wheels=sides.map(j=>support(local(j*(width+.063),axle)));
    const jack=support(local(0,-length-.658));
    const y=(wheels[0][2]+wheels[1][2])*.5;
    const o={kind:'food-cart',x,z,a,y,half,depth,wheels,jack,i,hitch,gable,paint,accent};
    // Follow the body, sill and fenders. Leave the space to either
    // side of the tapering drawbar open for circulation.
    const lip=depth+.283;
    const body=[[-half,-depth],[half,-depth],[half,depth],
      [.83,lip],[-.83,lip],[-half,depth]].flatMap(([u,v])=>point(u,v));
    const polygon=[[-.46,-length+.02],[.46,-length+.02],[.36,-length-.44],
      [.085,-length-.86],[-.085,-length-.86],[-.36,-length-.44]]
      .flatMap(q=>point(...local(...q)));
    w.solid.extent({type:'furniture',rings:[body]},body,.65);
    w.solid.extent({type:'furniture',rings:[polygon]},polygon,.65);
    for(const [u,v] of wheels)w.circle(...point(u,v),.188,'furniture');
    tiles.insert(o,x,z)
  })
}
// The sheet is never allocated for distant silhouettes. Share it across
// all street batches, reducing it on phones and in Performance mode.
export function cartPrint(surface,small){
  if(typeof document==='undefined')return;
  const slot=surface.uniforms.cartPrint,width=small?256:512;
  if(slot.value?.image.width===width)return;
  slot.value?.dispose();
  slot.value=new T.CanvasTexture(cartArtwork(width));
  slot.value.anisotropy=4
}

// Local +Z at the service opening. Coordinates include a guard band in
// every cell so the lower mips of the next print don't bleed into a sign.
function decal(m,x,y,d,w,h,i,strip=false){
  const dx=i%3*170+8,dy=Math.floor(i/3)*256+(strip?190:8);
  const height=i>=9?240:strip?56:154;
  const u=x-w/2,v=y-h/2;
  m.quad([u,v,d],[u+w,v,d],[u+w,v+h,d],[u,v+h,d],0xffffff,print,
    154/512,height/1024,dx/512,1-(dy+height)/1024)
}

function chassis(m,o,lod){
  // Turn from the service counter to the axle. The two tyres and
  // levelling jack have independent contacts on the sloping pavement.
  const {x,y,z,a,hitch,half,depth,wheels,jack}=o;
  const width=hitch?depth:half,len=hitch?half:depth;
  m.at(x,y,z,a+hitch*Math.PI/2);
  const n=lod?8:16,hub=width+.155;
  for(const j of sides){
    const cy=wheels[j<0?0:1][2]-y+.272;
    const wheel=(u,v,r,s,color,k,mat,cap)=>m.tube([u*j,cy,axle],[v*j,cy,axle],r,s,color,k,mat,0,cap);
    wheel(width-.049,hub,.28,.28,tire,n,-4,true);
    if(lod===2)continue;
    wheel(hub-.006,hub+.016,.187,.174,bright,lod?7:12,metal,true);
    if(lod)continue;
    wheel(hub+.013,hub+.027,.123,.098,iron,10,metal,true);
    wheel(hub+.025,hub+.05,.051,.045,steel,8,metal,true);
    // Rolled lip and the exposed semicircular face of the mudguard.
    const edge=(i,d,r)=>[j*d,cy+r*Math.sin(i*Math.PI/10),axle+r*Math.cos(i*Math.PI/10)];
    for(let i=0;i<10;i++){
      const u=width-.006,v=hub+.031;
      const p=edge(i,v,.34),q=edge(i+1,v,.34),A=edge(i,u,.34),B=edge(i+1,u,.34);
      const e=edge(i,v,.311),f=edge(i+1,v,.311);
      if(j>0){
        m.quad(A,p,q,B,steel,metal);
        m.quad(p,e,f,q,bright,metal)
      }else{
        m.quad(B,q,p,A,steel,metal);
        m.quad(q,f,e,p,bright,metal)
      }
    }
  }
  if(lod===2)return;
  m.box(0,.311,0,width*1.86,.103,len*1.96,dark);
  const d=-len-.673,ground=jack[2]-y;
  m.box(0,.324,d,.108,.084,.36,iron,metal);
  for(const j of sides)m.tube([j*.511,.327,-len+.116],[j*.028,.327,d],.037,.037,dark,4);
  m.box(0,(ground+.486)/2,d+.015,.047,.506-ground,.047,steel,metal);
  if(lod===0){
    m.box(0,ground+.005,d+.015,.114,.026,.106,dark);
    m.box(-.041,.496,d+.015,.13,.019,.031,iron,metal);
    m.tube([-width,.249,axle],[width,.249,axle],.046,.046,iron,5);
    m.box(0,.376,-len-.204,.766,.059,.424,iron,metal);
    // Twin cylinders on a drawbar cradle, or the yellow trailer's
    // box with a louvered side. Keep the tip free for the coupler.
    if(!hitch){
      m.box(0,.641,-len-.216,.612,.478,.33,0x913933,coat);
      m.at(x,y,z,a+Math.PI);
      decal(m,0,.638,len+.386,.52,.337,11)
    }else for(const j of sides){
      const u=j*.18,v=-len-.215,ivory=0xd9d8cb;
      m.cyl(u,.603,v,.142,.395,ivory,9,.142,0,false);
      m.cyl(u,.835,v,.142,.069,ivory,9,.061,0,false);
      m.cyl(u,.899,v,.078,.081,steel,7,.078,metal);
      m.box(u,.944,v,.107,.027,.039,0x765349)
    }
  }
}

function roof(m,o,lod,top){
  const {half,depth,accent,gable,i}=o;
  const r=half+.036,f=depth+.037;
  if(gable){
    // The little juice carts have a standing seam gable running
    // lengthwise, seen against the flat-topped metal trailers.
    for(const j of sides){
      const a=[-r,top,j*f],b=[r,top,j*f],c=[-r,top+.34,0],d=[r,top+.34,0];
      if(j>0)m.quad(a,b,d,c,accent,coat);
      else m.quad(b,a,c,d,accent,coat);
      m.tri([j*half,top,j*f],[j*half,top,-j*f],[j*half,top+.34,0],o.paint,coat);
      if(!lod)for(let k=-3;k<=3;k++){
        const u=r*k*.25;
        m.tube([u,top+.351,0],[u,top+.011,j*f],.011,.011,accent,4)
      }
    }
  }else{
    m.box(0,top+.019,0,r*2,.047,f*2,steel,metal);
    if(lod===2)return;
    const u=i%2?-.331:.506;
    if(i===0||i===6)m.box(u,top+.114,-.24,.364,.166,.512,bright,metal);
    else {
      m.cyl(u,top+.137,-.201,.182,.228,steel,lod?6:10,.182,metal,false);
      m.cyl(u,top+.257,-.201,.228,.053,bright,lod?6:10,.234,metal)
    }
  }
  if(lod)return;
  for(const j of sides){
    // Edge channels and recessed marker lights.
    m.box(0,top-.025,j*f,r*2,.049,.014,gable?accent:bright,metal);
    for(const k of sides){
      m.box(j*(half-.017),(top+.353)/2,k*(depth+.006),.048,top-.353,.047,steel,metal);
      m.box(j*(half-.102),top-.105,k*(depth+.019),.078,.041,.031,0xc2271a,-5)
    }
    m.box(0,.368,j*(depth+.007),2*half+.012,.049,.025,steel,metal)
  }
}

function awning(m,o,lod,x,width,high){
  const {depth,paint,accent,i}=o;
  const open=i!==0&&i!==6;
  const lip=depth+(open?i===2?.673:.547:.193);
  const r=width/2+.062,h=high+.035,f=h-(open?.095:.017);
  const A=[x-r,h,depth],B=[x+r,h,depth],C=[x+r,f,lip],D=[x-r,f,lip];
  m.quad(D,C,B,A,steel,metal);
  if(!lod){
    // Matte underside, a bright rolled edge and the two gas struts.
    const lower=([u,v,d])=>[u,v-.029,d];
    m.quad(lower(A),lower(B),lower(C),lower(D),0xbfc2bf);
    for(const j of sides){
      const u=x+j*(r-.029);
      m.tube([u,h,depth],[u,f,lip],.019,.019,bright,4,metal);
      if(open)m.tube([u,h-.464,depth+.021],[u,f-.031,lip-.046],.013,.013,dark,5)
    }
  }
  const rise=i===2?.331:i===1?.243:.073;
  m.box(x,f+rise/2-.033,lip,width+.152,rise+.034,.046,open?accent:paint,coat);
  if(lod!==2&&rise>.2)decal(m,x,f+rise/2-.036,lip+.026,width+.119,rise-.019,i,true)
}

// Bulkheads have their own inward facing linings. A real recess behind
// the sliding sash reads at grazing angles and stays dark in direct sun.
function shell(m,o,lod,x,width,low,high,top){
  const {half:r,depth:d,paint,accent,i}=o;
  const l=x-width/2,t=x+width/2;
  const wall=(u,v,a,b)=>m.panel((u+v)/2,(a+b)/2,d,v-u,b-a,paint,coat);
  wall(-r,r,.36,low);wall(-r,r,high,top);
  wall(-r,l,low,high);wall(t,r,low,high);
  for(const j of sides){
    m.quad([j*r,.36,j*d],[j*r,.36,-j*d],[j*r,top,-j*d],[j*r,top,j*d],paint,coat);
  }
  m.quad([r,.36,-d],[-r,.36,-d],[-r,top,-d],[r,top,-d],paint,coat);
  if(lod===2){
    m.panel(x,(low+high)/2,d,width,high-low,dark);
    return
  }
  m.quad([-r,.36,-d],[r,.36,-d],[r,.36,d],[-r,.36,d],dark);
  const recess=d*.88;
  m.panel(0,(top+low)/2,-recess,r*2,top-low,0x474640);
  for(const j of sides){
    const u=j*(r-.037);
    m.quad([u,low,-j*d],[u,low,j*d],[u,top,j*d],[u,top,-j*d],0x525453);
  }
  m.quad([-r,top-.011,-d],[r,top-.011,-d],[r,top-.011,d],[-r,top-.011,d],0x8b8c85);
  m.quad([-r,low,d],[r,low,d],[r,low,-d],[-r,low,-d],0x545551);
  const sill=i===6?.207:.269;
  m.box(x,low-.021,d+sill/2-.084,width+.14,.046,sill+.168,steel,metal);
  m.box(x,high,d,width+.074,.057,.088,bright,metal);
  const frame=(u,w)=>m.box(u,(high+low)/2,d,w,high-low,.076,bright,metal);
  frame(l,.047);frame(t,.047);
  if(i!==1&&i!==2){
    decal(m,0,top-.156,d+.008,2*r-.133,.205,i,true)
  }
  if(i!==1&&i!==6){
    // A square vignette beside the wheel, with a separate ribbon
    // across the skirt. Don't stretch a round fruit over the axle.
    const j=o.hitch,u=j*(r-.413);
    const accent=i===0?0xeabd6a:o.accent;
    m.panel(0,.739,d+.006,2*r-.143,.669,accent,coat);
    decal(m,-j*.328,.858,d+.009,2*r-.811,.176,i,true);
    decal(m,u,.739,d+.012,.651,.651,i)
  }
  if(lod)return;
  // Small bevel catches sunlight from above the stainless counter.
  m.box(x,low+.006,d+sill-.011,width+.15,.014,.023,bright,metal);
  for(const j of sides){
    const u=x+j*(width*.5-.03);
    m.tube([u,low-.239,d+.007],[u,low-.047,d+sill-.028],.014,.014,steel,4,metal);
  }
  // Marker slip on the fixed side of the frame.
  if(r-t>.305){
    m.box((r+t)/2,1.61,d+.021,.302,.477,.04,iron,metal);
    decal(m,(r+t)/2,1.61,d+.044,.268,.438,9+(i%2))
  }
  // Back counter, splash guard, upper cabinets and stacked tubs.
  m.box(0,low+.103,-recess+.161,2*r-.105,.186,.317,iron,metal);
  m.box(0,high-.088,-recess+.153,2*r-.113,.289,.318,0x76776c,metal);
  for(const j of sides)m.panel(j*r*.547,high-.18,-recess+.316,.218,.026,dark);
  for(let k=0;k<4;k++){
    const u=(k-1.5)*.286;
    m.box(u,low+.263,-recess+.199,.247,.159,.202,k%2?bright:steel);
    m.box(u,low+.347,-recess+.199,.264,.022,.223,dark)
  }
  m.box(-r*.79,1.399,.114,.251,.54,.363,0x414346);
  m.box(-r*.79,1.661,.114,.281,.047,.384,steel,metal);
  const cans=[0xb62d25,0x29854a,0x367199,0xecc76f,0x9e2b28,0xccd4ba,0x247259];
  for(let k=0;k<(i===0?7:i===2?4:3);k++){
    const u=t-.107-k*.078,v=d+.107;
    m.cyl(u,low+.067,v,.032,.126,cans[(k+i)%7],7,.032,coat,false);
    m.cyl(u,low+.131,v,.032,.009,bright,7,.031,metal);
    m.panel(u,low+.07,v+.033,.043,.029,0xe7e3d4)
  }
  const bottles=[0xeaa62b,0xbc3027,0xf1e2ce];
  for(let i=0;i<3;i++){
    const u=l+.115+i*.085,v=d+.047;
    m.cyl(u,low+.095,v,.036,.181,bottles[i],7,.034,0,false);
    m.cyl(u,low+.207,v,.034,.046,bottles[i],7,.009)
  }
  const dispenser=l+(i===6?.423:.736);
  m.box(dispenser,low+.072,d+.062,.145,.135,.147,bright,metal);
  m.box(dispenser,low+.093,d+.141,.113,.026,.016,dark)
}

function slidingGlass(m,o,panes,x,width,low,high){
  const {x:X,y,z,a,depth:d,i}=o;
  panes.at(X,y,z,a);
  const left=x-width/2;
  const front=(u,v,w,h)=>panes.panel(u,v,d-.012,w,h);
  if(i===0||i===6){
    const v=low+(high-low)*.419;
    m.box(x,v,d,width,.039,.056,steel,metal);
    m.box(x,(v+high)/2,d,.034,high-v,.055,steel,metal);
    front(x,(v+high)/2,width,high-v);
    decal(m,x-width*.274,(v+high)/2,d+.017,.241,.372,9)
  }else{
    const w=width*(i===1?.298:.367),u=left+w,v=(high+low)/2;
    m.box(u,v,d,.034,high-low,.049,steel,metal);
    front(left+w/2,v,w,high-low);
    m.box(u+.025,v,d+.018,.027,.164,.036,dark);
    if(i%3===1)decal(m,left+w/2,high-.237,d+.011,.207,.312,9)
  }
}

function ends(m,o,lod,top){
  const {x,y,z,a,half,depth,hitch,paint,i}=o;
  // Serve the passing walker. The crew door faces away from the queue.
  m.at(x,y,z,a+Math.PI);
  // In this frame the axle is at +hitch * .273. Keep the lower
  // hinge clear of its fender. The short cart has a service panel
  // above the generator instead.
  const u=-hitch*.596,bottom=hitch?.397:.955;
  m.panel(0,.496,depth+.007,half*2,.214,steel,metal);
  m.panel(u,(2.31+bottom)/2,depth+.017,.746,2.31-bottom,iron,metal);
  m.panel(u,(2.31+bottom)/2,depth+.022,.704,2.26-bottom,paint,coat);
  m.panel(u,1.84,depth+.026,.486,.437,dark);
  m.panel(u,1.84,depth+.029,.412,.364,0x435157,-1);
  if(!lod){
    m.box(u+.223,1.223,depth+.058,.111,.031,.083,steel,metal);
    for(const h of [bottom+.166,1.994])m.box(u-.364,h,depth+.044,.071,.092,.047,steel,metal);
    for(const j of sides){
      m.box(j*(half-.21),.493,depth+.022,.117,.067,.03,0xe32623,-5)
    }
  }
  if(hitch)decal(m,.484*hitch,1.727,depth+.021,.552,.492,11);
  for(const j of sides){
    m.at(x,y,z,a-j*Math.PI/2);
    m.panel(0,.46,half+.006,2*depth,.179,steel,metal);
    const simple=i===1&&j===-1;
    if(simple){
      m.panel(.335,1.527,half+.012,.496,.759,steel,metal);
      decal(m,.335,1.527,half+.015,.448,.722,9)
    }else{
      const size=i===0?1.349:1.164;
      decal(m,0,1.58,half+.009,size,size,i);
      decal(m,0,top-.134,half+.012,depth*1.894,.168,i,true)
    }
    if(!lod){
      m.box(-depth+.155,top-.219,half+.039,.198,.127,.087,bright,metal);
      decal(m,-depth+.155,top-.22,half+.084,.172,.082,11);
      m.box(depth-.147,.486,half+.027,.104,.051,.044,0xc22619,-5);
      if(j!==hitch&&i%2===0){
        m.box(-.327,.843,half+.027,.447,.263,.049,0x595959,metal);
        decal(m,-.327,.843,half+.054,.414,.231,11)
      }
    }
  }
}

export function foodCart(m,o,lod,panes){
  const {x,y,z,a,i,gable}=o;
  const low=i===6?1.208:1.104;
  const high=i===6?2.011:i===0?2.123:2.174;
  const top=gable?2.495:i===0?2.64:i===1?2.62:2.56;
  const width=i===6?1.079:i===1?1.39:i===5?1.684:1.558;
  const center=i===1?.067:i===6?-.151:i===0?-.114:-.052;
  m.at(x,y,z,a);shell(m,o,lod,center,width,low,high,top);
  roof(m,o,lod,top);awning(m,o,lod,center,width,high);
  if(lod!==2){
    slidingGlass(m,o,panes,center,width,low,high);
    ends(m,o,lod,top)
  }
  chassis(m,o,lod);
  m.at(x,y,z,a)
}
