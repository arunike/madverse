// October 2025, Linden Drive. The Dairy Store has a pair of glass leaves
// with round decals, a lit shop panel and a two-sided round street sign.
import {ENAMEL,GLASS,capitals} from './landmark-surfaces.js';
import {doors,face,glazing,recess} from './landmark-corridor-kit.js';
import {entrance} from './street-kit.js';
import {shrubs} from './landmark-planting.js';
import {dairyX,flights} from './babcock-steps.js';

const scarlet=0xad182a,red=0x842338,milk=0xfff6df,metal=0xc7c8c3;
const glass=0xb7c6d0;

function disk(m,x,y,z,r,tint,n=24){
  const p=i=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z];
  for(let i=1;i<n-1;i++)m.tri(p(0),p(i),p(i+1),tint)
}

// Original type layout. Concentric rims are a pale enamel ring over red.
function roundel(m,x,y,z,r,sign=false){
  const n=sign?28:14;
  disk(m,x,y,z,r,milk,n);
  disk(m,x,y,z+.004,r*.915,sign?scarlet:red,n);
  capitals(m,'BABCOCK',x,y+r*.13,z+.009,r*1.688,r*.36,milk);
  capitals(m,'DAIRY',x,y-r*.28,z+.009,r*1.121,r*.233,milk);
  if(sign)for(const a of [-1,1])m.panel(x,y+a*r*.531,z+.011,r*.97,.018,milk)
}

export function dairyEntry(m,b,len,lod){
  const {top}=flights[1],floor=top-b[3],c=len*.5+.01,l=c-1.957,r=c+1.957;
  const head=floor+2.977,brick=0xf3d4c9,d=lod?0:-.092;
  face(m,0,l,-1,head,brick,7);
  face(m,r,len,-1,head,brick,7);
  face(m,l,r,-1,floor,0x8c8375);
  recess(m,l,r,floor,head,-d,0xcdaf9a,7);
  glazing(m,l,r,floor,head,d,4,2,glass);
  const door=c-.731;
  doors(m,door,floor,d+.022,1,metal,0xb5c5d0);
  entrance(m,'Babcock Dairy Store',door,floor,d+.099);
  if(lod)return head;
  // A dark transom, silver side-light with a red OPEN panel and a
  // separate menu placard. Use the shared lettering mask in shade.
  for(const x of [l,door+1.05,r])
    m.box(x,floor+1.468,.029,.08,2.936,.186,metal,ENAMEL);
  for(const y of [floor+.068,floor+2.412,head-.05])
    m.box(c,y,.023,r-l,.099,.189,metal,ENAMEL);
  m.panel(c,floor+2.675,.132,r-l-.06,.438,0x272425,ENAMEL);
  capitals(m,'DAIRY STORE',c,floor+2.69,.142,2.18,.23,0xfff2db);
  for(const s of [-1,1])roundel(m,door+s*.481,floor+1.519,.038,.251);
  const x=c+1.126;
  m.panel(x,floor+1.98,.027,.862,.369,0x12111b);
  capitals(m,'OPEN',x,floor+1.991,.036,.762,.212,[1.65,.126,.224]);
  m.panel(x,floor+1.214,.026,.597,.739,0xebdfc8);
  m.panel(x,floor+1.469,.033,.539,.194,scarlet);
  capitals(m,'MENU',x,floor+1.471,.041,.433,.1,milk);
  for(const [i,name] of ['ICE CREAM','CHEESE','DELI','MILK'].entries())
    capitals(m,name,x,floor+1.282-i*.104,.041,.491,.06,0x442b23);
  return head
}

export function dairySite(m,w,lod){
  if(lod===2)return;
  // The real sign faces along the sidewalk. Rotate it slightly toward
  // Linden so its edge and steel post read from the opposite curb.
  const X=dairyX-3.585,Z=214.39,Y=7.176;
  m.at(X,Y,Z,1.32);
  m.box(0,-.805,0,.141,1.569,.146,0x898b8d,ENAMEL);
  const r=.488;
  m.tube([0,0,-.089],[0,0,.089],r,r,scarlet,lod?10:28,ENAMEL,0,lod>0);
  if(!lod)for(const a of [1.32,1.32+Math.PI]){
    m.at(X,Y,Z,a);
    roundel(m,0,0,.09,r*.963,true)
  }
  m.at(dairyX,0,0,Math.PI);
  // Raised border and rose garden west of the stair; leave the full
  // mapped sidewalk and the landing clear of planting and stone.
  m.box(9.57,5.54,-213.867,13.863,.86,.297,0x948779,0,0,true);
  m.box(9.57,5.986,-213.867,13.901,.082,.337,0xbbb1a2,0,0,true);
  shrubs(m,w,9.12,-215.479,12.28,lod?7:16,.918,41);
  shrubs(m,w,5.21,-220.741,4.38,lod?3:6,1.165,807);
  if(lod)return;
  for(const x of [-2.085,2.085])shrubs(m,w,x,-223.53,.228,2,.524,521,7.87)
}
