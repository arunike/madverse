// Shallow window dressing for State Street. All coordinates are local to
// the shop wall. The glass remains at the back of the display recess,
// which keeps view-dependent reflections visible behind the merchandise.
import {BRONZE,ENAMEL,OAK,MILK_GLASS,capitals} from './landmark-surfaces.js';
import {shade} from './mesh.js';
import {belt} from './landmark-corridor-kit.js';

const bone=0xeee5cd,oak=0xae794a,ink=0x262426,brass=0xc39a61;
const covers=[0x366c85,0xc9894b,0xe7dcb8,0x352652,0x8ba699,0xce4443,0xe6ab50,0x432126,0x376564];
const scarves=[0x9f2924,0x4b5f70,0x137378,0xe9b85f,0xb14b75,0x762c43,0x467787];
const tops=[0x26262b,0x50545b,0xa03631,0x3a342d,0xd8d2c7,0x6f411e];

// The sides and top provide the parallax. The case is seen from in
// front or above, so omit its concealed underside and back.
export function casework(m,x,y,z,w,h,depth,tint,mat=OAK){
  const f=z+depth/2,b=z-depth/2,l=x-w/2,r=x+w/2;
  m.panel(x,y+h/2,f,w,h,tint,mat);
  for(const [u,a,c] of [[l,b,f],[r,f,b]])
    m.quad([u,y,a],[u,y,c],[u,y+h,c],[u,y+h,a],shade(tint,.72),mat);
  m.quad([l,y+h,f],[r,y+h,f],[r,y+h,b],[l,y+h,b],shade(tint,1.08),mat)
}

// The jackets sit on two steps. Vary the paper stock, printed bands and
// center labels. One partially pulled record per row exposes a black disc.
function records(m,c,y,w,side){
  w=Math.min(2.31,w-.29);
  const count=Math.floor((w-.18)/.339),step=(w-.14)/count;
  casework(m,c,y,-.25,w,.29,.277,0x674936);
  for(let j=0;j<2;j++){
    const toe=y+.325+.452*j,z=-.166-.139*j;
    belt(m,c-w/2,c+w/2,toe-.062,toe,z+.031,oak,OAK,-.39);
    for(let i=0;i<count;i++){
      const k=i+j*5+side*3,x=c+(i-(count-1)/2)*step;
      const tone=covers[k%covers.length],mark=k%3===0?ink:bone;
      m.panel(x,toe+.158,z,.314,.315,tone);
      const loose=i===(j+side*2+1)%count;
      if(loose||k%3===2){
        const cy=toe+(loose?.272:.156),a=loose?-.026:.025;
        m.tube([x,cy,z+a-.014],[x,cy,z+a],.132,.132,loose?ink:mark,12,0,0,true);
        m.panel(x,cy,z+a+.004,.068,.063,loose?0xcc633c:tone)
      }else{
        m.panel(x,toe+.165,z+.012,k%2?.087:.211,k%3?.216:.144,covers[(k+4)%covers.length]);
        m.panel(x,toe+.149,z+.018,.062,.139,mark)
      }
      m.panel(x,toe+.272,z+.021,.189-k%4*.018,.019,mark)
    }
    m.panel(c,toe+.024,z+.044,w,.04,0x73513a,OAK)
  }
  // B-Side's two adjacent windows share one shop name.
  if(!side){
    m.panel(c,y+1.604,-.32,w-.09,.386,ink,ENAMEL);
    capitals(m,'B SIDE RECORDS',c,y+1.604,-.302,w-.32,.178,bone)
  }
}

// Two frame shapes and a brow, bridge and temple return. The white
// backing is recessed so it catches a shadow under each shallow shelf.
function eyewear(m,c,y,w,side){
  const width=Math.min(w-.62,2.65);
  const x=c+(side?-.246:.246),pitch=width/4;
  casework(m,x,y,-.31,width,.282,.179,0xa69b89);
  m.panel(x,y+.96,-.357,width,1.78,0xe5e4da,ENAMEL);
  capitals(m,'SEE',x,y+1.625,-.326,.72,.225,ink);
  for(let j=0;j<4;j++){
    const h=y+.388+j*.279;
    belt(m,x-width/2,x+width/2,h-.031,h,-.181,0xd4cfc1,ENAMEL,-.35);
    for(let i=0;i<4;i++){
      const p=x+(i-1.5)*pitch+.056,style=i+side*2+j*3;
      const color=[ink,0x9e5330,0x543843,0x262f39,0x74342c][style%5];
      m.panel(p,h+.035,-.243,.016,.07,brass,BRONZE);
      m.panel(p,h+.084,-.212,.031,.007,color);
      for(const sign of [-1,1]){
        const a=p+.038*sign,b=a+.033*sign,t=h+.078;
        // Lenses are 53 to 60 mm across.
        const v=style%3?.022:.028;
        m.quad([a-.021,t-v,-.214],[a+.021,t-v,-.214],[a+.031,t+v,-.214],[a-.031,t+v,-.214],color);
        m.panel(a,t+.005,-.207,.042,.029,style%2?0x65747a:0xb0bac0);
        m.quad([b,t+.012,-.202],[b,t+.014,-.298],[b,t+.021,-.298],[b,t+.021,-.202],color)
      }
    }
  }
}

// Street-side rack and the top of a stack of folded garments. Darker
// collar and hem, two offset sleeves and a fold in each front.
function clothes(m,c,y,w,color,long,variation){
  const span=Math.min(w-.44,long?2.46:2.67);
  const count=long?4:5,step=span/count;
  casework(m,c,y,-.237,span+.16,.215,.29,0x664734);
  const h=y+1.799;
  for(const s of [-1,1])m.box(c+s*(span+.031)/2,y+1,-.259,.026,1.653,.032,brass,BRONZE);
  m.box(c,h,-.259,span+.09,.035,.041,brass,BRONZE);
  for(let i=0;i<count;i++){
    const x=c+(i-(count-1)/2)*step,d=-.275+(i%2)*.057;
    const fabric=color[(i+variation)%color.length],b=h-(long?1.44:.992)+i%3*.047;
    const u=h-.237,s=long?.153:.184;
    m.panel(x,h-.085,d,.016,.184,brass);
    m.quad([x-.221,b,d],[x+.221,b,d],[x+s,u,d],[x-s,u,d],fabric);
    m.quad([x-.268,u-.137,d+.021],[x+.268,u-.137,d+.021],[x+s,u+.073,d+.021],[x-s,u+.073,d+.021],fabric);
    m.tri([x-.061,u+.081,d+.033],[x,u-.038,d+.033],[x+.061,u+.081,d+.033],shade(fabric,.32));
    m.quad([x+.058,b,d+.022],[x+.101,b,d+.022],[x+.072,u-.159,d+.013],[x+.065,u-.17,d+.013],shade(fabric,.68));
    m.panel(x,b+.048,d+.037,.415,long?.047:.014,long?brass:shade(fabric,.58));
    if(long)m.panel(x,u-.327,d+.045,.057,.388,brass);
    else if(i%2)m.panel(x,u-.214,d+.052,.213,.083,bone);
    if(!long||i===1)for(let k=0;k<(long?1:3+(i%3));k++){
      casework(m,x,y+.217+k*.069,-.168,.357,.065,.201,color[(i+3+k)%color.length],0)
    }
  }
}

// Two parts of the convenience store. Cardboard cartons on the left,
// drinks with the fridge light on the right.
function provisions(m,c,y,w,side){
  const span=Math.min(w-.8,2.07),x=c+(side?.35:-.35);
  casework(m,x,y,-.261,span,.23,.255,ink,ENAMEL);
  m.panel(x,y+.927,-.39,span,1.442,side?0x443634:0x2c3f44,ENAMEL);
  for(let j=0;j<3;j++){
    const h=y+.26+j*.414;
    belt(m,x-span/2,x+span/2,h-.047,h,-.137,side?oak:bone,OAK,-.387);
    for(let i=0;i<9;i++){
      const u=x+(i-4)*span/9,idx=(i/3|0)+j*3;
      const height=.231+((idx*3+side*2)%5)*.022,tint=covers[idx];
      if(side){
        casework(m,u,h,-.263,.189,height,.131,tint,0);
        m.panel(u,h+height*.715,-.176,.142,.043,bone);
        m.panel(u,h+height*.37,-.184,.078,.067,covers[(idx+4)%9])
      }else{
        m.quad([u-.069,h,-.241],[u+.069,h,-.241],[u+.071,h+height*.65,-.222],[u-.071,h+height*.65,-.222],tint);
        m.quad([u-.071,h+height*.65,-.222],[u+.071,h+height*.65,-.222],[u+.031,h+height,-.237],[u-.031,h+height,-.237],shade(tint,.81));
        m.panel(u,h+height,-.215,.062,.027,idx%2?ink:bone);
        m.panel(u,h+height*.369,-.202,.13,.068,bone);
        m.panel(u-.041,h+height*.341,-.185,.014,height*.547,0xf4deba)
      }
    }
    for(const k of [-1,0,1])m.panel(x+k*span/3,h-.026,-.122,.146,.032,0xecc965)
  }
  for(const u of [x-span/2,x+span/2])m.box(u,y+.92,-.234,.057,1.415,.19,ink,ENAMEL);
  casework(m,x,y+1.574,-.27,span+.13,.061,.281,0xf3dbb1,MILK_GLASS)
}

// Two rows of prints, paper goods and tabletop ceramics. Vary silhouette,
// shade and shelf spacing between the two independent gift shops.
function gifts(m,c,y,w,crafts){
  const span=Math.min(2.47,w-.37);
  casework(m,c,y,-.237,span,.235,.255,crafts?0x663c2c:0xc39f72);
  const count=crafts?5:7;
  for(let j=0;j<2;j++){
    const toe=y+.236+j*(crafts?.537:.423);
    if(j)belt(m,c-span/2,c+span/2,toe-.044,toe,-.12,oak,OAK,-.354);
    for(let i=0;i<count;i++){
      const k=(i+j*3+(crafts?0:2))%9,x=c+span*((i+.5)/count-.5);
      const tint=covers[k],h=.267+(k%4)*.029;
      if(crafts&&((i+j)%2===0||!j)){
        m.cyl(x,toe+h*.32,-.237,.077,h*.64,tint,8,.109,ENAMEL,false);
        m.cyl(x,toe+h*.82,-.237,.109,h*.36,shade(tint,.87),8,.054,ENAMEL,false);
        m.cyl(x,toe+h+.014,-.237,.063,.037,brass,7,.061,BRONZE)
      }else{
        m.quad([x-.126,toe,-.181],[x+.126,toe,-.181],[x+.126,toe+h,-.248],[x-.126,toe+h,-.248],bone);
        m.quad([x-.102,toe+.042,-.173],[x+.102,toe+.042,-.173],[x+.102,toe+h-.032,-.218],[x-.102,toe+h-.032,-.218],tint);
        m.tri([x-.086,toe+.081,-.144],[x+.083,toe+.081,-.144],[x+.03,toe+h-.061,-.197],covers[(k+4)%9]);
        m.panel(x,toe+.025,-.162,.121,.009,ink)
      }
    }
  }
  for(const s of [-1,1]){
    const a=c+s*span*.486;
    m.box(a,y+.76,-.29,.026,1.104,.034,brass,BRONZE);
    m.box(a-s*.246,y+1.304,-.27,.515,.033,.125,0x755237,OAK);
    m.panel(a-s*.246,y+1.276,-.2,.412,.023,0xffda99,MILK_GLASS)
  }
}

// Blond wood risers and folded team colours in front of the deeper racks.
// Set each riser off centre so the three bays read differently from the walk.
function apparel(m,c,y,w,j){
  const x=c+w*[.19,-.17,.07][j],span=[2.08,1.63,2.32][j];
  const tint=[0xc12732,0xe7ddc3,0x919090,0x98272d,0x363837];
  casework(m,x,y,-.235,span,.217,.295,0xc59b6e);
  const n=[3,2,4][j];
  for(let k=0;k<n;k++){
    const a=x+span*((k+.5)/n-.5);
    const count=2+(j*2+k)%4;
    for(let p=0;p<count;p++){
      const w=.393+.013*((k+p)%3);
      if(p===count-1)
        casework(m,a,y+.218+p*.062,-.208,w,.069,.253,tint[(j+p+k)%5],0);
      else m.panel(a,y+.249+p*.062,-.109-k*.002,w,.064,tint[(j+p+k)%5])
    }
  }
}

// Apply only to wide front windows. Retain the original entrance cutouts,
// collision, columns, street surface, and inexpensive distance elevations.
export function streetWindow(m,id,j,l,r,y,h){
  if(r-l<2.4||h-y<2.05)return;
  const c=(l+r)/2,w=r-l;
  if(id===425410611){
    if(j<2)records(m,c,y,w,j);
    else if(j===2)gifts(m,c,y,w,true)
  }else if(id===102376949&&j<3)apparel(m,c,y,w,j);
  else if(id===420979669)eyewear(m,c,y,w,j);
  else if(id===265142749)provisions(m,c,y,w,j);
  else if(id===415152477)clothes(m,c,y,w,tops,false,1)
}

const northWindows=new Set(['Madison Modern Market','Princess of India']);
export const hasNorthDisplay=name=>northWindows.has(name);
export function northWindow(m,name,l,r,y,h){
  if(!hasNorthDisplay(name)||r-l<3.45||h-y<2.15)return false;
  const c=(l+r)/2,w=r-l;
  if(name==='Madison Modern Market')gifts(m,c,y,w,false);
  else if(name==='Princess of India')clothes(m,c,y,w,scarves,true,2);
  return true
}
