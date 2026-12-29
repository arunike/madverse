// Two different folded shells. The rehearsal room has a glazed corner,
// the recital hall a continuous strip of glass under an oversailing eave.
import {CUT_STONE,GLASS,LOUVRES,IRON_SASH,ENAMEL,OAK} from './landmark-surfaces.js';
import {musicFrame,recital,rehearsal,walls} from './hamel-roof.js';
import {face,belt,blade,glazing,shelf} from './landmark-corridor-kit.js';

const buff=0xead4b3,rib=0xc6ab8f,frame=0x372f28;
const glass=[1.064,1.045,1.01];
const valley=15.16,ridge=16.45;
function turn(m,x,z,X,Z){
  musicFrame(m,x,z,Math.atan2(Z-z,X-x));
  return Math.hypot(X-x,Z-z)
}

// Coordinates go left-to-right as seen from the street. The creases drift
// across each bay between sill and head. Narrow, ribbed returns and smooth
// faces then trade places in the sun as they do in the photographs.
function folded(m,a,b,count,y,reverse=false,front=false){
  const w=turn(m,...a,...b),far=m.buildingLod===2;
  const h=w/count;
  if(far&&(!front||y>8)||m.buildingLod&&y>14&&!front){face(m,0,w,y,15.67,buff);return}
  if(!m.buildingLod&&front&&a[0]>36){
    for(let i=0;i<count;i++){
      // Two short creases put a second dark facet between ridges. Neither
      // edge stays vertical. The lower return is wider than the upper.
      const x=h*i;
      const foot=[[0,0],[.18,.453],[.34,0],[.678,.382],[1,0]];
      const head=[[0,0],[.402,.457],[.812,0],[.91,.218],[1,0]];
      const bottom=foot.map(([u,z])=>[x+h*u,y,z]);
      const top=head.map(([u,z],j)=>[x+h*u,j===1?ridge:valley,z]);
      for(let k=0;k<4;k++){
        const l=top[k],r=top[k+1];
        m.quad(bottom[k],bottom[k+1],r,l,k%2?buff:rib,k%2?CUT_STONE:LOUVRES);
        const E=p=>[p[0],p[1]-.084,p[2]+.012];
        m.quad(E(l),E(r),r,l,0xbfa688,ENAMEL)
      }
      const crest=[x+h*.402,ridge,0];
      m.tri(top[0],top[1],crest,0xb9a484);m.tri(top[1],top[2],crest,0xb9a484)
    }
    return
  }
  for(let i=0;i<count;i++){
    const x=h*i,l=x+h*.5,r=x+h;
    const foot=l+h*(reverse?.202:-.202);
    const d=reverse?.333:.457;
    const c=[foot,y,reverse?.239:d],p=[l,ridge,d],L=[x,valley,0],R=[r,valley,0];
    // One grid on each plane: smooth limestone on one half, fine
    // horizontal shadow lines cast into the other.
    m.quad([x,y,0],c,p,L,reverse?buff:rib,reverse?CUT_STONE:LOUVRES);
    m.quad(c,[r,y,0],R,p,reverse?rib:buff,reverse?LOUVRES:CUT_STONE);
    const q=[l,ridge,0];
    if(a[0]<36&&!far)m.tri(L,R,q,0xb6a48b);
    if(m.buildingLod)continue;
    m.tri(L,p,q,0xb9a484);m.tri(p,R,q,0xb9a484);
    for(const [u,v] of [[L,p],[p,R]]){
      const G=([x,y,z],t)=>[x,y+t,z+.012];
      m.quad(G(u,-.086),G(v,-.086),G(v,0),G(u,0),0xbfa688,ENAMEL)
    }
    if(y>9&&y<12)m.tri([x,y,0],[r,y,0],c,0x7b664e)
  }
}

function corner(m,width){
  const top=11.06;
  face(m,0,width,3.9,5.66,0x514841,CUT_STONE);
  glazing(m,0,width,5.66,top,0,3,6,glass,m.buildingLod?IRON_SASH:GLASS);
  if(m.buildingLod)return;
  for(const u of [0,width*.348,width*.666,width])
    blade(m,u,.067,5.61,top,.076,frame,ENAMEL);
  for(const y of [5.73,6.31,7.75,8.37,9.15,10.53,11.01])
    belt(m,0,width,y-.034,y+.034,.146,frame,ENAMEL)
}

export function rehearsalRoom(m){
  // Two high bays stop on glass at the SW corner. The matching ceiling
  // wedges under the folded panels are visible looking up the passage.
  const x=-3.12,z=57.48,u=1.25,v=53.01;
  folded(m,[x,z],[u,z],2,11.06,false,true);
  musicFrame(m,x,z);corner(m,u-x);
  folded(m,[u,z],[6.46,z],2,3.6,true,true);
  folded(m,[6.46,z],[14.57,z],3,8.49,false,true);
  folded(m,[x,35],[x,v],8,3.2,true);
  folded(m,[x,v],[x,z],2,11.06,true);
  musicFrame(m,x,v,Math.PI*.5);corner(m,z-v);
  folded(m,[10.81,35],[x,35],6,14.35,true);
  folded(m,[14.57,z],[10.81,35],8,14.23);
  musicFrame(m);
  // The opening over the walk under the low west vestibule ends on
  // the room itself. Only the first short stretch is exposed at grade.
  m.quad([-.18,2.96,35],[-3.12,2.96,35],[-3.12,14.35,35],[-.18,14.35,35],buff,CUT_STONE);
  m.flat([rehearsal],15.38,0x515252,10);
  if(m.buildingLod!==2)walls(m,rehearsal,15.13,15.53,0x92846f,ENAMEL)
}

export function recitalHall(m){
  const nw=[37.62,31.8],ne=[54.95,31.8],se=[56.47,58.91],sw=[37.08,58.91];
  folded(m,[42.64,58.91],se,5,3.4,false,true);
  folded(m,sw,[42.64,58.91],2,14.1,false,true);
  folded(m,se,ne,10,2.66);
  folded(m,ne,nw,7,14.15,true);
  folded(m,nw,sw,10,14.12,true);
  musicFrame(m);
  m.quad([54.95,3,31.8],[51.84,3,31.8],[51.84,15.24,31.8],[54.95,15.24,31.8],rib,LOUVRES);
  const edge=[37.82,31.855,54.8,31.855,56.445,58.854,37.24,58.854];
  const shadow=0x28292c;
  for(let i=0,j=6;i<8;j=i,i+=2){
    const d=turn(m,edge[i],edge[i+1],edge[j],edge[j+1]),n=i===2||i===6?14:20;
    glazing(m,0,d,15.055,18.05,0,n,1,glass,IRON_SASH);
    if(!m.buildingLod){
      face(m,0,d,17.33,18.04,shadow,ENAMEL,.01);
      for(let k=0;k<=n;k++)face(m,d*k/n-.033,d*k/n+.033,15.11,18.04,frame,ENAMEL,.044)
    }
  }
  musicFrame(m);
  m.flat([recital],18.43,0x4c5050,10);
  walls(m,recital,18.02,18.43,0xb9ad96,ENAMEL);
  const p=i=>[recital[i],18.02,recital[i+1]];
  m.quad(p(0),p(2),p(4),p(6),0xbd8a55,OAK,7,3);
  // Return under the saw teeth and a fine silver seam on the eave.
  m.quad([37.06,15.15,59],[56.6,15.15,59],[55,15.15,31.78],[37.6,15.15,31.78],shadow);
  if(m.buildingLod)return;
  walls(m,[37.57,31.64,55.65,31.64,57.78,59.59,35.54,59.59],18.2,18.247,0x665f55);
  for(const x of [37.1,42.5,47.9,53.3,56.8])
    shelf(m,x-.047,x+.047,18.008,59.22,59.31,shadow,false)
}
